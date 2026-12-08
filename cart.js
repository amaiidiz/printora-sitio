/* Printora · carrito compartido (catálogo y Navidad) */
(()=>{
const KEY="printora_cart_v1", LKEY="printora_loc_v1";
const ESTADOS=["Aguascalientes","Baja California","Baja California Sur","Campeche","Chiapas","Chihuahua","Ciudad de México","Coahuila","Colima","Durango","Estado de México","Guanajuato","Guerrero","Hidalgo","Jalisco","Michoacán","Morelos","Nayarit","Nuevo León","Oaxaca","Puebla","Querétaro","Quintana Roo","San Luis Potosí","Sinaloa","Sonora","Tabasco","Tamaulipas","Tlaxcala","Veracruz","Yucatán","Zacatecas"];
const getLoc=()=>{try{const o=JSON.parse(localStorage.getItem(LKEY)||"{}");if(!o||typeof o!=="object"||Array.isArray(o))return {};const r={};if(ESTADOS.includes(o.estado))r.estado=o.estado;if(typeof o.ciudad==="string"&&o.ciudad.length<=60)r.ciudad=o.ciudad;return r;}catch(_){return {};}};
const setLoc=o=>{try{localStorage.setItem(LKEY,JSON.stringify(o));}catch(_){}};
let mem=[];
const okItem=x=>!!x&&typeof x==="object"&&!Array.isArray(x)&&typeof x.name==="string"&&["clicker","general","promo","own"].includes(x.kind)&&(x.lines==null||Array.isArray(x.lines))&&(x.total==null||typeof x.total==="number");
const load=()=>{try{const s=localStorage.getItem(KEY);const a=s?JSON.parse(s):mem;return Array.isArray(a)?a.filter(okItem):[];}catch(_){return mem;}};
const save=a=>{mem=a;try{localStorage.setItem(KEY,JSON.stringify(a));}catch(_){}render();};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>{n=Math.round(n*100)/100;return "$"+n.toLocaleString("es-MX",Number.isInteger(n)?{maximumFractionDigits:0}:{minimumFractionDigits:2,maximumFractionDigits:2});};

/* Reglas de precio */
const CLK_TIERS=[[100,20],[50,10]];          // más de 100 bloques 20%, más de 50 10%
const GEN_TIERS=[[100,15],[50,10],[30,5]];   // piezas: más de 100 15%, más de 50 10%, más de 30 5%
const tierOf=(n,T)=>{for(const [lim,p] of T) if(n>lim) return p; return 0;};
const nextTier=(n,T)=>{const up=[...T].reverse().find(([lim])=>n<=lim);return up?{falta:up[0]+1-n,pct:up[1]}:null;};

function calc(items){
  const clk=items.filter(i=>i.kind==="clicker");
  const blocks=clk.reduce((a,i)=>a+(+i.blocks||0),0);
  const unit=blocks>=4?25:30;
  const clkSub=blocks*unit;
  const clkPct=tierOf(blocks,CLK_TIERS);
  const gen=items.filter(i=>i.kind==="general"&&i.total!=null);
  const pieces=gen.reduce((a,i)=>a+(+i.qty||0),0);
  const genSub=gen.reduce((a,i)=>a+i.total,0);
  const genPct=tierOf(pieces,GEN_TIERS);
  const other=items.filter(i=>(i.kind==="promo"||i.kind==="own")&&i.total!=null).reduce((a,i)=>a+i.total,0);
  const cotizar=items.some(i=>i.kind!=="clicker"&&i.total==null);
  const clkDesc=Math.round(clkSub*clkPct)/100, genDesc=Math.round(genSub*genPct)/100;
  return {blocks,unit,clkSub,clkPct,clkDesc,pieces,genSub,genPct,genDesc,other,cotizar,
    total:clkSub-clkDesc+genSub-genDesc+other,
    hintClk:blocks?nextTier(blocks,CLK_TIERS):null, hintGen:pieces?nextTier(pieces,GEN_TIERS):null};
}
const itemTotal=(i,c)=>i.kind==="clicker"?(+i.blocks||0)*c.unit:i.total;

/* UI */
const css=`
#pc-fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:45;display:none;align-items:center;gap:8px;border:0;cursor:pointer;
 background:var(--rojo,var(--lila-d,#6b3fa0));color:#fff;font:800 15px var(--body,system-ui);padding:13px 18px;border-radius:999px;box-shadow:0 10px 24px -8px rgba(0,0,0,.45)}
#pc-fab b{background:#fff;color:var(--rojo,var(--lila-d,#6b3fa0));border-radius:999px;min-width:24px;height:24px;display:inline-grid;place-items:center;font-size:13px;padding:0 6px}
@media(min-width:900px){#pc-fab{bottom:24px;right:24px}}
body.pc-has .fab{display:none!important}
body:has(#ficha:not([hidden])) #pc-fab,body:has(#sheet:not([hidden])) #pc-fab,body:has(dialog[open]) #pc-fab,body:has(#pc-ov:not([hidden])) #pc-fab{display:none!important}
.pc-q{display:inline-flex;align-items:center;gap:6px;margin-top:8px}.pc-q button{width:34px;height:34px;border-radius:10px;border:2px solid var(--line,#e5e0d8);background:var(--bg,#f6f3ee);font-weight:800;font-size:17px;cursor:pointer;color:inherit}.pc-q b{min-width:26px;text-align:center}
.pc-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.pc-loc{background:var(--bg,#f6f3ee);border-radius:16px;padding:12px 14px;margin-top:12px;display:grid;gap:8px}
.pc-loc label{display:grid;gap:4px;font-weight:800;font-size:14px}
.pc-loc select,.pc-loc input{font:600 16px var(--body,system-ui);padding:11px 12px;border-radius:12px;border:2px solid var(--line,#ddd);background:#fff;color:inherit;width:100%;box-sizing:border-box}
.pc-loc .pc-err{border-color:#d64545;box-shadow:0 0 0 3px rgba(214,69,69,.18)}
.pc-loc small{color:var(--muted,#666);font-weight:600}
.pc-lock{margin-top:12px;border:2px dashed var(--line,#ddd);border-radius:14px;padding:14px;text-align:center;font-weight:800;font-size:14px;color:var(--muted,#666)}
.pc-lock[hidden],#pc-gate[hidden]{display:none}
#pc-ov{position:fixed;inset:0;background:rgba(15,15,20,.55);z-index:60;display:grid;place-items:end center;padding:0}
#pc-ov[hidden]{display:none}
#pc-box{background:var(--surface,#fff);color:var(--ink,#222);width:100%;max-width:560px;max-height:90vh;overflow:auto;border-radius:24px 24px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 40px rgba(0,0,0,.3);font-family:var(--body,system-ui)}
@media(min-width:620px){#pc-ov{place-items:center;padding:16px}#pc-box{border-radius:24px}}
#pc-box h3{margin:0 0 4px;font:700 22px var(--display,inherit)}
#pc-box .pc-x{float:right;border:0;background:none;font-size:22px;cursor:pointer;color:inherit;padding:4px 8px}
.pc-it{border:2px solid var(--line,#eee);border-radius:16px;padding:12px 14px;margin:10px 0;position:relative}
.pc-it h4{margin:0 30px 4px 0;font-size:15.5px}
.pc-it .pc-l{font-size:13px;color:var(--muted,#666);white-space:pre-line;line-height:1.45}
.pc-it .pc-p{font-weight:800;margin-top:6px}
.pc-it .pc-rm{position:absolute;top:8px;right:8px;border:0;background:var(--bg,#f6f3ee);border-radius:10px;width:30px;height:30px;cursor:pointer;color:inherit;font-size:15px}
.pc-sum{background:var(--bg,#f6f3ee);border-radius:16px;padding:12px 14px;margin-top:12px;font-size:14px}
.pc-sum div{display:flex;justify-content:space-between;gap:10px;padding:2px 0}
.pc-sum .pc-tot{font-size:19px;font-weight:800;border-top:2px dashed var(--line,#ddd);margin-top:6px;padding-top:8px}
.pc-sum .pc-d{color:var(--pino,#1f7a4d);font-weight:700}
.pc-hint{background:#fff6d9;color:#5b4500;border-radius:12px;padding:9px 12px;margin-top:10px;font-size:13.5px;font-weight:700}
.pc-btns{display:grid;gap:8px;margin-top:14px}
.pc-btn{border:0;border-radius:14px;padding:14px;font:800 15.5px var(--body,system-ui);cursor:pointer;text-align:center;text-decoration:none;display:block}
.pc-pri{background:var(--rojo,var(--lila-d,#6b3fa0));color:#fff}
.pc-sec{background:var(--bg,#f2efe9);color:var(--ink,#222)}
.pc-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.pc-ig{background:linear-gradient(45deg,#f58529,#dd2a7b 50%,#8134af);color:#fff}.pc-fb{background:#0866ff;color:#fff}.pc-wa{background:#128c4a;color:#fff}
#pc-msg{width:100%;min-height:170px;border:2px solid var(--line,#ddd);border-radius:14px;padding:12px;font:600 16px var(--body,system-ui);background:var(--bg,#faf8f4);color:inherit;box-sizing:border-box;margin-top:8px}
.pc-ok{color:var(--pino,#1f7a4d);font-weight:800;margin-top:8px}
.pc-empty{color:var(--muted,#666);padding:18px 0;text-align:center}
.pc-toast{position:fixed;left:50%;top:calc(16px + env(safe-area-inset-top,0px));transform:translateX(-50%);background:#222;color:#fff;padding:11px 16px;border-radius:14px;z-index:70;font:700 14px var(--body,system-ui);display:flex;gap:10px;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:calc(100% - 32px)}
.pc-toast button{border:0;background:#fff;color:#222;border-radius:10px;padding:6px 10px;font-weight:800;cursor:pointer}
.pc-addbtn{margin-top:8px;width:100%}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const fab=document.createElement("button");fab.id="pc-fab";fab.type="button";fab.innerHTML=`🛒 Mi carrito <b>0</b>`;document.body.appendChild(fab);
const ov=document.createElement("div");ov.id="pc-ov";ov.hidden=true;ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Mi carrito");
ov.innerHTML=`<div id="pc-box"></div>`;document.body.appendChild(ov);
const box=ov.querySelector("#pc-box");
let view="list";

function render(){try{render0();}catch(e){try{mem=[];localStorage.removeItem(KEY);}catch(_){}try{render0();}catch(_){}}}
function render0(){
  const items=load();
  fab.style.display=items.length?"flex":"none";
  document.body.classList.toggle("pc-has",items.length>0);
  fab.querySelector("b").textContent=items.length;
  if(!ov.hidden) (view==="send"?renderSend:renderList)();
}
function renderList(){
  const items=load(), c=calc(items);
  if(!items.length){box.innerHTML=`<button class="pc-x" data-pc="close" aria-label="Cerrar">✕</button><h3>🛒 Mi carrito</h3><div class="pc-empty">Tu carrito está vacío.<br>Agrega productos con el botón “🛒 Agregar al carrito”.</div><div class="pc-btns"><button class="pc-btn pc-sec" data-pc="close">Seguir viendo</button></div>`;return;}
  const rows=items.map((i,k)=>{const t=itemTotal(i,c);return `<div class="pc-it"><button class="pc-rm" data-pc="rm" data-k="${k}" aria-label="Quitar ${esc(i.name)}">✕</button><h4>${k+1}. ${esc(i.name)}</h4>${i.lines&&i.lines.length?`<div class="pc-l">${esc(i.lines.join("\n"))}</div>`:""}<div class="pc-row"><div class="pc-p">${t==null?"A cotizar":money(t)+" MXN"}${i.kind==="clicker"?` <small style="font-weight:600;color:var(--muted,#666)">(${i.blocks} bloque${i.blocks==1?"":"s"})</small>`:""}</div>${i.per||(i.unit!=null&&i.total!=null)?`<div class="pc-q"><button type="button" data-pc="dec" data-k="${k}" aria-label="Quitar uno">−</button><b>${i.per?i.n:i.qty}</b><button type="button" data-pc="inc" data-k="${k}" aria-label="Agregar uno">+</button></div>`:""}</div></div>`;}).join("");
  let sum="";
  if(c.blocks) sum+=`<div><span>Llaveros clicker · ${c.blocks} bloques × $${c.unit}</span><span>${money(c.clkSub)}</span></div>`;
  if(c.clkPct) sum+=`<div class="pc-d"><span>Mayoreo clicker ${c.clkPct}%</span><span>−${money(c.clkDesc)}</span></div>`;
  if(c.genSub) sum+=`<div><span>Otras piezas (${c.pieces})</span><span>${money(c.genSub)}</span></div>`;
  if(c.genPct) sum+=`<div class="pc-d"><span>Mayoreo ${c.genPct}% en piezas</span><span>−${money(c.genDesc)}</span></div>`;
  if(c.other) sum+=`<div><span>Combos, sets y promos</span><span>${money(c.other)}</span></div>`;
  sum+=`<div class="pc-tot"><span>Total estimado</span><span>${money(c.total)} MXN</span></div>`;
  if(c.cotizar) sum+=`<div style="color:var(--muted,#666);font-size:12.5px">+ productos a cotizar</div>`;
  sum+=`<div style="color:var(--muted,#666);font-size:12.5px">El envío por paquetería se cotiza aparte.</div>`;
  let hint="";
  if(c.hintClk&&c.hintClk.falta<=6) hint+=`<div class="pc-hint">💡 ¡Te ${c.hintClk.falta===1?"falta 1 bloque":`faltan ${c.hintClk.falta} bloques`} para el ${c.hintClk.pct}% de descuento en tus clickers!</div>`;
  if(c.hintGen&&c.hintGen.falta<=6) hint+=`<div class="pc-hint">💡 ¡Te ${c.hintGen.falta===1?"falta 1 pieza":`faltan ${c.hintGen.falta} piezas`} para el ${c.hintGen.pct}% de descuento de mayoreo!</div>`;
  box.innerHTML=`<button class="pc-x" data-pc="close" aria-label="Cerrar">✕</button><h3>🛒 Mi carrito</h3><div style="font-size:13.5px;color:var(--muted,#666)">${items.length} producto${items.length===1?"":"s"}</div>${rows}<div class="pc-sum">${sum}</div>${hint}
  <div class="pc-btns"><button class="pc-btn pc-pri" data-pc="send">📩 Enviar mi pedido</button><button class="pc-btn pc-sec" data-pc="close">Seguir viendo</button><button class="pc-btn pc-sec" data-pc="clear" style="font-size:13.5px;padding:10px">Vaciar carrito</button></div>`;
}
function buildMsg(){
  const items=load(), c=calc(items);
  const parts=items.map((i,k)=>{const t=itemTotal(i,c);return `${k+1}) 🛍️ ${i.name}${i.lines&&i.lines.length?"\n"+i.lines.join("\n"):""}${i.notas?`\n• Notas: ${i.notas}`:""}\n💰 ${t==null?"A cotizar":money(t)+" MXN"}`;});
  const d=[];
  if(c.clkPct) d.push(`🎉 Mayoreo clicker ${c.clkPct}% (${c.blocks} bloques): −${money(c.clkDesc)}`);
  if(c.genPct) d.push(`🎉 Mayoreo ${c.genPct}% en piezas (${c.pieces} piezas): −${money(c.genDesc)}`);
  const loc=curLoc();
  const where=loc.estado?`\n📍 ${loc.ciudad?loc.ciudad+", ":""}${loc.estado}`:"";
  return `¡Hola Printora! 😊 Quiero hacer este pedido desde su catálogo:\n\n${parts.join("\n\n")}\n\n${d.length?d.join("\n")+"\n":""}💰 Total estimado: ${money(c.total)} MXN${c.cotizar?" + productos a cotizar":""}${loc.estado&&loc.estado!=="Colima"?" + envío por paquetería":""}${where}\n\n¿Me ayudan con mi pedido? 💜`;
}
function renderSend(){
  box.innerHTML=`<button class="pc-x" data-pc="close" aria-label="Cerrar">✕</button><h3>📩 Envía tu pedido</h3><div style="font-size:14px">Copia tu mensaje y mándanoslo por Instagram, Facebook o WhatsApp.</div>
  ${locHtml()}
  <div class="pc-lock" id="pc-lock"${curLoc().estado?" hidden":""}>🔒 Elige tu estado para ver y copiar tu mensaje de pedido.</div>
  <div id="pc-gate"${curLoc().estado?"":" hidden"}>
  <textarea id="pc-msg" aria-label="Tu mensaje">${esc(buildMsg())}</textarea>
  <div class="pc-btns"><button class="pc-btn pc-pri" data-pc="copy">📋 Copiar mi mensaje</button><div class="pc-ok" id="pc-ok" hidden>✅ ¡Copiado! Ahora abre el chat, pégalo y envíalo 💜</div>
  <div class="pc-two"><a class="pc-btn pc-ig" data-pc="go" href="https://ig.me/m/printora.mx" target="_blank" rel="noopener noreferrer">📸 Instagram</a><a class="pc-btn pc-fb" data-pc="go" href="https://m.me/printora.mx" target="_blank" rel="noopener noreferrer">💬 Facebook</a><a class="pc-btn pc-wa" data-pc="go" href="https://wa.me/523121144641" target="_blank" rel="noopener noreferrer" style="grid-column:1/-1">🟢 WhatsApp</a></div></div></div>
  <div class="pc-btns"><button class="pc-btn pc-sec" data-pc="back">← Volver al carrito</button><button class="pc-btn pc-sec" data-pc="done" style="font-size:13.5px;padding:10px">Ya lo envié · vaciar carrito</button></div>`;
}
function curLoc(){const items=load();const s=getLoc();if(s.estado)return s;const it=[...items].reverse().find(i=>i.estado);return it?{estado:it.estado,ciudad:it.ciudad||""}:{};}
function locHtml(){const l=curLoc();return `<div class="pc-loc"><label>📍 ¿De qué estado eres?<select id="pc-est"><option value="">Elige tu estado…</option>${ESTADOS.map(e=>`<option${e===l.estado?" selected":""}>${e}</option>`).join("")}</select></label><label>Ciudad o municipio <small>(opcional)</small><input id="pc-cd" type="text" maxlength="60" autocomplete="address-level2" placeholder="Ej. Villa de Álvarez" value="${esc(l.ciudad||"")}"></label><small id="pc-lnote">${l.estado?(l.estado==="Colima"?"🤝 En Colima: 50% de anticipo y te lo entregamos en punto de encuentro o con repartidor.":"📦 Envío por paquetería (aprox. $80 a $140, se paga aparte). Pago del 100% para comenzar."):"Lo necesitamos para saber cómo entregarte tu pedido."}</small></div>`;}
function locOk(){if(curLoc().estado)return true;const s=box.querySelector("#pc-est");if(s){s.classList.add("pc-err");s.focus();s.scrollIntoView({block:"center",behavior:"smooth"});}toast("📍 Elige tu estado para continuar");return false;}
box.addEventListener("change",e=>{if(e.target.id==="pc-est"||e.target.id==="pc-cd"){const o={estado:box.querySelector("#pc-est").value,ciudad:box.querySelector("#pc-cd").value.trim()};setLoc(o);const m=box.querySelector("#pc-msg");if(m)m.value=buildMsg();box.querySelector("#pc-est").classList.toggle("pc-err",!o.estado);{const g=box.querySelector("#pc-gate"),lk=box.querySelector("#pc-lock");if(g)g.hidden=!o.estado;if(lk)lk.hidden=!!o.estado;}const n=box.querySelector("#pc-lnote");if(n)n.textContent=o.estado?(o.estado==="Colima"?"🤝 En Colima: 50% de anticipo y te lo entregamos en punto de encuentro o con repartidor.":"📦 Envío por paquetería (aprox. $80 a $140, se paga aparte). Pago del 100% para comenzar."):"Lo necesitamos para saber cómo entregarte tu pedido.";}});
box.addEventListener("input",e=>{if(e.target.id==="pc-cd"){const o={estado:box.querySelector("#pc-est").value,ciudad:e.target.value.trim()};setLoc(o);const m=box.querySelector("#pc-msg");if(m)m.value=buildMsg();}});
function copy(){const ta=box.querySelector("#pc-msg");let ok=false;try{ta.focus();ta.select();ok=document.execCommand("copy");}catch(_){}
  try{if(navigator.clipboard){navigator.clipboard.writeText(ta.value).catch(()=>{});ok=true;}}catch(_){}
  const o=box.querySelector("#pc-ok");if(o)o.hidden=!ok;return ok;}
let pushed=false;
function open(v){document.querySelectorAll(".pc-toast").forEach(x=>x.remove());view=v||"list";if(ov.hidden){try{if(history.state&&history.state.ficha)history.replaceState({pcOpen:1},"");else history.pushState({pcOpen:1},"");pushed=true;}catch(_){}}ov.hidden=false;document.body.style.overflow="hidden";render();const x=box.querySelector(".pc-x");if(x)x.focus();}
function close(fromPop){if(ov.hidden)return;ov.hidden=true;document.body.style.overflow="";if(pushed&&!fromPop){pushed=false;try{history.back();}catch(_){}}else pushed=false;}
addEventListener("popstate",()=>{if(!ov.hidden)close(true);});
fab.addEventListener("click",()=>open("list"));
ov.addEventListener("click",e=>{
  {const b0=e.target.closest("[data-pc]");if(b0&&(b0.dataset.pc==="copy"||b0.dataset.pc==="go")&&!locOk()){e.preventDefault();return;}}
  if(e.target===ov){close();return;}
  const b=e.target.closest("[data-pc]");if(!b)return;const a=b.dataset.pc;
  if(a==="close")close();
  else if(a==="rm"){const it=load();it.splice(+b.dataset.k,1);save(it);}
  else if(a==="inc"||a==="dec"){const it=load(),x=it[+b.dataset.k];if(!x)return;const cur=x.per?(+x.n||1):(+x.qty||1);const q=Math.max(1,Math.min(999,cur+(a==="inc"?1:-1)));if(q===cur){if(a==="dec")toast("Para quitarlo usa la ✕");return;}
    if(x.per)setN(x,q);else{x.qty=q;x.total=x.unit*q;x.name=baseName(x.name)+" × "+q;}save(it);}
  else if(a==="clear"){if(confirmClear())save([]);}
  else if(a==="send"){view="send";render();}
  else if(a==="back"){view="list";render();}
  else if(a==="copy")copy();
  else if(a==="go")copy();
  else if(a==="done"){save([]);close();toast("¡Gracias por tu pedido! 💜");}
});
let clearArmed=0;
function confirmClear(){const now=Date.now();if(now-clearArmed<3000)return true;clearArmed=now;toast("Toca otra vez “Vaciar carrito” para confirmar");return false;}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!ov.hidden)close();});
addEventListener("storage",e=>{if(e.key===KEY)render();});
function toast(t,withBtn){document.querySelectorAll(".pc-toast").forEach(x=>x.remove());const d=document.createElement("div");d.className="pc-toast";d.innerHTML=`<span>${esc(t)}</span>${withBtn?`<button type="button">Ver carrito</button>`:""}`;
  document.body.appendChild(d);if(withBtn)d.querySelector("button").onclick=()=>{d.remove();open("list");};setTimeout(()=>d.remove(),3200);}

const setN=(x,n)=>{x.n=n;x.qty=(+x.per.qty||0)*n;if(x.per.blocks!=null)x.blocks=(+x.per.blocks||0)*n;x.total=x.per.total==null?null:x.per.total*n;x.name=baseName(x.name)+" × "+n;};
const baseName=n=>String(n||"").replace(/ × \d+$/,"");
const keyOf=i=>JSON.stringify([baseName(i.name),i.lines||[],i.notas||"",i.kind||"",i.estado||"",i.ciudad||""]);
window.PCart={
  add(item,opt){const it=load();if(opt&&opt.ifNew){const k0=keyOf(item),e0=it.find(x=>keyOf(x)===k0);if(e0){if(e0.per&&item.per)setN(e0,+item.n||1);else if(e0.unit!=null&&item.unit!=null){e0.qty=item.qty;e0.total=item.total;e0.name=item.name;}save(it);return;}}const k=keyOf(item);const ex=it.find(x=>keyOf(x)===k);
    if(ex&&ex.per&&item.per){setN(ex,(+ex.n||1)+(+item.n||1));save(it);if(!(opt&&opt.quiet))toast("✅ Ya lo tenías: sumamos la cantidad",true);return;}
    if(ex&&ex.unit==null){if(!(opt&&opt.quiet))toast("🛒 Este ya está en tu carrito",true);return;}
    if(ex){ex.qty=(+ex.qty||0)+(+item.qty||0);if(item.blocks)ex.blocks=(+ex.blocks||0)+(+item.blocks||0);ex.total=ex.total==null||item.total==null?null:ex.total+item.total;if(/ × \d+$/.test(ex.name))ex.name=baseName(ex.name)+" × "+ex.qty;save(it);if(!(opt&&opt.quiet))toast("✅ Ya lo tenías: sumamos la cantidad",true);}
    else{it.push(Object.assign({id:Date.now()+Math.random()},item));save(it);if(!(opt&&opt.quiet))toast("✅ Agregado al carrito",true);}},
  open, count:()=>load().length
};
render();
})();
