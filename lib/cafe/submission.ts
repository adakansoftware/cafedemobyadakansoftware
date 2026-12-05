type Receipt = { id: string; totalKurus?: number }
const uncertainMessage = 'Talebin sonucu doğrulanamadı. Tekrar göndererek aynı talebin sonucunu kontrol edebilirsin; bilgiler bu sırada korunur.'

// Keep one immutable request after a lost response, including its idempotency key.
export function createSubmission(fetcher: typeof fetch = fetch, timeoutMs = 30_000) {
  let pending: { path: string; body: string } | null = null
  return {
    get pending() { return pending !== null },
    async send(path: string, data: Record<string, unknown>): Promise<Receipt> {
      pending ??= { path, body: JSON.stringify({ ...data, idempotencyKey: crypto.randomUUID() }) }
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), timeoutMs)
      try {
        const response = await fetcher(pending.path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: pending.body, signal: controller.signal })
        if (response.status >= 400 && response.status < 500 && ![408, 429].includes(response.status)) {
          pending = null
          const error = await response.json().catch(() => null)
          throw new Error(typeof error?.error === 'string' ? error.error : 'Alanları kontrol edip tekrar deneyin.')
        }
        if (!response.ok) throw new Error(uncertainMessage)
        const receipt: Receipt = await response.json()
        if (typeof receipt?.id !== 'string' || !receipt.id.trim()) throw new Error(uncertainMessage)
        if (pending.path === '/api/orders' && (!Number.isSafeInteger(receipt.totalKurus) || receipt.totalKurus! <= 0 || receipt.totalKurus! > 100_000_000)) throw new Error(uncertainMessage)
        pending = null
        return receipt
      } catch (error) {
        if (pending) throw new Error(uncertainMessage, { cause: error })
        throw error
      } finally {
        clearTimeout(timeout)
      }
    },
  }
}
