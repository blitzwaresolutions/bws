# BWS POD BASE1.1 — credential-free preparation

**Research only.** All 39 storefront IDs are mapped to candidate suppliers, not approved fulfillment SKUs. No payment, order creation, product publishing, artwork upload, customer PII or production calls exist in this module. The public storefront remains in simulation mode.

## Run without accounts
From repo root (Node.js 20+; no third-party packages):
```sh
node --test tools/pod/core.test.cjs
node tools/pod/research.cjs --offline
```
Supplier mapping: `supplier-map.json`. Earlier cost estimates are explicitly unverified; no estimates are actual quotes. Candidate IDs must match returned titles, sizes, print placements and provider. Do not treat missing shipping or costs as zero. The contribution function includes payment fees and shipping; it does not calculate tax, returns or business overhead. Set other costs manually; the fee base may include tax where charged.

## After account creation: local, read-only discovery
Create Printify and Printful personal access tokens with minimum available read-only catalog/product permissions. If scope is unavailable, do not grant writes merely for this tool. Set PRINTIFY_API_TOKEN or PRINTFUL_API_TOKEN in a private local process environment, using a secure secret manager or a hidden shell prompt. Never put credentials in this public repository, commands saved in history, browser JS, public Actions logs, or chat. No secrets are needed for offline tests.

```sh
node tools/pod/research.cjs --discover printify
node tools/pod/research.cjs --discover printful
```
First run searches catalog titles and returns candidate IDs. Local reports are written to ignored `tools/pod/.private/` with restricted permissions and never printed or committed. Archive the report outside the repo before rerunning. Review candidates, then create `tools/pod/.private/selections.json` using the following shape (numbers are illustrative, NOT real selected IDs):
```json
{"coffee-mug":{"catalogId":123,"providerId":456},"tactical-shirt":{"catalogId":789}}
```
For Printify, omit providerId to list providers first. After creating an approved artwork-configured supplier product manually, optionally add shopId and productId to retrieve its actual variant fulfillment costs; blank blueprint responses do not establish manufacturing cost. Shipping profiles give first/additional US rates, not a checkout quote. Printful reports base USD variant costs and decoration fields separately; exact tracked shipping and full decoration cost still need a quote. Never assume catalog candidates are in stock or approved.

Merchize requires the seller dashboard's store-specific base URL, token and endpoint documentation (Integrations > API). Adapter intentionally not implemented until that contract is confirmed. Specialty suppliers require confirmed single-unit production, tracking, return policy, API access and costs. No real order path is enabled by adding tokens.

## Launch gates (not implemented)
Approved production artwork and physical sample; SKU/variant and placement approval; actual USD landed cost and tracked shipping quote; authenticated payment webhook verification, idempotency and replay protection; verified supplier order routing; manual approval before initial production; refunds and reconciliation. Do not enable live checkout until these are passed. Use commercial-compatible hosting for live ecommerce, not GitHub Pages.

Official API docs: https://developers.printify.com/ | https://developers.printful.com/docs/ | https://merchize.com/api-integration/

## Quote review and margin automation
Create a private `tools/pod/.private/quotes.json` array from supplier quotations or confirmed API data. Each row needs an exact BWS ID, variant, ISO quote date, source, currency USD, and integer cents for all monetary fields. Example below is **fictional test data**, not a supplier quote:

```json
[{"id":"coffee-mug","variant":"11 oz","quotedAt":"2026-12-20","source":"example only","currency":"USD","retailCents":1995,"customerShippingCents":495,"productionCents":640,"decorationCents":100,"supplierShippingCents":495,"otherCents":0,"feeBaseCents":2490,"feeFixedCents":30,"feeBps":290}]
```

Run `node tools/pod/research.cjs --quotes` to calculate contribution per quoted variant, list unquoted product IDs and flag incomplete costs. It does not approve quotes, update public prices or calculate tax. Keep the report private. Remove or archive an existing margin-review.json before rerunning.
