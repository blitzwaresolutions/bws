"use strict";
(() => {
 const $ = id => document.getElementById(id);
 const products = $("product"), sizes = $("size"), qty = $("qty"), result = $("result");
 // PayPal Standard Checkout SDK sandbox preview. No orders or captures are created.
 const catalog = window.BWS_MERCH_CATALOG;
 const cart = window.BWS_CART;

 // Catalog visibility is authoritative for the public test UI.
 for (const option of [...products.options]) if (catalog[option.value]?.visible !== true) option.remove();
 const params = new URLSearchParams(location.search);
 const cartMode = params.get("cart") === "1";
 function renderCart(){
  const lines=cart.read(),root=$("order-items");root.replaceChildren();
  if(!lines.length){const p=document.createElement("p");p.textContent="Cart is empty. Add products before checkout.";root.append(p);}
  else lines.forEach(line=>{const p=document.createElement("p");p.textContent=line.qty+" × "+catalog[line.id].name+" ("+line.size+")"+(cart.priceFor(line.id,line.size)===null?" — Price pending":" — "+cart.money(cart.priceFor(line.id,line.size)*line.qty));root.append(p);});
  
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
 const money = cart.money, priceFor=cart.priceFor;
 function updatePreviewPrice(){
   const lines=cartMode?cart.read():[{id:products.value,size:sizes.value,qty:Number(qty.value)}];
   const priced=lines.length>0&&lines.every(l=>Number.isSafeInteger(l.qty)&&l.qty>=1&&priceFor(l.id,l.size)!==null);
   const units=lines.reduce((sum,l)=>sum+(Number.isSafeInteger(l.qty)&&l.qty>0?l.qty:0),0);
   const withinLimit=units<=cart.max&&lines.every(l=>l.qty<=cart.max);
   const valid=priced&&withinLimit;
   const subtotal=valid?lines.reduce((sum,l)=>sum+priceFor(l.id,l.size)*l.qty,0):null;
   const unit=valid?(lines.length===1?money(priceFor(lines[0].id,lines[0].size)):"Multiple items"):"Not verified";
   $("summary-unit").textContent=unit;
   $("summary-qty").textContent=units?String(units):"—";
   $("summary-subtotal").textContent=valid?money(subtotal):"Not available";
   $("summary-shipping").textContent=valid?"Included (eligible US destinations)":"Pending";
   $("summary-tax").textContent="Not calculated";
   $("summary-total").textContent=valid?money(subtotal):"Not available";
   $("summary-status").textContent=valid?"Test estimate before sales tax. No payment will be processed.":!withinLimit?"Maximum five items per order. Reduce quantity before checkout.":"Pricing is not verified for this selection.";

   const tester=$("sandbox-tester"),link=$("sandbox-link");
   if(tester&&link){const mug=valid&&lines.every(l=>l.id==="cyberwatch-mug"&&["11 oz","15 oz"].includes(l.size));tester.hidden=!mug;if(mug){const counts=lines.reduce((a,l)=>{a[l.size]+=l.qty;return a;},{"11 oz":0,"15 oz":0});link.href="https://merch-sandbox-test.blitzwaresolutions-dff.workers.dev/?small="+counts["11 oz"]+"&large="+counts["15 oz"];}}
   return valid;
 }
 if(cartMode){$("cart-order").hidden=false;$("single-order").hidden=true;renderCart();window.addEventListener("storage",()=>{renderCart();updatePreviewPrice();result.textContent="Cart updated. Payment preview only.";});window.addEventListener("pageshow",()=>{renderCart();updatePreviewPrice();});}
 if (params.has("product") && ![...products.options].some(o => o.value === params.get("product"))) { result.textContent="This product is not currently listed. Return to Apparel to select an available preview."; return; }
 if ([...products.options].some(o => o.value === params.get("product"))) products.value = params.get("product");
 updateSizes();
 if ([...sizes.options].some(o => o.value === params.get("size"))) sizes.value = params.get("size");
 const requestedQty=params.get("qty");if(!cartMode&&requestedQty!==null){if([...qty.options].some(o=>o.value===requestedQty))qty.value=requestedQty;else{qty.value="";result.textContent="Invalid quantity. Select one to five items.";}}
 updatePreviewPrice();
 
 products.addEventListener("change", () => { updateSizes(); updatePreviewPrice(); });
 [sizes,qty].forEach(el => el.addEventListener("change",updatePreviewPrice));

 // Official PayPal SDK renders eligible funding buttons; explicitly allowlist
 // the requested methods instead of maintaining custom payment controls.
 // Preview deliberately rejects every click before order creation or capture.
 const previewMessage = "PayPal preview only. No payment or order has been created.";
 const stop = () => { result.textContent = previewMessage; };
 async function renderPayPalPreview() {
   if (!window.paypal || typeof window.paypal.Buttons !== "function") {
     result.textContent = "PayPal preview could not load. Refresh to try again.";
     return;
   }
   const sdk = window.paypal;
   const funding = ["PAYPAL","VENMO","PAYLATER","CREDIT","CARD"];
   let shown = 0;
   for (const key of funding) {
     if (!sdk.FUNDING?.[key]) continue;
     const host = document.createElement("div");
     const buttons = sdk.Buttons({
       fundingSource: sdk.FUNDING[key],
       style: { layout: "vertical", shape: "rect", height: 45 },
       onClick(_data, actions) { stop(); return actions.reject(); },
       createOrder() { stop(); return Promise.reject(new Error("Preview only")); },
       onApprove() { stop(); return Promise.reject(new Error("Preview only")); },
       onCancel: stop,
       onError: stop
     });
     if (!buttons.isEligible()) continue;
     $("paypal-button-container").append(host);
     try { await buttons.render(host); shown++; }
     catch { host.remove(); }
   }
   result.textContent = shown ? previewMessage : "No PayPal preview buttons are eligible in this browser.";
 }
 renderPayPalPreview().catch(() => { result.textContent = "PayPal preview could not load. Refresh to try again."; });
})();
