"use strict";
(() => {
 const $ = id => document.getElementById(id);
 const products = $("product"), sizes = $("size"), qty = $("qty"), result = $("result");
 const methods = new Map([["paypal","PayPal"],["visa","Visa"],["mastercard","Mastercard"],["venmo","Venmo"],["cashapp","Cash App"],["amex","American Express"],["discover","Discover"],["applepay","Apple Pay"],["googlepay","Google Pay"],["link","Link"]]);
 const catalog = window.BWS_MERCH_CATALOG || Object.create(null);
 const cart = window.BWS_CART;
 const links = () => document.querySelectorAll("[data-method]");
 const disableMethods = () => links().forEach(a => {a.removeAttribute("href");a.setAttribute("aria-disabled","true");a.removeAttribute("aria-current");});
 const visible = id => Object.prototype.hasOwnProperty.call(catalog,id) && catalog[id]?.visible === true && Array.isArray(catalog[id].sizes) && catalog[id].sizes.length > 0;
 for (const option of [...products.options]) if (!visible(option.value)) option.remove();
 const params = new URLSearchParams(location.search);
 const cartMode = params.get("cart") === "1";
 function renderCart(){
  const lines=cart.read(),root=$("order-items");root.replaceChildren();
  if(!lines.length){const p=document.createElement("p");p.textContent="Cart is empty. Add products before checkout.";root.append(p);}
  else lines.forEach(line=>{const p=document.createElement("p");p.textContent=line.qty+" × "+catalog[line.id].name+" ("+line.size+")";root.append(p);});
  links().forEach(a=>{a.setAttribute("aria-disabled",String(!lines.length));if(lines.length)a.href="checkout.html?cart=1&method="+a.dataset.method+"#payment-preview";else a.removeAttribute("href");});
  return lines;
 }
 function updateSizes() {
   if (!visible(products.value)) {sizes.replaceChildren();disableMethods();return false;}
   const previous = sizes.value;
   const item = catalog[products.value];
   const options = item.sizes;
   const guide = $("supplier-guide");
   guide.hidden = !item.source;
   if (item.source) guide.href = item.source; else guide.removeAttribute("href");
   $("variant-info").textContent = item.provisional ? "Exact product, variant, artwork and supplier not confirmed. Simulation only." : item.color + " · Supplier catalog sizing; exact variant availability and decoration pending.";
   sizes.replaceChildren(...options.map(v => { const option = document.createElement("option"); option.value = v; option.textContent = v; return option; }));
   if (options.includes(previous)) sizes.value = previous;
   return true;
 }
 function selectMethod(method) {
   if (!methods.has(method)) return;
   if(cartMode&&!renderCart().length){result.textContent="Cart is empty. No payment simulation performed.";return;}
   if(!cartMode){
     const n=Number(qty.value);
     if(!visible(products.value)||!catalog[products.value].sizes.includes(sizes.value)||!(/^[1-9][0-9]*$/.test(qty.value))||!Number.isSafeInteger(n)||!Number.isSafeInteger(cart?.max)||n>cart.max||![...qty.options].some(o=>o.value===qty.value)){
       links().forEach(a=>a.removeAttribute("aria-current"));
       result.textContent="Invalid product, size or quantity. No payment simulation performed.";
       return;
     }
   }
   links().forEach(a => {
     if (a.dataset.method === method) a.setAttribute("aria-current","true"); else a.removeAttribute("aria-current");
   });
   const label = cartMode ? cart.count()+" cart item(s)" : qty.value+" × "+catalog[products.value].name+" ("+sizes.value+")";
   result.textContent = "SIMULATED — "+methods.get(method)+" selected for "+label+". No payment processed, no order placed. Merchant integration pending.";
   $("payment-preview").focus();
 }
 if(!cart || !products.options.length){
   disableMethods();products.disabled=true;sizes.disabled=true;qty.disabled=true;
   result.textContent="No products available for checkout. No payment simulation performed.";
   return;
 }
 if(cartMode){$("cart-order").hidden=false;$("single-order").hidden=true;renderCart();window.addEventListener("storage",()=>{renderCart();result.textContent="Cart changed. Select a test payment method again.";});window.addEventListener("pageshow",renderCart);}
 if (params.has("product") && ![...products.options].some(o => o.value === params.get("product"))) { result.textContent="This product is not currently listed. Return to Apparel to select an available preview."; disableMethods(); return; }
 if ([...products.options].some(o => o.value === params.get("product"))) products.value = params.get("product");
 if(!updateSizes()){result.textContent="No valid product selected. No payment simulation performed.";return;}
 if ([...sizes.options].some(o => o.value === params.get("size"))) sizes.value = params.get("size");
 let selected = methods.has(params.get("method")) ? params.get("method") : null;
 if (selected) selectMethod(selected);
 products.addEventListener("change", () => { updateSizes(); if (selected) selectMethod(selected); });
 [sizes,qty].forEach(el => el.addEventListener("change", () => { if (selected) selectMethod(selected); }));
 links().forEach(a => a.addEventListener("click", e => { e.preventDefault(); selected = a.dataset.method; selectMethod(selected); }));
})();
