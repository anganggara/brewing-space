import crypto from "crypto"

interface MidtransItem {
  id: string
  name: string
  price: number
  quantity: number
}

interface MidtransTransactionParams {
  orderId: string
  grossAmount: number
  customerDetails: {
    firstName: string
    email: string
    phone?: string
  }
  items: MidtransItem[]
}

export interface SnapResponse {
  token: string
  redirect_url: string
}

export async function createSnapTransaction(
  params: MidtransTransactionParams
): Promise<SnapResponse> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY!
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true"
  const baseUrl = isProduction
    ? "https://app.midtrans.com/snap/v1"
    : "https://app.sandbox.midtrans.com/snap/v1"

  const auth = Buffer.from(`${serverKey}:`).toString("base64")

  const response = await fetch(`${baseUrl}/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: params.orderId,
        gross_amount: params.grossAmount,
      },
      customer_details: {
        first_name: params.customerDetails.firstName,
        email: params.customerDetails.email,
        phone: params.customerDetails.phone,
      },
      item_details: params.items,
      enabled_payments: ["credit_card", "qris", "gopay", "shopeepay", "bank_transfer"],
      credit_card: { secure: true },
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Midtrans API error ${response.status}: ${errorText}`)
  }

  return response.json() as Promise<SnapResponse>
}

export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  incomingSignature: string
): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY!
  const payload = `${orderId}${statusCode}${grossAmount}${serverKey}`
  const computed = crypto.createHash("sha512").update(payload).digest("hex")
  return computed === incomingSignature
}
