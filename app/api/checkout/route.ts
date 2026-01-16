import { NextRequest, NextResponse } from "next/server";

const STORE_API_URL = process.env.NEXT_PUBLIC_STORE_API_URL || "http://localhost:10028/wp-json/wc/store/v1";

// Forward headers for cart token
function getForwardHeaders(request: NextRequest): HeadersInit {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  const cartToken = request.headers.get("Cart-Token");
  if (cartToken) {
    headers["Cart-Token"] = cartToken;
  }

  // Forward nonce if present (for logged-in users)
  const nonce = request.headers.get("Nonce");
  if (nonce) {
    headers["Nonce"] = nonce;
  }

  return headers;
}

// GET /api/checkout - Get checkout data (includes payment methods)
export async function GET(request: NextRequest) {
  try {
    const response = await fetch(`${STORE_API_URL}/checkout`, {
      headers: getForwardHeaders(request),
    });

    const data = await response.json();

    const res = NextResponse.json(data, { status: response.status });

    // Forward cart token header
    const cartToken = response.headers.get("Cart-Token");
    if (cartToken) {
      res.headers.set("Cart-Token", cartToken);
    }

    return res;
  } catch (error) {
    console.error("Checkout API error:", error);
    return NextResponse.json(
      { code: "error", message: "Failed to fetch checkout data" },
      { status: 500 }
    );
  }
}

// POST /api/checkout - Place order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const response = await fetch(`${STORE_API_URL}/checkout`, {
      method: "POST",
      headers: getForwardHeaders(request),
      body: JSON.stringify(body),
    });

    const data = await response.json();

    const res = NextResponse.json(data, { status: response.status });

    // Forward cart token header
    const cartToken = response.headers.get("Cart-Token");
    if (cartToken) {
      res.headers.set("Cart-Token", cartToken);
    }

    return res;
  } catch (error) {
    console.error("Checkout API error:", error);
    return NextResponse.json(
      { code: "error", message: "Failed to process checkout" },
      { status: 500 }
    );
  }
}
