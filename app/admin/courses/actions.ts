"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function upsertCourse(courseData: any) {
  const supabase = await createClient();
  
  const courseId = courseData.id || courseData["순번"];
  const isUpdate = !!courseId;
  
  if (isUpdate) {
    const updateData = { ...courseData };
    delete updateData.id;
    // We shouldn't delete 순번 if it's the primary key required by supabase to match,
    // actually we can just leave it in updateData or use eq
    const { error } = await supabase
      .from("courses")
      .update(updateData)
      .eq(courseData.id ? "id" : "순번", courseId);
      
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase
      .from("courses")
      .insert([courseData]);
      
    if (error) throw new Error(error.message);
  }

  revalidatePath("/admin/courses");
  revalidatePath("/courses"); // Also revalidate user-facing courses page
  revalidatePath("/");
}

export async function deleteCourse(id: string | number) {
  const supabase = await createClient();
  
  // Try deleting by id first, if error or no rows, maybe we need to try 순번? 
  // Actually, we can just delete where id = id or 순번 = id if we don't know the column name.
  // Or we just check if id is a number (usually 순번 is a number).
  const isNumber = !isNaN(Number(id));
  const column = isNumber ? "순번" : "id";

  const { error } = await supabase
    .from("courses")
    .delete()
    .eq(column, id);
    
  if (error) throw new Error(error.message);

  revalidatePath("/admin/courses");
  revalidatePath("/courses");
  revalidatePath("/");
}
