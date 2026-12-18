import crypto from "crypto";
import Razorpay from "razorpay";
import { AppError } from "@/lib/errors";

/**
 * Guard against accidentally activating live Razorpay keys before sandbox testing.
 */
export function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
  const allowLive = process.env.ENABLE_LIVE_PAYMENTS === "true";

  const isLiveKey = keyId.startsWith("rzp_live_");
  if (isLiveKey && !allowLive) {
    throw new AppError(
      "Live Razorpay payments are disabled until ENABLE_LIVE_PAYMENTS=true is explicitly set after sandbox testing.",
      { code: "LIVE_PAYMENTS_DISABLED", status: 403 }
    );
  }

  return {
    keyId,
    keySecret,
    webhookSecret,
    isConfigured: Boolean(keyId && keySecret),
    isSandbox: !isLiveKey,
  };
}

export function createRazorpayClient() {
  const config = getRazorpayConfig();
  if (!config.isConfigured) {
    return null;
  }
  return {
    client: new Razorpay({ key_id: config.keyId, key_secret: config.keySecret }),
    config,
  };
}

export function verifyRazorpaySignature({ orderId, paymentId, signature, secret }) {
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(String(signature || ""), "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyWebhookSignature({ rawBody, signature, secret }) {
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(String(signature || ""), "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * International Payment Provider Adapter (Ready for activation after account approval).
 */
export async function createInternationalPaymentIntent() {
  const enabled = process.env.ENABLE_INTERNATIONAL_PAYMENTS === "true";
  if (!enabled) {
    throw new AppError(
      "International online payments are awaiting provider activation. Please use B2B bank transfer or request a quotation.",
      { code: "INTERNATIONAL_PROVIDER_INACTIVE", status: 503 }
    );
  }

  throw new AppError("International payment provider adapter not yet wired to live credentials.", {
    code: "NOT_IMPLEMENTED",
    status: 501,
  });
}
