import { screen } from '@testing-library/react'
import type userEvent from '@testing-library/user-event'
import { priceLines, shippingCents, subtotalCents } from '@/cart/totals'
import type { CartItem, DeliveryId } from '@/cart/types'
import type { Order } from '@/checkout/order'

const STANDARD_ITEMS: CartItem[] = [
  { sku: 'quiet-hours-a2-ink', productSlug: 'quiet-hours', sizeId: 'a2', paletteId: 'ink', qty: 1 },
]

export const BUYER: Order['address'] = {
  email: 'buyer@example.com',
  fullName: 'Jordan Rivers',
  address: '221B Baker Street',
  city: 'London',
  postalCode: 'NW1 6XE',
  country: 'United Kingdom',
}

export function makeOrder(overrides: Partial<Order> = {}): Order {
  const lines = priceLines(STANDARD_ITEMS)
  const subtotal = subtotalCents(lines)
  const delivery: DeliveryId = overrides.delivery ?? 'standard'
  const shipping = shippingCents(subtotal, delivery)

  return {
    id: 'FL-AB12C3',
    createdAt: '2026-01-01T00:00:00.000Z',
    items: lines,
    subtotalCents: subtotal,
    shippingCents: shipping,
    totalCents: subtotal + shipping,
    address: { ...BUYER },
    delivery,
    payment: 'stripe',
    paymentStatus: 'pending',
    ...overrides,
  }
}

export async function fillCheckoutForm(user: typeof userEvent): Promise<void> {
  await user.type(screen.getByLabelText(/email/i), BUYER.email)
  await user.type(screen.getByLabelText(/full name/i), BUYER.fullName)
  await user.type(screen.getByLabelText(/^address/i), BUYER.address)
  await user.type(screen.getByLabelText(/city/i), BUYER.city)
  await user.type(screen.getByLabelText(/postal code/i), BUYER.postalCode)
  await user.click(screen.getByRole('combobox', { name: 'Country' }))
  await user.click(await screen.findByRole('option', { name: BUYER.country }))
}
