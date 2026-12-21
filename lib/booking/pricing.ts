/** prices[i] = tarifa por noche para (i + 1) huéspedes. Si falta el valor exacto se usa el más cercano hacia abajo. */
export function nightlyRate(prices: number[], guests: number): number | null {
  const idx = Math.min(Math.max(guests, 1), prices.length) - 1;
  for (let i = idx; i >= 0; i--) if (Number.isFinite(prices[i]) && prices[i] > 0) return prices[i];
  return null;
}

export const MIN_AMOUNT_COP = 1000;

export function bookingTotal(prices: number[], guests: number, nights: number): number | null {
  const rate = nightlyRate(prices, guests);
  if (rate === null || nights < 1) return null;
  const total = Math.round(rate * nights);
  return total >= MIN_AMOUNT_COP ? total : null;
}
