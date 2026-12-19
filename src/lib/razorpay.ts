import { createHmac, timingSafeEqual } from "node:crypto";

interface RazorpayCredentials {
  keyId: string;
  keySecret: string;
}

interface RazorpayPayment {
  order_id?: string;
  amount?: number;
  currency?: string;
  status?: string;
}

export function getRazorpayCredentials(): RazorpayCredentials | null {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) return null;
  return { keyId, keySecret };
}

export async function verifyRazorpayPayment(
  orderId: string,
  paymentId: string,
  signature: string,
  expectedAmountPaise: number
): Promise<boolean> {
  const credentials = getRazorpayCredentials();
  if (!credentials) throw new Error("Razorpay is not configured.");

  if (!/^[a-f\d]{64}$/i.test(signature)) return false;

  const expectedSignature = createHmac("sha256", credentials.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest();
  const receivedSignature = Buffer.from(signature, "hex");

  if (
    receivedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(receivedSignature, expectedSignature)
  ) {
    return false;
  }

  const response = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${credentials.keyId}:${credentials.keySecret}`
        ).toString("base64")}`,
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Unable to verify payment with Razorpay.");
  }

  const payment = (await response.json()) as RazorpayPayment;
  return (
    payment.order_id === orderId &&
    payment.amount === expectedAmountPaise &&
    payment.currency === "INR" &&
    payment.status === "captured"
  );
}
