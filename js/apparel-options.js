"use strict";
document.querySelectorAll(".product-options").forEach(group=>{
 const size=group.querySelector("select"),qty=group.querySelector("[data-quantity]"),button=group.querySelector("[data-add-cart]"),buy=group.querySelector("[data-buy-now]"),message=group.querySelector(".cart-message"),price=group.querySelector("[data-product-price]");
 const cart=window.BWS_CART,id=group.dataset.product;
 if(!cart||!size||!qty||!button||window.BWS_MERCH_CATALOG?.[id]?.visible!==true)return;
 function update(){const p=cart.priceFor(id,size.value),n=Number(qty.value),valid=Number.isInteger(n)&&n>=1&&n<=cart.max;button.disabled=!valid;if(buy)buy.disabled=!valid||p===null;if(price){const unit=group.querySelector("[data-unit-price]"),label=group.querySelector("[data-price-label]"),subtotalLabel=group.querySelector("[data-subtotal-label]");if(unit&&label&&subtotalLabel){label.textContent="Selected price · "+size.value;unit.textContent=p===null?"Price pending":cart.money(p);subtotalLabel.textContent="Subtotal · "+n+(n===1?" item":" items");price.textContent=p===null||!valid?"Not available":cart.money(p*n);}else price.textContent=p===null?"Price pending":cart.money(p)+" each · "+n+" item(s) · "+cart.money(p*n)+" before tax";}}
 size.addEventListener("change",update);qty.addEventListener("change",update);update();
 const viewCart=group.querySelector("[data-view-cart]");
 function syncCartLink(){if(viewCart)viewCart.hidden=!cart.read().some(line=>line.id===id);}
 syncCartLink();
 window.addEventListener("pageshow",syncCartLink);
 window.addEventListener("storage",syncCartLink);
 button.addEventListener("click",()=>{const ok=cart.add(id,size.value,Number(qty.value));message.textContent=ok?"Added to cart.":cart.count()+Number(qty.value)>cart.max?"Maximum five items per order. Reduce quantity or edit your cart.":"Unable to add. Check browser storage.";syncCartLink();});
 if(buy)buy.addEventListener("click",()=>{const n=Number(qty.value);if(cart.priceFor(id,size.value)===null||!Number.isInteger(n)||n<1||n>cart.max)return;const p=new URLSearchParams({product:id,size:size.value,qty:String(n)});location.href="checkout.html?"+p.toString();});
});
