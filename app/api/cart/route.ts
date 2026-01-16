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

  return headers;
}

// GET /api/cart - Get cart
export async function GET(request: NextRequest) {
  try {
    const response = await fetch(`${STORE_API_URL}/cart`, {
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
    console.error("Cart API error:", error);
    return NextResponse.json(
      { code: "error", message: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

// POST /api/cart - Handle cart actions
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...data } = body;

    let endpoint = "/cart";

    switch (action) {
      case "add-item":
        endpoint = "/cart/add-item";
        break;
      case "update-item":
        endpoint = "/cart/update-item";
        break;
      case "remove-item":
        endpoint = "/cart/remove-item";
        break;
      case "apply-coupon":
        endpoint = "/cart/apply-coupon";
        break;
      case "remove-coupon":
        endpoint = "/cart/remove-coupon";
        break;
      case "update-customer":
        endpoint = "/cart/update-customer";
        break;
      case "select-shipping-rate":
        endpoint = "/cart/select-shipping-rate";
        break;
      default:
        return NextResponse.json(
          { code: "invalid_action", message: "Invalid action" },
          { status: 400 }
        );
    }

    const response = await fetch(`${STORE_API_URL}${endpoint}`, {
      method: "POST",
      headers: getForwardHeaders(request),
      body: JSON.stringify(data),
    });

    const responseData = await response.json();

    const res = NextResponse.json(responseData, { status: response.status });

    // Forward cart token header
    const cartToken = response.headers.get("Cart-Token");
    if (cartToken) {
      res.headers.set("Cart-Token", cartToken);
    }

    return res;
  } catch (error) {
    console.error("Cart API error:", error);
    return NextResponse.json(
      { code: "error", message: "Failed to process cart action" },
      { status: 500 }
    );
  }
}

// DELETE /api/cart - Clear cart
export async function DELETE(request: NextRequest) {
  try {
    const response = await fetch(`${STORE_API_URL}/cart/items`, {
      method: "DELETE",
      headers: getForwardHeaders(request),
    });

    const data = await response.json();

    const res = NextResponse.json(data, { status: response.status });

    const cartToken = response.headers.get("Cart-Token");
    if (cartToken) {
      res.headers.set("Cart-Token", cartToken);
    }

    return res;
  } catch (error) {
    console.error("Cart API error:", error);
    return NextResponse.json(
      { code: "error", message: "Failed to clear cart" },
      { status: 500 }
    );
  }
}
