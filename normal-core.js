(function(root){'use strict';
const keys=['normal','shiny','iv100','lucky','xxl','xxs','shadow','purified'],labels={normal:'通常色',shiny:'色違い',lucky:'キラ',iv100:'★100',xxl:'XXL',xxs:'XXS',shadow:'シャドウ',purified:'ライト'};
const isPlanned=(e,now=Date.now())=>!!e.releaseAt&&Date.parse(e.releaseAt)>now;
const isShinyPlanned=(e,now=Date.now())=>e.shiny===true&&!!e.shinyReleaseAt&&Date.parse(e.shinyReleaseAt)>now;
const key=(e,t)=>e.id+'|||'+t,available=(e,t,now=Date.now())=>!isPlanned(e,now)&&!(t==='shiny'&&isShinyPlanned(e,now))&&(['shiny','shadow','purified'].includes(t)?e[t]===true:keys.includes(t));
function attachAvailability(entries,data){if(!data||!Array.isArray(data.shadow)||!Array.isArray(data.purified))throw Error('シャドウ・ライトの実装状況を取得できません');const shadow=new Set(data.shadow),purified=new Set(data.purified);return entries.map(e=>({...e,shadow:shadow.has(e.id),purified:purified.has(e.id)}));}
const isOwned=(e,checks)=>keys.some(t=>available(e,t)&&checks[key(e,t)]===true);
function matchesFilters(e,checks,{categories=[],generation='',type='',ownership=''}={}){if(categories.length&&!categories.includes(e.category))return false;if(generation&&String(e.gen)!==String(generation))return false;if(type&&!available(e,type))return false;if(!ownership)return true;const owned=type?checks[key(e,type)]===true:isOwned(e,checks);return (ownership==='owned')===owned;}
function restore(data){const checks={};if(data&&data.collection==='normal'&&data.checks&&typeof data.checks==='object'&&!Array.isArray(data.checks))for(const [k,v] of Object.entries(data.checks))if(/^normal:p\d+(?::dynamax)?\|\|\|(normal|shiny|lucky|iv100|xxl|xxs|shadow|purified)$/.test(k)&&typeof v==='boolean')checks[k]=v;return {version:1,collection:'normal',checks};}
function csv(entries,checks){const quote=v=>'"'+String(v).replaceAll('"','""')+'"';return '\ufeff'+[['id','name','background',...keys.map(t=>t+'_owned')],...entries.map(e=>[e.id,e.name,'通常',...keys.map(t=>available(e,t)&&checks[key(e,t)]===true)])].map(r=>r.map(quote).join(',')).join('\r\n');}
function statusProgress(entries,checks){return keys.map(type=>{const eligible=entries.filter(e=>available(e,type)),owned=eligible.filter(e=>checks[key(e,type)]===true).length;return {type,owned,total:eligible.length,percent:eligible.length?owned/eligible.length*100:0};});}
const api={isPlanned,isShinyPlanned,matchesFilters,attachAvailability,statusProgress,keys,labels,key,available,isOwned,restore,csv};if(typeof module==='object'&&module.exports)module.exports=api;else root.NormalCore=api;
})(typeof window==='object'?window:globalThis);
