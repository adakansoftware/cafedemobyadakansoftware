export function normalizePhone(value: string) {
  let digits = value.replace(/\D/g, '')
  const international = value.trim().startsWith('+') || digits.startsWith('00')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (!international) {
    if (/^0\d{10}$/.test(digits)) digits = `90${digits.slice(1)}`
    else if (/^[2-5]\d{9}$/.test(digits)) digits = `90${digits}`
  }
  return `+${digits}`
}
