"use strict";
document.querySelectorAll(".product-options").forEach(group=>{
 const size=group.querySelector("select"), qty=group.querySelector("[data-quantity]"), button=group.querySelector("[data-add-cart]"), message=group.querySelector(".cart-message");
 if(window.BWS_MERCH_CATALOG?.[group.dataset.product]?.visible!==true)return;
 button.disabled=false;
 button.addEventListener("click",()=>{
  const ok=window.BWS_CART.add(group.dataset.product,size.value,Number(qty.value));
  message.textContent=ok?"Added to cart.":"Unable to add. Limit five total units per order; check browser storage.";
  window.BWS_CART.updateBadges();
 });
});
