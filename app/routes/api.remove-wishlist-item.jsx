// app/routes/api/remove-wishlist-item.js
import db from "../db.server";
import { cors } from "remix-utils/cors";

export async function action({ request }) {
  const body = await request.json();
  const { customerId, productId } = body;

  if (!customerId || !productId) {
    const response = new Response(
      JSON.stringify({ ok: false, message: "Missing customerId or productId" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
    return cors(request, response, { origin: "*" });
  }

  try {
    await db.wishlist.deleteMany({
      where: { customerId, productId },
    });

    const response = new Response(
      JSON.stringify({ ok: true, message: "Item removed" }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
    return cors(request, response, { origin: "*" });
  } catch (error) {
    console.error("Error removing wishlist item:", error);
    const response = new Response(
      JSON.stringify({ ok: false, message: "Server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
    return cors(request, response, { origin: "*" });
  }
}

// ✅ Handle OPTIONS preflight for CORS
export async function loader({ request }) {
  if (request.method === "OPTIONS") {
    const response = new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
    return response;
  }

  // If accessed via GET accidentally
  const response = new Response(
    JSON.stringify({ ok: false, message: "GET not supported" }),
    { status: 405, headers: { "Content-Type": "application/json" } }
  );
  return cors(request, response, { origin: "*" });
}
