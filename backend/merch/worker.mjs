// Generated preview allowlist from GitHub catalog blob acf7c076ed0bb63c56c65d0818ba3da921cb08fe.
// No supplier-confirmed purchase variants. No outbound calls or persistent state.
const PREVIEW = {"tactical-shirt":["XS","S","M","L","XL","2XL","3XL"],"tactical-basic":["XS","S","M","L","XL","2XL","3XL"],"polo-shirt":["XS","S","M","L","XL","2XL","3XL"],"polo-basic":["XS","S","M","L","XL","2XL","3XL"],"budget-shirt":["XS","S","M","L","XL","2XL","3XL","4XL","5XL"],"budget-basic":["XS","S","M","L","XL","2XL","3XL","4XL","5XL"],"standard-hat":["One size (adjustable)"]};
function validateCart(data,allowlist){
 const fail=(error)=>({ok:false,error});
 if(!data||typeof data!=="object"||Array.isArray(data)||Object.keys(data).length!==1||!Object.hasOwn(data,"items")||!Array.isArray(data.items)||data.items.length>5)return fail("INVALID_CART");
 const merged=new Map();let total=0;
 for(const item of data.items){
  if(!item||typeof item!=="object"||Array.isArray(item)||Object.keys(item).length!==3||!["id","size","qty"].every(k=>Object.hasOwn(item,k)))return fail("INVALID_ITEM");
  const {id,size,qty}=item;
  if(typeof id!=="string"||id.length>80||!Object.hasOwn(allowlist,id)||typeof size!=="string"||!allowlist[id].includes(size))return fail("INVALID_VARIANT");
  if(!Number.isSafeInteger(qty)||qty<1||qty>5)return fail("INVALID_QUANTITY");
  total+=qty;if(total>5)return fail("ORDER_LIMIT");
  const key=JSON.stringify([id,size]);const prior=merged.get(key);if(prior)prior.qty+=qty;else merged.set(key,{id,size,qty});
 }
 return {ok:true,items:[...merged.values()],totalUnits:total,mode:"SIMULATION",checkoutEnabled:false};
}
async function boundedJson(request){
 const length=request.headers.get("content-length");if(length!==null&&(!/^[0-9]+$/.test(length)||Number(length)>4096))throw 413;
 if(!request.body)throw 400;
 const reader=request.body.getReader();let size=0;const decoder=new TextDecoder("utf-8",{fatal:true});let text="";
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();throw 413;}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();return JSON.parse(text);}catch(e){if(e===413)throw e;throw 400;}finally{reader.releaseLock();}
}
async function handle(request,env,allowlist){
 const headers={"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","x-frame-options":"DENY","referrer-policy":"no-referrer","content-security-policy":"default-src 'none'; frame-ancestors 'none'","x-robots-tag":"noindex, nofollow"};
 const reply=(status,body,extra={})=>new Response(JSON.stringify(body),{status,headers:{...headers,...extra}});
 if(typeof env.STAGING_TOKEN!=="string"||env.STAGING_TOKEN.length<32)return reply(503,{error:"STAGING_DISABLED"});
 const auth=request.headers.get("authorization")||"";
 const expected="Bearer "+env.STAGING_TOKEN;
 // Hash both values before constant-time comparison using Workers Web Crypto.
 if(auth.length>512)return reply(401,{error:"UNAUTHORIZED"});
 const encode=new TextEncoder();
 const [a,b]=await Promise.all([crypto.subtle.digest("SHA-256",encode.encode(auth)),crypto.subtle.digest("SHA-256",encode.encode(expected))]);
 if(!crypto.subtle.timingSafeEqual(a,b))return reply(401,{error:"UNAUTHORIZED"});
 const url=new URL(request.url);
 if(url.search)return reply(400,{error:"QUERY_NOT_ALLOWED"});
 if(url.pathname==="/health"){if(request.method!=="GET")return reply(405,{error:"METHOD_NOT_ALLOWED"},{allow:"GET"});return reply(200,{status:"ok",mode:"SIMULATION",checkoutEnabled:false});}
 if(url.pathname!=="/v1/cart/validate")return reply(404,{error:"NOT_FOUND"});
 if(request.method!=="POST")return reply(405,{error:"METHOD_NOT_ALLOWED"},{allow:"POST"});
 if(!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(request.headers.get("content-type")||""))return reply(415,{error:"UNSUPPORTED_MEDIA_TYPE"});
 if(request.headers.has("content-encoding")&&request.headers.get("content-encoding").toLowerCase()!=="identity")return reply(415,{error:"UNSUPPORTED_ENCODING"});
 let data;try{data=await boundedJson(request);}catch(e){return reply(e===413?413:400,{error:e===413?"BODY_TOO_LARGE":"INVALID_JSON"});}
 const result=validateCart(data,allowlist);return reply(result.ok?200:422,result);
}
export {validateCart,boundedJson,handle,PREVIEW};
export default {fetch(request,env){return handle(request,env,PREVIEW);}};
