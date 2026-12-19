# BWS checkout — test mode
All five payment links currently simulate method selection locally. No payments, pricing, order creation, or customer data collection. No Stripe.
Public placeholder configuration: js/checkout-config.js. Values are intentionally empty and not used by the simulator.
PayPal sandbox: https://developer.paypal.com/checkout/integrate
Cash App Pay sandbox: https://developers.cash.app/cash-app-pay-partner-api/guides/technical-guides/sandbox/developer-sandbox
Never commit client secrets, merchant tokens, webhook secrets, or passwords to this public repository. Store them in a private backend secret store. Only public client IDs may be exposed.
To enable actual sandbox processing, implement a backend that creates and captures orders using sandbox credentials, validates pricing and product availability, and verifies provider callbacks. No client-side switch enables payments. Confirm Visa/Mastercard and Venmo merchant eligibility. Cash App requires its own approved integration; manual payment is not automated checkout. Production activation requires approved fulfillment, shipping, taxes, returns, and security review.
