import prisma from "../db.server";
import db from "../db.server";
import { cors } from "remix-utils/cors";
import { unauthenticated } from "../shopify.server";

// --- GET request: accept customerId. Return wishlist items enriched with product title & image ---
export async function loader({ request }) {
  const url = new URL(request.url);
  const customerId = url.searchParams.get("customerId");

  if (!customerId) {
    const response = new Response(
      JSON.stringify({
        ok: false,
        message: "Missing data. Required: customerId",
        method: "GET",
      }),
      { headers: { "Content-Type": "application/json" }, status: 400 }
    );
    return cors(request, response, { origin: "*" });
  }

  // 1. Get wishlist from DB
  const wishlist = await db.wishlist.findMany({
    where: { customerId },
  });

  if (!wishlist || wishlist.length === 0) {
    const response = new Response(
      JSON.stringify({
        ok: true,
        message: "No items in wishlist",
        data: [],
      }),
      { headers: { "Content-Type": "application/json" }, status: 200 }
    );
    return cors(request, response, { origin: "*" });
  }

  // 2. Setup Shopify Admin GraphQL client
  const { admin: { graphql } } = await unauthenticated.admin("faizan-swe.myshopify.com");

  // 3. Enrich wishlist with product title + image
  const enrichedWishlist = await Promise.all(
    wishlist.map(async (item) => {
      try {
        const productId = item.productId;

        const response = await graphql(`
          query {
            product(id: "gid://shopify/Product/${productId}") {
              id
              title
              featuredMedia {
                preview {
                  image {
                    url
                  }
                }
              }
            }
          }
        `);

        const {data} = await response.json()

        console.dir(data, {depth:null})

        return {
          ...item,
          productTitle: data?.product?.title || null,
          productImage: data?.product?.featuredMedia?.preview?.image?.url || null,
        };
      } catch (error) {
        console.log("Error fetching product:", error);
        return {
          ...item,
          productTitle: null,
          productImage: null,
        };
      }
    })
  );

  // 4. Send response
  const response = new Response(
    JSON.stringify({
      ok: true,
      message: "Success",
      data: enrichedWishlist,
    }),
    { headers: { "Content-Type": "application/json" }, status: 200 }
  );

  return cors(request, response, { origin: "*" });
}
