"use strict";
const fs=require("node:fs");
const path=require("node:path");
const {manifest,offline,matches,client,shippingFor,printifyCosts,printfulCosts,positive,contribution}=require("./core.cjs");
const dir=path.join(__dirname,".private");
async function main(){
 const args=process.argv.slice(2);
 if(args.length===0||args[0]==="--offline"){console.log(JSON.stringify(offline(),null,2));return;}
 if(args[0]==="--quotes"&&args.length===1){
  if(process.env.GITHUB_ACTIONS==="true")throw Error("Live discovery and private quotes must run outside public CI.");
  const quotes=JSON.parse(fs.readFileSync(path.join(dir,"quotes.json"),"utf8"));
  if(!Array.isArray(quotes))throw Error("Invalid quote list");
  const rows=quotes.map(q=>{const item=manifest.mappings.find(r=>r.id===q.id);if(!item||typeof q.variant!=="string"||!q.variant.trim()||typeof q.quotedAt!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(q.quotedAt)||typeof q.source!=="string"||!q.source.trim())throw Error("Invalid quote metadata");return {id:q.id,variant:q.variant,quotedAt:q.quotedAt,source:q.source,contribution:contribution(q),status:"REVIEW REQUIRED",approved:false};});
  fs.writeFileSync(path.join(dir,"margin-review.json"),JSON.stringify({mode:"research only",rows,unquoted:manifest.mappings.filter(r=>!rows.some(q=>q.id===r.id)).map(r=>r.id)},null,2)+"\n",{mode:0o600,flag:"wx"});console.log("Private margin review written. No checkout changes.");return;
 }
 if(args[0]!=="--discover"||!["printify","printful"].includes(args[1])||args.length!==2)throw Error("Use --offline, --quotes or --discover printify|printful");
 const s=args[1],token=process.env[s==="printify"?"PRINTIFY_API_TOKEN":"PRINTFUL_API_TOKEN"];
 if(!token)throw Error("Read-only token not set. No request made.");
 if(process.env.GITHUB_ACTIONS==="true")throw Error("Live discovery must run outside public CI.");
 const get=client(s,token);
 const catalog=await get(s==="printify"?"/v1/catalog/blueprints.json":"/products");
 const list=s==="printify"?catalog:catalog.result;
 if(!Array.isArray(list))throw Error("Unexpected catalog response");
 const rows=manifest.mappings.filter(r=>r.supplier===s);
 const report={generatedAt:new Date().toISOString(),supplier:s,mode:"read-only research",approved:false,rows:[]};
 const selections=fs.existsSync(path.join(dir,"selections.json"))?JSON.parse(fs.readFileSync(path.join(dir,"selections.json"),"utf8")):{};
 for(const r of rows){
  const row={id:r.id,requirements:r.requirements,hint:r.blueprintHint,candidates:matches(list,r.search),selection:null};
  if(r.blueprintHint){const hint=list.find(x=>x.id===r.blueprintHint);row.hintMatch=hint?{id:hint.id,title:hint.title}:null;}
  const sel=Object.prototype.hasOwnProperty.call(selections,r.id)?selections[r.id]:null;
  if(sel){
   if(!positive(sel.catalogId)||!list.some(x=>x.id===sel.catalogId))throw Error("Selection missing from catalog: "+r.id);
   if(s==="printify"){
    const prefix="/v1/catalog/blueprints/"+sel.catalogId+"/print_providers";
    const providers=await get(prefix+".json");
    if(!Array.isArray(providers))throw Error("Unexpected providers");
    row.selection={catalogId:sel.catalogId,providers:providers.map(p=>({id:p.id,title:p.title,location:p.location,production_time:p.production_time}))};
    if(sel.providerId!==undefined){
     if(!positive(sel.providerId)||!providers.some(p=>p.id===sel.providerId))throw Error("Provider selection invalid: "+r.id);
     const base=prefix+"/"+sel.providerId;
     const data=await get(base+"/variants.json"),ship=await get(base+"/shipping.json");
     if(!Array.isArray(data.variants))throw Error("Unexpected variants");
     row.selection.providerId=sel.providerId;
     row.selection.variants=data.variants.map(v=>({id:v.id,title:v.title,options:v.options,placements:(v.placeholders||[]).map(p=>({position:p.position,method:p.decoration_method,width:p.width,height:p.height})),usShipping:shippingFor(ship,v.id)}));
     if(sel.shopId!==undefined||sel.productId!==undefined){
      if(!positive(sel.shopId)||typeof sel.productId!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(sel.productId))throw Error("Invalid configured product selection");
      const product=await get("/v1/shops/"+sel.shopId+"/products/"+sel.productId+".json");
      row.selection.configuredCosts=printifyCosts(product,sel.catalogId,sel.providerId);
     }
    }
   }else row.selection=printfulCosts(await get("/products/"+sel.catalogId));
  }
  report.rows.push(row);
 }
 fs.mkdirSync(dir,{recursive:true,mode:0o700});
 const out=path.join(dir,s+"-research.json");fs.writeFileSync(out,JSON.stringify(report,null,2)+"\n",{mode:0o600,flag:"wx"});
 console.log("Read-only report written locally: "+out+" (remove or archive existing report before rerun). No orders placed.");
}
main().catch(e=>{console.error("POD research stopped: "+(e instanceof Error&&/^(Missing|Read-only|Live discovery|Unexpected|Selection|Provider|Invalid|Configured|Endpoint|Request budget|printify HTTP|printful HTTP|Use )/.test(e.message)?e.message:"Request or local file operation failed"));process.exitCode=1;});
