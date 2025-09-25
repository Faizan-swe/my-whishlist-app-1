import prisma from "../db.server";
import db from "../db.server";
import { cors } from "remix-utils/cors";

// --- GET request: accept customerId, shop, productId. Return wishlist items for that customer. ---
export async function loader({ request }) {
  const url = new URL(request.url);
  const customerId = url.searchParams.get("customerId");
  const shop = url.searchParams.get("shop");
  const productId = url.searchParams.get("productId");

  

  if (!customerId || !shop || !productId) {
    const response = new Response(
      JSON.stringify({
        ok: false,
        message: "Missing data. Required: customerId, productId, shop",
        method: "GET",
      }),
      { headers: { "Content-Type": "application/json" }, status: 400 }
    );
    return cors(request, response, {
      origin: "https://faizan-swe.myshopify.com",
    });
  }

  const wishlist = await db.wishlist.findMany({
    where: { customerId, shop, productId },
  });

  const response = new Response(
    JSON.stringify({
      ok: true,
      message: "Success",
      data: wishlist,
    }),
    { headers: { "Content-Type": "application/json" } }
  );

  return cors(request, response, {
    origin: "https://faizan-swe.myshopify.com",
  });
}

// --- POST/DELETE/PATCH requests ---
export async function action({ request }) {
  const formData = await request.formData();
  const { customerId, productId, shop, _action } = Object.fromEntries(formData);

  if (!customerId || !productId || !shop || !_action) {
    const response = new Response(
      JSON.stringify({
        ok: false,
        message: "Missing data. Required: customerId, productId, shop, _action",
        method: _action || "UNKNOWN",
      }),
      { headers: { "Content-Type": "application/json" }, status: 400 }
    );
    return cors(request, response, {
      origin: "https://faizan-swe.myshopify.com",
    });
  }

  let response;

  switch (_action) {
    case "POST":
      await db.wishlist.create({ data: { customerId, productId, shop } });
      response = new Response(
        JSON.stringify({
          ok: true,
          message: "Product added to wishlist",
          method: _action,
          wishlisted: true,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
      break;

    case "PATCH":
      response = new Response(
        JSON.stringify({
          ok: true,
          message: "Wishlist updated",
          method: _action,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
      break;

    case "DELETE":
      await db.wishlist.deleteMany({ where: { customerId, shop, productId } });
      response = new Response(
        JSON.stringify({
          ok: true,
          message: "Product removed from wishlist",
          method: _action,
          wishlisted: false,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
      break;

    default:
      response = new Response(
        JSON.stringify({
          ok: false,
          error: "Method Not Allowed",
        }),
        { status: 405, headers: { "Content-Type": "application/json" } }
      );
  }

  return cors(request, response, {
    origin: "https://faizan-swe.myshopify.com",
    methods: ["POST", "DELETE", "PATCH", "OPTIONS"],
    headers: ["Content-Type"],
  });
}
