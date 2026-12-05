export type PaymentRequest = { orderId: string; amountKurus: number; currency: 'TRY'; idempotencyKey: string }
export type VerifiedPaymentEvent = { eventId: string; orderId: string; providerReference: string; amountKurus: number; currency: 'TRY'; status: 'succeeded' | 'failed' | 'refunded' }
export interface PaymentProvider {
  createCheckout(request: PaymentRequest): Promise<{ reference: string; redirectUrl: string }>
  verifyWebhook(rawBody: string, headers: Headers): Promise<VerifiedPaymentEvent>
}
// No provider is registered. An environment toggle alone cannot enable charging.
export const onlinePaymentsEnabled = false
