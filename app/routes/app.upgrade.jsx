import { redirect } from "@remix-run/node";

export const loader = async ({ request }) => {
  const { authenticate, MONTHLY_PLAN } = await import("../shopify.server");
  const { billing, session } = await authenticate.admin(request);
  let { shop } = session;

  // Use your app's public URL from .env or hardcoded fallback
  const appUrl = process.env.SHOPIFY_APP_URL || "https://pit-thumbnail-wherever-technique.trycloudflare.com";

  await billing.require({
    plans: [MONTHLY_PLAN],
    onFailure: async () =>
      billing.request({
        plan: MONTHLY_PLAN,
        isTest: true,
        returnUrl: `${appUrl}app/pricing`,
      }),
  });

  return redirect(`/app/pricing`);
};