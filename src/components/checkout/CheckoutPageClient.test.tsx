import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { CartContext } from '@/cart/CartProvider'
import type { CartAction, CartContextValue, CartItem } from '@/cart/types'
import { PRODUCTS } from '@/catalog/products'
import { MAX_CART_LINES } from '@/checkout/limits'
import type { Order } from '@/checkout/order'
import { loadOrder, saveOrder } from '@/checkout/storage'
import { CheckoutPageClient } from './CheckoutPageClient'
import { BUYER, fillCheckoutForm, makeOrder } from './test-helpers'

vi.mock('@/lib/site', () => ({ CHECKOUT_API: 'http://127.0.0.1:8787', hasCheckoutApi: () => true }))
vi.mock('sonner', () => ({ toast: vi.fn() }))

const pushMock = vi.fn()

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: pushMock }) }))

const CART_ITEMS: CartItem[] = [
  { sku: 'quiet-hours-a2-ink', productSlug: 'quiet-hours', sizeId: 'a2', paletteId: 'ink', qty: 1 },
]

const CARD_UNAVAILABLE = 'Card payment is unavailable right now. You can place a demo order instead.'
const STRIPE_CHECKOUT_URL = 'https://checkout.stripe.com/c/pay/cs_test_1'

type Dispatch = (action: CartAction) => void

function manyCartItems(count: number): CartItem[] {
  const items: CartItem[] = []

  for (const product of PRODUCTS) {
    for (const paletteId of product.palettes) {
      if (items.length >= count) {
        return items
      }

      items.push({ sku: `${product.slug}-a3-${paletteId}`, productSlug: product.slug, sizeId: 'a3', paletteId, qty: 1 })
    }
  }

  throw new Error(`the catalog does not have ${count} distinct variants`)
}

function contextValue(overrides: Partial<CartContextValue> = {}): CartContextValue {
  return {
    items: CART_ITEMS,
    hydrated: true,
    isOpen: false,
    open: vi.fn(),
    close: vi.fn(),
    dispatch: vi.fn<Dispatch>(),
    ...overrides,
  }
}

function checkoutPage(dispatch: Dispatch, items: CartItem[] = CART_ITEMS) {
  return (
    <CartContext.Provider value={contextValue({ dispatch, items })}>
      <CheckoutPageClient />
    </CartContext.Provider>
  )
}

function renderCheckout(dispatch: Dispatch, items: CartItem[] = CART_ITEMS) {
  return render(checkoutPage(dispatch, items))
}

async function payWithCard(): Promise<void> {
  await fillCheckoutForm(userEvent)
  await userEvent.click(screen.getByRole('radio', { name: /card via stripe/i }))
  await userEvent.click(screen.getByRole('button', { name: /pay with card/i }))
}

function stubSessionResponse(response: { ok: boolean; url: string }) {
  const assignSpy = vi.fn()

  vi.stubGlobal('location', { ...window.location, assign: assignSpy })
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: response.ok, json: async () => ({ url: response.url }) }))
  )

  return assignSpy
}

function persistedPageShow(): Event {
  const event = new Event('pageshow')

  Object.defineProperty(event, 'persisted', { value: true })

  return event
}

beforeEach(() => {
  window.sessionStorage.clear()
  pushMock.mockClear()
  vi.mocked(toast).mockClear()
})

test('a rejected checkout session request keeps the form and shows the toast', async () => {
  const dispatch = vi.fn<Dispatch>()

  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      throw new Error('network error')
    })
  )

  renderCheckout(dispatch)

  await payWithCard()

  await waitFor(() => {
    expect(toast).toHaveBeenCalledWith(CARD_UNAVAILABLE)
  })

  expect(dispatch).not.toHaveBeenCalledWith({ type: 'clear' })
  expect(pushMock).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: /pay with card/i })).toBeInTheDocument()
  expect(loadOrder()).toBeNull()
})

test('a checkout session request the server answers with an error keeps the form, whatever the body says', async () => {
  const dispatch = vi.fn<Dispatch>()
  const assignSpy = stubSessionResponse({ ok: false, url: STRIPE_CHECKOUT_URL })

  renderCheckout(dispatch)

  await payWithCard()

  await waitFor(() => {
    expect(toast).toHaveBeenCalledWith(CARD_UNAVAILABLE)
  })

  expect(dispatch).not.toHaveBeenCalledWith({ type: 'clear' })
  expect(assignSpy).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: /pay with card/i })).toBeInTheDocument()
  expect(loadOrder()).toBeNull()
})

test('a cart over the line limit shows the card limit toast instead of starting checkout', async () => {
  const fetchSpy = vi.fn()
  const dispatch = vi.fn<Dispatch>()

  vi.stubGlobal('fetch', fetchSpy)
  renderCheckout(dispatch, manyCartItems(MAX_CART_LINES + 1))

  await payWithCard()

  await waitFor(() => {
    expect(toast).toHaveBeenCalledWith(
      `Card payment takes up to ${MAX_CART_LINES} different items. Remove some, or place a demo order.`
    )
  })

  expect(fetchSpy).not.toHaveBeenCalled()
  expect(dispatch).not.toHaveBeenCalledWith({ type: 'clear' })
  expect(loadOrder()).toBeNull()
})

test.each([
  ['pointing off Stripe', 'https://evilstripe.com/pay'],
  ['using a non-https url to a Stripe host', 'http://checkout.stripe.com/c/pay/cs_test_1'],
  ['without a valid https url', 'javascript:alert(1)'],
])('a checkout session response %s keeps the cart and does not navigate', async (_case, url) => {
  const dispatch = vi.fn<Dispatch>()
  const assignSpy = stubSessionResponse({ ok: true, url })

  renderCheckout(dispatch)

  await payWithCard()

  await waitFor(() => {
    expect(toast).toHaveBeenCalledWith(CARD_UNAVAILABLE)
  })

  expect(dispatch).not.toHaveBeenCalledWith({ type: 'clear' })
  expect(assignSpy).not.toHaveBeenCalled()
  expect(loadOrder()).toBeNull()
})

test('a checkout session response with a valid https url clears the cart and navigates there', async () => {
  const dispatch = vi.fn<Dispatch>()
  const assignSpy = stubSessionResponse({ ok: true, url: STRIPE_CHECKOUT_URL })

  renderCheckout(dispatch)

  await payWithCard()

  await waitFor(() => {
    expect(assignSpy).toHaveBeenCalledWith(STRIPE_CHECKOUT_URL)
  })

  expect(dispatch).toHaveBeenCalledWith({ type: 'clear' })
  expect(toast).not.toHaveBeenCalled()
  expect(loadOrder()).toMatchObject({ payment: 'stripe', paymentStatus: 'pending' })
})

test('the redirect notice replaces the empty-cart view while the browser leaves for Stripe', async () => {
  const dispatch = vi.fn<Dispatch>()
  const assignSpy = stubSessionResponse({ ok: true, url: STRIPE_CHECKOUT_URL })
  const { rerender } = renderCheckout(dispatch)

  await payWithCard()

  await waitFor(() => {
    expect(assignSpy).toHaveBeenCalled()
  })

  rerender(checkoutPage(dispatch, []))

  expect(screen.queryByText('Your cart is empty.')).toBeNull()
  expect(screen.getByRole('status')).toHaveTextContent('Taking you to Stripe…')
})

test('the redirect notice goes away when the page is restored from the cache', async () => {
  const dispatch = vi.fn<Dispatch>()
  const assignSpy = stubSessionResponse({ ok: true, url: STRIPE_CHECKOUT_URL })
  const { rerender } = renderCheckout(dispatch)

  await payWithCard()

  await waitFor(() => {
    expect(assignSpy).toHaveBeenCalled()
  })

  rerender(checkoutPage(dispatch, []))

  expect(screen.getByRole('status')).toHaveTextContent('Taking you to Stripe…')

  act(() => {
    window.dispatchEvent(persistedPageShow())
  })

  expect(screen.queryByRole('status')).toBeNull()
})

test('a page restored from the back-forward cache puts the pending order back into the cart', async () => {
  const reloadSpy = vi.fn()
  const dispatch = vi.fn<Dispatch>()
  const order = makeOrder({ payment: 'stripe', paymentStatus: 'pending' })

  vi.stubGlobal('location', { ...window.location, assign: vi.fn(), reload: reloadSpy })
  renderCheckout(dispatch, [])
  saveOrder(order)

  act(() => {
    window.dispatchEvent(persistedPageShow())
  })

  expect(dispatch).toHaveBeenCalledWith({ type: 'replace', items: order.items })
  expect(loadOrder()).toBeNull()
  expect(reloadSpy).not.toHaveBeenCalled()
})

test('a page restored from the back-forward cache with items in the cart changes nothing', async () => {
  const reloadSpy = vi.fn()
  const dispatch = vi.fn<Dispatch>()
  const order = makeOrder({ payment: 'stripe', paymentStatus: 'pending' })

  vi.stubGlobal('location', { ...window.location, assign: vi.fn(), reload: reloadSpy })
  renderCheckout(dispatch)
  saveOrder(order)

  act(() => {
    window.dispatchEvent(persistedPageShow())
  })

  expect(dispatch).not.toHaveBeenCalledWith({ type: 'replace', items: expect.anything() })
  expect(reloadSpy).not.toHaveBeenCalled()
  expect(loadOrder()).toEqual(order)
})

test('a pending Stripe order is restored into the cart and cleared from storage', async () => {
  const order = makeOrder()
  const dispatch = vi.fn<Dispatch>()

  saveOrder(order)

  renderCheckout(dispatch, [])

  await waitFor(() => {
    expect(dispatch).toHaveBeenCalledWith({ type: 'replace', items: order.items })
  })

  await waitFor(() => {
    expect(loadOrder()).toBeNull()
  })
})

test('a placed demo order is not restored and shows the placed message', async () => {
  const order = makeOrder({ payment: 'demo', paymentStatus: undefined })
  const dispatch = vi.fn<Dispatch>()

  saveOrder(order)

  renderCheckout(dispatch, [])

  expect(await screen.findByText('Your order was placed.')).toBeInTheDocument()
  expect(dispatch).not.toHaveBeenCalled()
  expect(loadOrder()).not.toBeNull()
})

test('a paid Stripe order is not restored, stays stored and the cart stays empty', async () => {
  const order = makeOrder({ paymentStatus: 'paid' })
  const dispatch = vi.fn<Dispatch>()

  saveOrder(order)

  renderCheckout(dispatch, [])

  expect(await screen.findByText('Your order was placed.')).toBeInTheDocument()
  expect(dispatch).not.toHaveBeenCalledWith({ type: 'replace', items: order.items })
  expect(loadOrder()).not.toBeNull()
  expect(loadOrder()?.paymentStatus).toBe('paid')
})

test('a demo order is stored before the buyer is sent to the confirmation page, and the cart is cleared', async () => {
  const dispatch = vi.fn<Dispatch>()
  const storedAtNavigation: (Order | null)[] = []

  pushMock.mockImplementationOnce(() => {
    storedAtNavigation.push(loadOrder())
  })

  renderCheckout(dispatch)

  await fillCheckoutForm(userEvent)
  await userEvent.click(screen.getByRole('button', { name: /place demo order/i }))

  await waitFor(() => {
    expect(pushMock).toHaveBeenCalledWith('/checkout/success/')
  })

  expect(storedAtNavigation).toEqual([expect.objectContaining({ payment: 'demo', delivery: 'standard', address: BUYER })])
  expect(loadOrder()?.paymentStatus).toBeUndefined()
  expect(dispatch).toHaveBeenCalledWith({ type: 'clear' })
  expect(toast).not.toHaveBeenCalled()
})
