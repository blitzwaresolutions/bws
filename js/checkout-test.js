"use strict";
(() => {
 const $ = id => document.getElementById(id);
 const products = $("product"), sizes = $("size"), qty = $("qty"), result = $("result");
 const methods = new Map([["paypal","PayPal"],["visa","Visa"],["mastercard","Mastercard"],["venmo","Venmo"],["cashapp","Cash App"],["amex","American Express"],["discover","Discover"],["applepay","Apple Pay"],["googlepay","Google Pay"],["link","Link"]]);
 const catalog = window.BWS_MERCH_CATALOG;
 const cart = window.BWS_CART;
 const radios = [...document.querySelectorAll('input[type="radio"][data-method]')];
 // Catalog visibility is authoritative for the public test UI.
 for (const option of [...products.options]) if (catalog[option.value]?.visible !== true) option.remove();
 const params = new URLSearchParams(location.search);
 const cartMode = params.get("cart") === "1";
 function renderCart(){
  const lines=cart.read(),root=$("order-items");root.replaceChildren();
  if(!lines.length){const p=document.createElement("p");p.textContent="Cart is empty. Add products before checkout.";root.append(p);}
  else lines.forEach(line=>{const p=document.createElement("p");p.textContent=line.qty+" × "+catalog[line.id].name+" ("+line.size+")";root.append(p);});
  radios.forEach(r=>{r.disabled=!lines.length;if(!lines.length)r.checked=false;});
  return lines;
 }
 function updateSizes() {
   const previous = sizes.value;
   const item = catalog[products.value];
   if(!item){sizes.replaceChildren();return;}
   const options = item.sizes;
   const guide = $("supplier-guide");
   guide.hidden = !item.source;
   if (item.source) guide.href = item.source; else guide.removeAttribute("href");
   $("variant-info").textContent = item.provisional ? "Exact product, variant, artwork and supplier not confirmed. Simulation only." : item.color + " · Supplier catalog sizing; exact variant availability and decoration pending.";
   sizes.replaceChildren(...options.map(v => { const option = document.createElement("option"); option.value = v; option.textContent = v; return option; }));
   if (options.includes(previous)) sizes.value = previous;
 }
 function updatePreviewPrice() {
   const price = catalog[products.value]?.testPriceBySize?.[sizes.value], n=Number(qty.value);
   const node=$("selection-price");
   if (!node) return;
   node.textContent = Number.isSafeInteger(price)&&Number.isSafeInteger(n)&&n>=1&&n<=10
     ? "Simulated merchandise subtotal: $"+(price*n/100).toFixed(2)+" USD · Standard US shipping included · Tax pending · No payment."
     : "Price, tax and shipping: pending.";
 }
 function selectMethod(method) {
   if (!methods.has(method)) return;
   if(!cartMode&&(!catalog[products.value]?.visible||!sizes.value)){result.textContent="Select an available product first.";return;}
   if(cartMode&&!renderCart().length){result.textContent="Cart is empty. No payment simulation performed.";return;}
   radios.forEach(r=>{r.checked=r.dataset.method===method;});
   const label = cartMode ? cart.count()+" cart item(s)" : qty.value+" × "+products.selectedOptions[0].textContent+" ("+sizes.value+")";
   result.textContent = "SIMULATED — "+methods.get(method)+" selected for "+label+". No payment processed, no order placed. Merchant integration pending.";
   // Preserve keyboard focus on the native radio group.
 }
 if(cartMode){$("cart-order").hidden=false;$("single-order").hidden=true;renderCart();window.addEventListener("storage",()=>{renderCart();result.textContent="Cart changed. Select a test payment method again.";});window.addEventListener("pageshow",renderCart);}
 if (params.has("product") && ![...products.options].some(o => o.value === params.get("product"))) { result.textContent="This product is not currently listed. Return to Apparel to select an available preview."; radios.forEach(r=>{r.disabled=true;r.checked=false;}); return; }
 if ([...products.options].some(o => o.value === params.get("product"))) products.value = params.get("product");
 updateSizes();
 if ([...sizes.options].some(o => o.value === params.get("size"))) sizes.value = params.get("size");
 updatePreviewPrice();
 if(!cartMode)radios.forEach(r=>{r.disabled=!products.options.length;});
 let selected = methods.has(params.get("method")) ? params.get("method") : null;
 if (selected) selectMethod(selected);
 products.addEventListener("change", () => { updateSizes(); updatePreviewPrice(); if (selected) selectMethod(selected); });
 [sizes,qty].forEach(el => el.addEventListener("change", () => { updatePreviewPrice(); if (selected) selectMethod(selected); }));
 radios.forEach(r=>r.addEventListener("change",()=>{if(r.checked&&!r.disabled){selected=r.dataset.method;selectMethod(selected);}}));
})();
