import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { paymentKey, orderId, amount } = await request.json();

    if (!paymentKey || !orderId || amount === undefined) {
      return NextResponse.json(
        { message: "필수 파라미터가 누락되었습니다." },
        { status: 400 }
      );
    }

    const secretKey = process.env.TOSS_SECRET_KEY;
    if (!secretKey) {
      console.error("TOSS_SECRET_KEY is missing in server environment variables.");
      return NextResponse.json(
        { message: "결제 게이트웨이 인증에 실패했습니다." },
        { status: 500 }
      );
    }

    // Basic Auth Token: Base64(secretKey + ":")
    const basicToken = Buffer.from(secretKey + ":").toString("base64");

    const tossResponse = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
      method: "POST",
      headers: {
        "Authorization": `Basic ${basicToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    });

    const tossData = await tossResponse.json();

    if (!tossResponse.ok) {
      console.error("Toss Payments confirm failed with status:", tossResponse.status, tossData);
      return NextResponse.json(
        { message: tossData.message || "토스 결제 승인에 실패했습니다." },
        { status: 400 }
      );
    }

    // Return successful response from Toss Payments
    return NextResponse.json(tossData, { status: 200 });

  } catch (err: any) {
    console.error("Internal payment confirm route error:", err);
    return NextResponse.json(
      { message: "서버 내부에서 결제 승인을 진행하지 못했습니다." },
      { status: 500 }
    );
  }
}
