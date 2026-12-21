"use strict";
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"../..");
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,"supplier-map.json"),"utf8"));
function fail(msg){throw new Error(msg);}
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const money=x=>Number.isSafeInteger(x)&&x>=0;
function catalogFrom(text){const m=text.match(/Object\.freeze\(([\s\S]+)\);/);if(!m)fail("Catalog format changed");return JSON.parse(m[1]);}
function validate(map,catalog){
 if(map.mode!=="read-only-research"||map.orderSubmission!==false||map.production!==false||map.currency!=="USD")fail("Unsafe manifest");
 const seen=new Set();
 for(const r of map.mappings){
  if(!own(catalog,r.id)||seen.has(r.id))fail("Unknown or duplicate catalog ID");
  seen.add(r.id);
  if(!["printify","printful","merchize","manual"].includes(r.supplier)||r.approved!==false||!r.search||!r.requirements)fail("Invalid mapping");
  if(r.blueprintHint!==null&&(!positive(r.blueprintHint)||r.supplier!=="printify"))fail("Invalid blueprint hint");
  if(r.estimateCents!==null&&(!money(r.estimateCents)||!r.estimateBasis))fail("Unlabelled estimate");
  if(r.targetPriceCents!==(catalog[r.id].targetPriceCents??null))fail("Target price drift");
 }
 if(seen.size!==Object.keys(catalog).length)fail("Incomplete mapping");
 return seen.size;
}
function contribution(q){
 const keys=["retailCents","customerShippingCents","productionCents","decorationCents","supplierShippingCents","otherCents","feeBaseCents","feeFixedCents","feeBps"];
 if(q.currency!=="USD"||!keys.every(k=>money(q[k]))||q.feeBps>10000||q.feeBaseCents<q.retailCents+q.customerShippingCents)return null;
 const revenue=q.retailCents+q.customerShippingCents;
 if(!Number.isSafeInteger(revenue)||!Number.isSafeInteger(q.feeBaseCents*q.feeBps)||revenue===0)return null;
 const fee=Math.round(q.feeBaseCents*q.feeBps/10000)+q.feeFixedCents;
 const net=revenue-q.productionCents-q.decorationCents-q.supplierShippingCents-q.otherCents-fee;
 return {feeCents:fee,contributionCents:net,marginPercent:Number((100*net/revenue).toFixed(2))};
}
function matches(list,query){
 const tokens=query.toLowerCase().match(/[a-z0-9]+/g)||[];
 return list.filter(x=>positive(x.id)).map(x=>{const s=[x.title,x.brand,x.model].filter(Boolean).join(" ").toLowerCase();return {id:x.id,title:x.title,score:tokens.filter(t=>s.includes(t)).length};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,5);
}
function shippingFor(profile,variant){
 if(!Array.isArray(profile?.profiles))return [];
 return profile.profiles.filter(p=>p.countries?.includes("US")&&p.variant_ids?.includes(variant)&&p.first_item?.currency==="USD"&&p.additional_items?.currency==="USD"&&money(p.first_item.cost)&&money(p.additional_items.cost)).map(p=>({firstCents:p.first_item.cost,additionalCents:p.additional_items.cost}));
}
function printifyCosts(product,blueprint,provider){
 if(product?.blueprint_id!==blueprint||product?.print_provider_id!==provider||!Array.isArray(product.variants))fail("Configured Printify product does not match selection");
 // The product variant price is retail, NOT the fulfillment cost.
 return product.variants.filter(v=>positive(v.id)).map(v=>({id:v.id,title:v.title,costCents:money(v.cost)?v.cost:null,enabled:v.is_enabled===true,available:v.is_available===true}));
}
function printfulCosts(detail){
 const p=detail?.result?.product;
 if(!p||!Array.isArray(detail.result.variants))fail("Invalid Printful product response");
 return {productId:p.id,title:p.title,currency:p.currency,placements:(p.files||[]).map(f=>({type:f.type,title:f.title,additionalPrice:f.additional_price})),variants:detail.result.variants.map(v=>({id:v.id,size:v.size,color:v.color,price:typeof v.price==="string"?v.price:null,baseCostCents:p.currency==="USD"&&typeof v.price==="string"&&/^\d+(\.\d{1,2})?$/.test(v.price)&&Number.isSafeInteger(Math.round(Number(v.price)*100))?Math.round(Number(v.price)*100):null}))};
}
const hosts={printify:"https://api.printify.com",printful:"https://api.printful.com"};
function allowed(s,p){
 if(s==="printify")return /^\/v1\/catalog\/blueprints(?:\/[1-9]\d*\/print_providers(?:\/[1-9]\d*\/(?:variants|shipping))?)?\.json$/.test(p)||/^\/v1\/shops(?:\/[1-9]\d*\/products\/[a-zA-Z0-9_-]{1,80})?\.json$/.test(p);
 if(s==="printful")return /^\/products(?:\/[1-9]\d*)?$/.test(p);
 return false;
}
function client(s,token,fetcher=globalThis.fetch){
 if(!own(hosts,s)||typeof token!=="string"||!token.trim())fail("Missing read-only token");
 let calls=0;
 return async p=>{
  if(!allowed(s,p))fail("Endpoint blocked");
  if(++calls>100)fail("Request budget exceeded");
  const resp=await fetcher(hosts[s]+p,{method:"GET",headers:{Authorization:"Bearer "+token,Accept:"application/json","User-Agent":"BWS-POD-Research/1.1"},redirect:"error",signal:AbortSignal.timeout(20000)});
  if(!resp.ok)fail(s+" HTTP "+resp.status);
  return resp.json();
 };
}
function offline(){
 const count=validate(manifest,catalogFrom(fs.readFileSync(path.join(root,"js/merch-catalog.js"),"utf8")));
 const counts={};for(const r of manifest.mappings)counts[r.supplier]=(counts[r.supplier]||0)+1;
 return {mode:manifest.mode,total:count,counts,estimates:manifest.mappings.filter(r=>r.estimateCents!==null).length,approved:0,paymentsEnabled:false,productionEnabled:false};
}
module.exports={manifest,validate,catalogFrom,contribution,matches,shippingFor,printifyCosts,printfulCosts,client,allowed,offline,positive};
