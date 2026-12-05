const duration = 90 * 60_000

// Count the peak inside the requested interval; touching endpoints do not overlap.
export function reservationFits(start: Date, guests: number, capacity: number, bookings: { startsAt: Date; guests: number }[]) {
  const from = start.getTime()
  const to = from + duration
  const events: { at: number; delta: number }[] = []
  for (const booking of bookings) {
    const arrival = Math.max(from, booking.startsAt.getTime())
    const departure = Math.min(to, booking.startsAt.getTime() + duration)
    if (arrival < departure) events.push({ at: arrival, delta: booking.guests }, { at: departure, delta: -booking.guests })
  }
  events.sort((a, b) => a.at - b.at || a.delta - b.delta)
  let occupied = guests
  if (occupied > capacity) return false
  for (const event of events) {
    occupied += event.delta
    if (occupied > capacity) return false
  }
  return true
}
