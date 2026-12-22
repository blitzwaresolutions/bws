# BWS checkout — test mode
All five payment links currently simulate method selection locally. No payments, pricing, order creation, or customer data collection. No Stripe.
Public placeholder configuration: js/checkout-config.js. Values are intentionally empty and not used by the simulator.
PayPal sandbox: https://developer.paypal.com/checkout/integrate
Cash App Pay sandbox: https://developers.cash.app/cash-app-pay-partner-api/guides/technical-guides/sandbox/developer-sandbox
Never commit client secrets, merchant tokens, webhook secrets, or passwords to this public repository. Store them in a private backend secret store. Only public client IDs may be exposed.
To enable actual sandbox processing, implement a backend that creates and captures orders using sandbox credentials, validates pricing and product availability, and verifies provider callbacks. No client-side switch enables payments. Confirm Visa/Mastercard and Venmo merchant eligibility. Cash App requires its own approved integration; manual payment is not automated checkout. Production activation requires approved fulfillment, shipping, taxes, returns, and security review.

## Candidate supplier size mapping (2026-12-19)
Assumption: Printful is the intended catalog. Exact color/size variant IDs, decoration, stock and prices are not verified. No real orders enabled.
- Tactical T-Shirt (tactical-shirt): XS, S, M, L, XL, 2XL, 3XL. https://www.printful.com/custom/mens/t-shirts/all-over-print-mens-athletic-t-shirt
- Tactical T-Shirt — Basic (tactical-basic): XS, S, M, L, XL, 2XL, 3XL. https://www.printful.com/custom/mens/t-shirts/all-over-print-mens-athletic-t-shirt
- Polo Shirt (polo-shirt): XS, S, M, L, XL, 2XL, 3XL. https://www.printful.com/custom/products/all/mens-all-over-print-slim-fit-polo-shirt
- Polo Shirt — Basic (polo-basic): XS, S, M, L, XL, 2XL, 3XL. https://www.printful.com/custom/products/all/mens-all-over-print-slim-fit-polo-shirt
- Budget T-Shirt (budget-shirt): XS, S, M, L, XL, 2XL, 3XL, 4XL, 5XL. https://www.printful.com/custom/mens/t-shirts/unisex-basic-softstyle-t-shirt-gildan-64000
- Budget T-Shirt — Basic (budget-basic): XS, S, M, L, XL, 2XL, 3XL, 4XL, 5XL. https://www.printful.com/custom/mens/t-shirts/unisex-basic-softstyle-t-shirt-gildan-64000
- Standard Hat (standard-hat): One size (adjustable). https://www.printful.com/custom/embroidered/hats/low-profile-baseball-cap-otto-cap-18-253
- Commander Hat (commander-hat): Size pending supplier confirmation. Exact gold-trim supplier pending.

## Test cart
`cart.html` supports multiple product/size lines, quantity edits, removal and clear. The cart stores only catalog IDs, sizes and quantities locally in the browser under `bws-merch-cart-v1`. No customer data or actual prices are stored. Maximum 10 units per product/size. Checkout uses `?cart=1`; legacy single-product test links remain supported. Empty cart blocks payment simulation. Browser storage is untrusted and must never authorize real order pricing or fulfillment. Actual backend validation remains mandatory.

## Product visibility (2026-12-22)
Only the eight illustrated apparel previews are public. Pending artwork sections are retained as inert HTML templates: `pending-apparel-products` in apparel.html and `pending-merch-products` in merch.html. Catalog entries have explicit `visible` flags. To release a product, approve its image, move its individual card from the template into the live category grid (replace the placeholder with the approved image), set `visible: true` in js/merch-catalog.js and add the matching checkout option. Existing hidden items in browser carts are filtered out. Hidden templates and catalog metadata remain readable in public source; this is merchandising visibility, not access control. No live orders enabled.
