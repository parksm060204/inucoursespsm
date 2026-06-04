"use client";

import { createContext, useContext, useEffect, useState, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_COURSES } from "@/constants/mockCourses";

interface CartContextType {
  cartItems: any[];
  loading: boolean;
  maxCredits: number;
  setMaxCredits: (credits: number) => void;
  addToCart: (course: any) => Promise<void>;
  removeFromCart: (courseId: number | string) => Promise<void>;
  isInCart: (courseId: number | string) => boolean;
  checkout: () => Promise<boolean>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [maxCredits, setMaxCredits] = useState<number>(21); // 20, 21, or 24
  const { user } = useAuth();
  const supabase = createClient();

  // Helper: flatten all mock courses as fallback for missing FK
  const allMockCourses = useMemo(() => {
    return Object.values(MOCK_COURSES).flat();
  }, []);

  useEffect(() => {
    const fetchCart = async () => {
      if (!user) {
        setCartItems([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Attempt to fetch cart items (using client-side mapping for courses)
        const { data, error } = await supabase
          .from("cart")
          .select("course_id")
          .eq("user_id", user.id);

        if (error) {
          console.error("Error fetching cart items:", error.message);
        } else if (data) {
          // Map to full course objects
          const items = data.map((item: any) => {
            // If join worked and returned courses data (requires FK in Supabase)
            if (item.courses && Object.keys(item.courses).length > 0) {
               return item.courses;
            }
            // Fallback: look up in mock courses
            const courseId = Number(item.course_id);
            const mockCourse = allMockCourses.find((c: any) => (c.id || c['순번']) === courseId);
            return mockCourse || { id: courseId, '순번': courseId, '교과목명': '알 수 없는 과목' };
          }).filter(Boolean);
          setCartItems(items);
        }
      } catch (err) {
        console.error("Failed to load cart items:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [user, allMockCourses]);

  // Validation functions
  const checkCreditLimit = (newCourse: any) => {
    const currentCredits = cartItems.reduce((acc, item) => acc + (Number(item['학점']) || 0), 0);
    const newCredits = Number(newCourse['학점']) || 0;
    return (currentCredits + newCredits) <= maxCredits;
  };

  const parseSchedule = (timeString: string) => {
    if (!timeString) return [];
    const results: string[] = [];
    const dayRegex = /([월화수목금토일])((?:\([^\)]+\))+)/g;
    let match;
    while ((match = dayRegex.exec(timeString)) !== null) {
      const day = match[1];
      const periodsStr = match[2];
      const periodRegex = /\(([^\)]+)\)/g;
      let pMatch;
      while ((pMatch = periodRegex.exec(periodsStr)) !== null) {
        results.push(`${day}-${pMatch[1]}`);
      }
    }
    return results;
  };

  const checkTimeOverlap = (newCourse: any) => {
    const newSchedule = parseSchedule(newCourse['시간표(교시)'] || '');
    if (newSchedule.length === 0) return null; // No schedule, no overlap

    for (const item of cartItems) {
      const itemSchedule = parseSchedule(item['시간표(교시)'] || '');
      // Check intersection
      const overlap = newSchedule.some((t) => itemSchedule.includes(t));
      if (overlap) {
        return item['교과목명']; // Return the name of the overlapping course
      }
    }
    return null;
  };

  const addToCart = async (course: any) => {
    if (!user) {
      alert("로그인이 필요합니다.");
      return;
    }

    const courseId = course.id || course['순번'];
    if (isInCart(courseId)) {
      alert("이미 장바구니에 있는 과목입니다.");
      return;
    }

    if (!checkCreditLimit(course)) {
      alert(`최대 ${maxCredits}학점까지만 담을 수 있습니다.`);
      return;
    }

    const overlappedCourse = checkTimeOverlap(course);
    if (overlappedCourse) {
      alert(`이미 해당 시간에 등록된 과목이 있습니다 (중복 과목: ${overlappedCourse})`);
      return;
    }

    try {
      // Optimistic update
      setCartItems((prev) => [...prev, course]);

      const { error } = await supabase
        .from("cart")
        .insert({ user_id: user.id, course_id: courseId });

      if (error) {
        // Revert on error
        setCartItems((prev) => prev.filter(c => (c.id || c['순번']) !== courseId));
        
        if (error.code === '23505') {
          console.warn("Already in cart");
        } else {
          console.error("Error adding to cart:", error.message);
          alert("장바구니 담기에 실패했습니다.");
        }
      }
    } catch (err) {
      console.error("Error adding to cart:", err);
    }
  };

  const removeFromCart = async (courseId: number | string) => {
    if (!user) return;

    try {
      const courseToRemove = cartItems.find((c) => (c.id || c['순번']) === courseId);
      
      // Optimistic update
      setCartItems((prev) => prev.filter((c) => (c.id || c['순번']) !== courseId));

      const { error } = await supabase
        .from("cart")
        .delete()
        .eq("user_id", user.id)
        .eq("course_id", courseId);

      if (error) {
        // Revert on error
        if (courseToRemove) {
          setCartItems((prev) => [...prev, courseToRemove]);
        }
        console.error("Error removing from cart:", error.message);
        alert("장바구니 삭제에 실패했습니다.");
      }
    } catch (err) {
      console.error("Error removing from cart:", err);
    }
  };

  const isInCart = (courseId: number | string) => cartItems.some((c) => (c.id || c['순번']) === courseId);

  const checkout = async () => {
    if (!user) {
      alert("로그인이 필요한 서비스입니다.");
      return false;
    }

    if (cartItems.length === 0) {
      alert("장바구니가 비어 있습니다.");
      return false;
    }

    const totalCredits = cartItems.reduce((acc, item) => acc + (Number(item['학점']) || 0), 0);
    const totalPrice = cartItems.reduce((acc, item) => acc + (Number(item['수강가격']) || 0), 0);

    try {
      // 1. Insert into orders
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          total_credits: totalCredits,
          total_price: totalPrice,
          status: 'completed'
        })
        .select()
        .single();

      if (orderError) {
        console.error("Error creating order:", orderError.message);
        alert("주문 처리 중 오류가 발생했습니다.");
        return false;
      }

      if (!orderData) {
        console.error("No order data returned after insert");
        alert("주문 처리 중 오류가 발생했습니다.");
        return false;
      }

      // 2. Prepare order_items
      const orderItems = cartItems.map((item) => ({
        order_id: orderData.id,
        course_id: Number(item.id || item['순번']),
        course_name: item['교과목명'],
        professor: item['담당교수'] || null,
        credits: Number(item['학점']) || 0,
        price: Number(item['수강가격']) || 0
      }));

      // 3. Insert into order_items
      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) {
        console.error("Error creating order items:", itemsError.message);
        alert("주문 처리 중 오류가 발생했습니다.");
        return false;
      }

      // 4. Delete user's cart in DB
      const { error: cartError } = await supabase
        .from("cart")
        .delete()
        .eq("user_id", user.id);

      if (cartError) {
        console.error("Error clearing cart items from db:", cartError.message);
      }

      // 5. Update local cart items state
      setCartItems([]);
      return true;
    } catch (err) {
      console.error("Checkout process failed:", err);
      alert("주문 처리 중 오류가 발생했습니다.");
      return false;
    }
  };

  const clearCart = () => {
    setCartItems([]);
  };

  return (
    <CartContext.Provider value={{ cartItems, loading, maxCredits, setMaxCredits, addToCart, removeFromCart, isInCart, checkout, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
