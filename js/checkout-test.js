"use strict";
(() => {
 const $ = id => document.getElementById(id);
 const products = $("product"), sizes = $("size"), qty = $("qty"), result = $("result");
 const methods = new Map([["paypal","PayPal"],["visa","Visa"],["mastercard","Mastercard"],["venmo","Venmo"],["cashapp","Cash App"]]);
 const shirtSizes = ["S","M","L","XL","2XL","3XL"];
 function updateSizes() {
   const previous = sizes.value;
   const options = products.value.endsWith("-hat") ? ["One size (preview)"] : shirtSizes;
   sizes.replaceChildren(...options.map(v => { const option = document.createElement("option"); option.value = v; option.textContent = v; return option; }));
   if (options.includes(previous)) sizes.value = previous;
 }
 function selectMethod(method) {
   if (!methods.has(method)) return;
   document.querySelectorAll("[data-method]").forEach(a => {
     if (a.dataset.method === method) a.setAttribute("aria-current","true"); else a.removeAttribute("aria-current");
   });
   const label = products.selectedOptions[0].textContent;
   result.textContent = "SIMULATED — " + methods.get(method) + " selected for " + qty.value + " × " + label + " (" + sizes.value + "). No payment processed, no order placed. Merchant integration pending.";
   $("payment-preview").focus();
 }
 const params = new URLSearchParams(location.search);
 if ([...products.options].some(o => o.value === params.get("product"))) products.value = params.get("product");
 updateSizes();
 let selected = methods.has(params.get("method")) ? params.get("method") : null;
 if (selected) selectMethod(selected);
 products.addEventListener("change", () => { updateSizes(); if (selected) selectMethod(selected); });
 [sizes,qty].forEach(el => el.addEventListener("change", () => { if (selected) selectMethod(selected); }));
 document.querySelectorAll("[data-method]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); selected = a.dataset.method; selectMethod(selected); }));
})();
