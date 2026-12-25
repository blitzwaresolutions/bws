"use strict";
(() => {
 const cart=window.BWS_CART,catalog=window.BWS_MERCH_CATALOG,root=document.getElementById("cart-items"),status=document.getElementById("cart-status"),clear=document.getElementById("clear-cart"),checkout=document.getElementById("cart-checkout");
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 function render(){
  const lines=cart.read();root.replaceChildren();clear.disabled=!lines.length;checkout.hidden=!lines.length;
  if(!lines.length)root.append(el("p",null,"Your cart is empty."));
  lines.forEach((line,i)=>{
   const row=el("article","cart-item"),img=el("img"),body=el("div","cart-item-copy"),controls=el("div","cart-item-controls"),qty=el("select"),label=el("label",null,"Quantity"),remove=el("button","cart-secondary","Remove");
   if(!catalog[line.id].concept){img.src="img/merch/"+line.id+".webp";img.alt=catalog[line.id].name;img.width=120;img.height=100;}else{img.hidden=true;}
   body.append(el("h3",null,catalog[line.id].name),el("p",null,"Variant: "+line.size+" · "+catalog[line.id].color),el("p",null,(catalog[line.id].concept?"$"+(catalog[line.id].targetPriceCents/100).toFixed(2):"Price pending")+(catalog[line.id].provisional?" · Supplier confirmation required":"")));
   qty.id="cart-qty-"+i;label.htmlFor=qty.id;
   for(let n=1;n<=cart.max-cart.count()+line.qty;n++){const opt=el("option",null,String(n));opt.value=String(n);qty.append(opt);}qty.value=String(line.qty);
   qty.addEventListener("change",()=>{const ok=cart.change(line.id,line.size,Number(qty.value));render();status.textContent=ok?"Quantity updated.":"Unable to save changes. Limit five total units per order.";document.getElementById(qty.id)?.focus();});
   remove.type="button";remove.setAttribute("aria-label","Remove "+catalog[line.id].name+" "+line.size);
   remove.addEventListener("click",()=>{const ok=cart.change(line.id,line.size,0);render();status.textContent=ok?"Item removed.":"Unable to save changes.";status.tabIndex=-1;status.focus();});
   controls.append(label,qty,remove);body.append(controls);row.append(catalog[line.id].concept?el("div",null,"Design pending"):img,body);root.append(row);
  });cart.updateBadges();
 }
 clear.addEventListener("click",()=>{if(!window.confirm("Clear all test cart items?"))return;const ok=cart.clear();render();status.textContent=ok?"Cart cleared.":"Unable to clear cart.";});
 window.addEventListener("storage",render);window.addEventListener("pageshow",render);render();
})();
