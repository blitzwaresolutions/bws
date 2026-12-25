"use strict";
(() => {
 const core = (function cartCore(catalog){
 const max=5;
 function valid(id,size){return typeof id==="string"&&Object.prototype.hasOwnProperty.call(catalog,id)&&typeof size==="string"&&catalog[id]?.visible===true&&Array.isArray(catalog[id].sizes)&&catalog[id].sizes.includes(size);}
 function total(lines){return lines.reduce((n,x)=>n+x.qty,0);}
 function clean(raw){
  const result=[];
  if(!Array.isArray(raw)||raw.length>200)return result;
  for(const item of raw){
   if(!item||!valid(item.id,item.size)||!Number.isSafeInteger(item.qty)||item.qty<1||item.qty>max)continue;
   if(total(result)+item.qty>max)return [];
   const found=result.find(x=>x.id===item.id&&x.size===item.size);
   if(found)found.qty+=item.qty;else result.push({id:item.id,size:item.size,qty:item.qty});
  }
  return result;
 }
 function add(raw,id,size,qty){
  const lines=clean(raw);
  if(!valid(id,size)||!Number.isSafeInteger(qty)||qty<1||total(lines)+qty>max)return null;
  const found=lines.find(x=>x.id===id&&x.size===size);
  if(found)found.qty+=qty;else lines.push({id,size,qty});return lines;
 }
 function change(raw,id,size,qty){
  const lines=clean(raw);
  if(!valid(id,size)||!Number.isSafeInteger(qty)||qty<0||qty>max)return null;
  const index=lines.findIndex(x=>x.id===id&&x.size===size);
  if(index<0||total(lines)-lines[index].qty+qty>max)return null;
  if(qty===0)lines.splice(index,1);else lines[index].qty=qty;return lines;
 }
 function count(raw){return total(clean(raw));}
 return {clean,add,change,count,max};
})(window.BWS_MERCH_CATALOG);
 const key = "bws-merch-cart-v1";
 function read(){try{return core.clean(JSON.parse(localStorage.getItem(key)||"[]"));}catch{return [];}}
 function write(lines){try{localStorage.setItem(key,JSON.stringify(core.clean(lines)));return true;}catch{return false;}}
 function updateBadges(){const count=core.count(read());document.querySelectorAll("[data-cart-count]").forEach(el=>{el.textContent=String(count);if(el.classList.contains("cart-count")){el.hidden=count===0;el.closest(".cart-nav-link")?.setAttribute("aria-label","Shopping cart, "+count+(count===1?" item":" items"));}});}
 function add(id,size,qty){const next=core.add(read(),id,size,qty);return next!==null&&write(next);}
 function change(id,size,qty){const next=core.change(read(),id,size,qty);return next!==null&&write(next);}
 window.BWS_CART=Object.freeze({read,add,change,clear:()=>write([]),count:()=>core.count(read()),updateBadges,max:core.max});
 window.addEventListener("storage",e=>{if(e.key===key||e.key===null)updateBadges();});
 window.addEventListener("pageshow",updateBadges);
 updateBadges();
})();
