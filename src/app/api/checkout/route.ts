import { NextRequest, NextResponse } from "next/server";

// Stripe checkout API route
// In production, replace with real Stripe integration using:
// import Stripe from "stripe";
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const priceMap: Record<string, { name: string; amount: number; currency: string }> = {
  price_impulso: { name: "Impulso - Implementación Única", amount: 99700, currency: "usd" },
  price_aceleracion: { name: "Aceleración - Retainer Mensual", amount: 49700, currency: "usd" },
  price_dominio: { name: "Dominio - Full Stack Agency", amount: 149700, currency: "usd" },
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { priceId } = body;

    const plan = priceMap[priceId];
    if (!plan) {
      return NextResponse.json(
        { error: "Plan no encontrado" },
        { status: 400 }
      );
    }

    // In production, create a real Stripe Checkout Session:
    // const session = await stripe.checkout.sessions.create({
    //   payment_method_types: ["card"],
    //   line_items: [
    //     {
    //       price: priceId,
    //       quantity: 1,
    //     },
    //   ],
    //   mode: priceId === "price_impulso" ? "payment" : "subscription",
    //   success_url: `${request.headers.get("origin")}/?success=true`,
    //   cancel_url: `${request.headers.get("origin")}/?canceled=true`,
    // });

    // For demo purposes, return a mock response
    return NextResponse.json({
      url: `https://checkout.stripe.com/demo/${priceId}`,
      planName: plan.name,
      amount: plan.amount,
      currency: plan.currency,
      mode: priceId === "price_impulso" ? "payment" : "subscription",
    });
  } catch {
    return NextResponse.json(
      { error: "Error al crear sesión de checkout" },
      { status: 500 }
    );
  }
}
