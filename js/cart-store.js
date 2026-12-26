"use strict";
(() => {
 const core = (function cartCore(catalog){
 const max=5,legacyMax=10;
 function valid(id,size){return typeof id==="string"&&Object.prototype.hasOwnProperty.call(catalog,id)&&typeof size==="string"&&catalog[id].visible===true&&catalog[id].sizes.includes(size);}
 function clean(raw){const result=[];if(!Array.isArray(raw))return result;for(const item of raw.slice(0,200)){if(!item||!valid(item.id,item.size)||!Number.isInteger(item.qty)||item.qty<1||item.qty>legacyMax)continue;const found=result.find(x=>x.id===item.id&&x.size===item.size);if(found)found.qty=Math.min(legacyMax,found.qty+item.qty);else result.push({id:item.id,size:item.size,qty:item.qty});}return result;}
 function add(raw,id,size,qty){const lines=clean(raw);if(!valid(id,size)||!Number.isInteger(qty)||qty<1||qty>max||count(lines)+qty>max)return null;const found=lines.find(x=>x.id===id&&x.size===size);if(found){if(found.qty+qty>max)return null;found.qty+=qty;}else lines.push({id,size,qty});return lines;}
 function change(raw,id,size,qty){const lines=clean(raw);if(!valid(id,size)||!Number.isInteger(qty)||qty<0||qty>max)return null;const index=lines.findIndex(x=>x.id===id&&x.size===size);if(index<0)return null;const old=lines[index].qty;if(qty>old&&count(lines)-old+qty>max)return null;if(qty===0)lines.splice(index,1);else lines[index].qty=qty;return lines;}
 function count(raw){return clean(raw).reduce((n,x)=>n+x.qty,0);}
 return {clean,add,change,count,max};
})(window.BWS_MERCH_CATALOG);
 const key = "bws-merch-cart-v1";
 function priceFor(id,size){const item=window.BWS_MERCH_CATALOG[id],p=item?.testPriceBySize?.[size];return item?.visible===true&&item.sizes.includes(size)&&Number.isSafeInteger(p)&&p>0?p:null;}
 function totals(raw){const lines=core.clean(raw),units=core.count(lines),priced=lines.length>0&&lines.every(l=>priceFor(l.id,l.size)!==null);return {units,priced,withinLimit:units<=core.max,subtotal:priced?lines.reduce((n,l)=>n+priceFor(l.id,l.size)*l.qty,0):null};}
 function money(cents){return "$"+(cents/100).toFixed(2)+" USD";}
 function read(){try{return core.clean(JSON.parse(localStorage.getItem(key)||"[]"));}catch{return [];}}
 function write(lines){try{localStorage.setItem(key,JSON.stringify(core.clean(lines)));updateBadges();return true;}catch{return false;}}
 function updateBadges(){const count=core.count(read());document.querySelectorAll("[data-cart-count]").forEach(el=>{el.textContent=String(count);if(el.classList.contains("cart-count")){el.hidden=count===0;el.closest(".cart-nav-link")?.setAttribute("aria-label","Shopping cart, "+count+(count===1?" item":" items"));}});}
 function add(id,size,qty){const next=core.add(read(),id,size,qty);return next!==null&&write(next);}
 function change(id,size,qty){const next=core.change(read(),id,size,qty);return next!==null&&write(next);}
 window.BWS_CART=Object.freeze({read,add,change,clear:()=>write([]),count:()=>core.count(read()),updateBadges,priceFor,totals,money,max:core.max});
 window.addEventListener("storage",e=>{if(e.key===key||e.key===null)updateBadges();});
 window.addEventListener("pageshow",updateBadges);
 updateBadges();
})();
