"use strict";
(() => {
 const cart=window.BWS_CART,catalog=window.BWS_MERCH_CATALOG,root=document.getElementById("cart-items"),status=document.getElementById("cart-status"),clear=document.getElementById("clear-cart"),checkout=document.getElementById("cart-checkout");
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 function render(){
  const lines=cart.read(),totals=cart.totals(lines);root.replaceChildren();clear.disabled=!lines.length;checkout.hidden=!totals.priced||!totals.withinLimit;
  const limit=document.getElementById("cart-limit");limit.textContent=totals.units>cart.max?"Order limit exceeded. Reduce your cart to five items before checkout.":totals.units+" of "+cart.max+" items allowed per order.";
  document.getElementById("cart-subtotal").textContent=totals.priced?cart.money(totals.subtotal):lines.length?"Pricing pending":"$0.00 USD";
  document.getElementById("cart-shipping").textContent=totals.priced?"Included (eligible US destinations)":"Pending";
  document.getElementById("cart-total").textContent=totals.priced?cart.money(totals.subtotal):lines.length?"Not available":"$0.00 USD";
  if(!lines.length)root.append(el("p",null,"Your cart is empty."));
  lines.forEach((line,i)=>{
   const row=el("article","cart-item"),img=el("img"),body=el("div","cart-item-copy"),controls=el("div","cart-item-controls"),qty=el("select"),label=el("label",null,"Quantity"),remove=el("button","cart-secondary","Remove");
   if(catalog[line.id].image||!catalog[line.id].concept){img.src=catalog[line.id].image||"img/merch/"+line.id+".webp";img.alt=catalog[line.id].name;img.width=120;img.height=100;}else{img.hidden=true;}
   body.append(el("h3",null,catalog[line.id].name),el("p",null,"Variant: "+line.size+" · "+catalog[line.id].color),el("p","cart-line-price",cart.priceFor(line.id,line.size)===null?"Price pending":cart.money(cart.priceFor(line.id,line.size))+" each · "+cart.money(cart.priceFor(line.id,line.size)*line.qty)+" subtotal"));
   qty.id="cart-qty-"+i;label.htmlFor=qty.id;
   const allowed=Math.max(1,Math.min(cart.max,cart.max-(totals.units-line.qty)));for(let n=1;n<=Math.max(allowed,line.qty);n++){const opt=el("option",null,String(n));opt.value=String(n);opt.disabled=n>allowed&&n>line.qty;qty.append(opt);}qty.value=String(line.qty);
   qty.addEventListener("change",()=>{const ok=cart.change(line.id,line.size,Number(qty.value));render();status.textContent=ok?"Quantity updated.":"Maximum five items per order, or unable to save changes.";document.getElementById(qty.id)?.focus();});
   remove.type="button";remove.setAttribute("aria-label","Remove "+catalog[line.id].name+" "+line.size);
   remove.addEventListener("click",()=>{const ok=cart.change(line.id,line.size,0);render();status.textContent=ok?"Item removed.":"Unable to save changes.";status.tabIndex=-1;status.focus();});
   controls.append(label,qty,remove);body.append(controls);row.append(catalog[line.id].concept&&!catalog[line.id].image?el("div",null,"Design pending"):img,body);root.append(row);
  });cart.updateBadges();
 }
 clear.addEventListener("click",()=>{if(!window.confirm("Clear all test cart items?"))return;const ok=cart.clear();render();status.textContent=ok?"Cart cleared.":"Unable to clear cart.";});
 window.addEventListener("storage",render);window.addEventListener("pageshow",render);render();
})();
