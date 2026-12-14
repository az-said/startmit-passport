"use strict";
/* Everything lives in this phone's browser. The page has no server and cannot send data anywhere. */
const GOAL = 90, KEY = "startmit27-passport";
const STOPS = [[10,"Liftoff"],[25,"Fuse"],[50,"Delta v"],[90,"Orbit"]];
const SECTORS = [["AI","#ff6b6f"],["Healthcare","#35c9c0"],["Software","#a497ff"],["Education","#ffc53d"],["Science and engineering","#58abff"],["Sustainability","#a9bf4b"],["Biotech","#ff8fcb"],["Finance","#ffffff"],["Something else","#d8d3c9"]];
const LOOKING = ["Just exploring","Looking for a team","Have an idea, want teammates"];
const RINGS = [[66,10],[100,20],[132,27],[163,33]];
const $ = id => document.getElementById(id);
const app = $("app"), nav = $("nav"), sheet = $("sheet");
const demo = location.hash === "#demo";
const BASE = location.href.split("#")[0];
let db, view = "home", pending = null, fresh = null, find = "", filter = "all", lastFocus = null;

/* ---------- data ---------- */
const clean = (s,n) => Array.from(String(s ?? "").replace(/[\s\u0000-\u001f‪-‮⁦-⁩]+/g," ").trim()).slice(0,n).join("");
const num = (v,max) => Number.isInteger(v) && v>=0 && v<max ? v : null;
const okId = s => /^[a-z0-9]{8}$/.test(s);
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), x=>(x%36).toString(36)).join("");
function slug(s){ s=String(s||"").trim(); const m=s.match(/linkedin\.com\/in\/([^\/?#\s]+)/i); let v=m?m[1]:s.replace(/^@/,""); try{v=decodeURIComponent(v)}catch(e){} return /^[\p{L}\p{N}_-]{3,100}$/u.test(v)?v.toLowerCase():""; }
const li = s => "https://www.linkedin.com/in/"+encodeURIComponent(s)+"/";
function person(o){ return o && okId(o.id) && clean(o.n,50) ? {id:o.id,n:clean(o.n,50),l:slug(o.l),i:clean(o.i,60),s:num(o.s,SECTORS.length),k:num(o.k,LOOKING.length)} : null; }
function stampOf(o){ const p=person(o); return p && Object.assign(p,{c:clean(o.c,120),t:Number(o.t)||0,star:!!o.star,note:clean(o.note,300)}); }
function tidy(d){ const seen=new Set(); return {me:person(d&&d.me), stamps:(Array.isArray(d&&d.stamps)?d.stamps:[]).map(stampOf).filter(s=>s&&!seen.has(s.id)&&seen.add(s.id))}; }
function load(){ if(demo) return db||sample(); try{return tidy(JSON.parse(localStorage.getItem(KEY)))}catch(e){return {me:null,stamps:[]}} }
/* Always reread first: the camera app opens new tabs, and an old tab must never overwrite newer stamps. */
function change(fn){ const d=load(); fn(d); if(!demo){ try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){toast("This browser is blocking storage. Open the page in Safari or Chrome, not in private mode.");return false} } db=d; return true; }
const enc = p => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([p.n,p.l,p.i,p.id,p.s,p.k])))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
function dec(t){ try{ const b=atob(t.replace(/-/g,"+").replace(/_/g,"/")); const a=JSON.parse(new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0)))); return person({n:a[0],l:a[1],i:a[2],id:a[3],s:a[4],k:a[5]}); }catch(e){return null} }
const token = u => (String(u).match(/#s=([\w-]{8,900})$/)||[])[1];

/* ---------- small helpers ---------- */
function set(e,props){ for(const k in props||{}){ const v=props[k]; if(v==null||v===false) continue; if(k.startsWith("on")) e[k]=v; else e.setAttribute(k,v===true?"":v); } return e; }
function el(tag,props,...kids){ const e=set(document.createElement(tag),props); kids.flat(9).forEach(c=>c!=null&&c!==false&&e.append(c)); return e; }
function svg(tag,props,...kids){ const e=set(document.createElementNS("http://www.w3.org/2000/svg",tag),props); kids.flat(9).forEach(c=>c!=null&&e.append(c)); return e; }
const btn = (text,cls,onclick) => el("button",{type:"button",class:cls,onclick},text);
const out = (s,text,cls) => s && el("a",{href:li(s),target:"_blank",rel:"noopener noreferrer",class:"btn "+cls},text);
const initials = n => { const w=n.split(" ").filter(Boolean); return Array.from(w[0]||"?")[0].toUpperCase()+(w.length>1?Array.from(w[w.length-1])[0].toUpperCase():""); };
const color = p => SECTORS[p.s ?? 8][1];
const face = p => { const e=el("span",{class:"face","aria-hidden":"true"},initials(p.n)); e.style.background=p.s===7?"#cfd8e3":color(p); return e; };
const day = t => new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"});
const about = p => [p.s!=null&&p.s!==8&&SECTORS[p.s][0],p.k?LOOKING[p.k]:null].filter(Boolean).join(", ");
let toastTimer; function toast(m){ const t=$("toast"); (sheet.open?sheet:document.body).append(t); t.textContent=m; t.className="on"; clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.className="",3600); }
function save(name,type,text){ const a=el("a",{href:URL.createObjectURL(new Blob([text],{type})),download:name}); document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),9000); }

const VERSION = "2.3";
const LINKS = [["Orbit, the Trust Center's founder platform","https://orbit.mit.edu"],["StartMIT Explore schedule on Orbit","https://orbit.mit.edu/programs/startmit27explore"],["Martin Trust Center for MIT Entrepreneurship","https://entrepreneurship.mit.edu"]];
const HELP_MAIL = "az_said@mit.edu";
const ICONS = {scan:"M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16",
  qr:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2",
  orbit:"M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0",
  people:"M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM21 20v-1a4 4 0 0 0-3-3.9M15.5 5.1a3 3 0 0 1 0 5.8",
  star:"M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z",
  team:"M15 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 8v6M16 11h6",
  help:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4M12 17h.01",
  out:"M7 17 17 7M9 7h8v8", mail:"M4 6h16v12H4zM4 7l8 6 8-6"};
const ico = n => svg("svg",{class:"ico",viewBox:"0 0 24 24","aria-hidden":"true"},svg("path",{d:ICONS[n]}));
const linkOut = ([t,h]) => el("a",{class:"lnk",href:h,target:"_blank",rel:"noopener noreferrer"},el("span",{},t),ico("out"));
const credit = () => el("footer",{class:"foot"},el("p",{class:"foot-h"},"StartMIT 2027"),LINKS.map(linkOut),
  el("div",{class:"foot-row"},el("button",{type:"button",class:"link",onclick:aboutPage},"About and privacy"),el("button",{type:"button",class:"link",onclick:helpPage},"Help")),
  el("p",{class:"credit"},"Made by ",el("a",{href:"https://www.linkedin.com/in/said-azaizah/",target:"_blank",rel:"noopener noreferrer"},"Said Azaizah"),", StartMIT TA. A student-made tool for StartMIT. Not an official MIT or Martin Trust Center product."));
const steps = () => el("ol",{class:"steps"},el("li",{},el("b",{},"Make your passport."),el("span",{}," Name, field, what you're here for.")),el("li",{},el("b",{},"Scan each other."),el("span",{}," Then write one thing you have in common.")),el("li",{},el("b",{},"Reach "+GOAL+"."),el("span",{}," The first three show a TA and win.")));

/* ---------- orbit map ---------- */
function orbit(stamps,opts={}){
  const g=[], pts=[];
  RINGS.forEach(([r,n],k)=>{ g.push(svg("circle",{class:"ring",cx:180,cy:180,r})); for(let i=0;i<n;i++){ const a=-Math.PI/2+k*.35+i*2*Math.PI/n; pts.push([180+r*Math.cos(a),180+r*Math.sin(a)]); } });
  pts.forEach(([x,y],i)=>{ const p=stamps[i];
    if(!p) return g.push(svg("circle",{class:"slot",cx:x,cy:y,r:1.7}));
    const d=svg("g",{class:"dot"+(p.id===opts.fresh?" new":""),"data-id":p.id},svg("circle",{cx:x,cy:y,r:11.5,fill:color(p)}),svg("text",{x,y:y+.5},initials(p.n)));
    d.style.setProperty("--x",(180-x)+"px"); d.style.setProperty("--y",(180-y)+"px"); g.push(d); });
  if(!opts.bare) g.push(svg("text",{class:"num",x:180,y:193},String(stamps.length)),svg("text",{class:"of",x:180,y:214},"of "+GOAL));
  return svg("svg",{class:"map",viewBox:"0 0 360 360",role:"img","aria-label":stamps.length+" of "+GOAL+" people in your orbit",onclick:e=>{const d=e.target.closest&&e.target.closest(".dot"); if(d) detail(d.getAttribute("data-id"));}},g);
}

/* ---------- pages ---------- */
function page(...kids){ const go=()=>app.replaceChildren(...kids.flat().filter(Boolean)); if(document.startViewTransition&&db.me&&app.childElementCount&&!matchMedia("(prefers-reduced-motion: reduce)").matches){ const t=document.startViewTransition(go); t.ready.catch(()=>{}); t.finished.catch(()=>{}); } else go(); nav.hidden=!db.me; nav.querySelectorAll("button").forEach(b=>b.dataset.v===view?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current")); }
function render(){ if(!db.me) return welcome(); view==="people"?people():home(); }
function welcome(){
  page(el("div",{class:"sky"},el("div",{class:"wrap hero"},el("div",{class:"top"},"StartMIT 2027 Passport"),orbit(Array.from({length:17},(_,i)=>fake(i)),{bare:true}),
    el("h1",{},pending?"You just met "+pending.n:"Who will you meet?"),
    el("p",{},pending?"Make your own passport first. Then you can stamp "+pending.n+"'s.":"Scan the people you meet and build your orbit. The first three to reach "+GOAL+" win."))),
    el("div",{class:"ground"},el("div",{class:"wrap"},pending?null:steps(),profileForm("Make my passport",()=>{ if(pending) return met(pending); render(); scrollTo(0,0); }),
      el("p",{class:"mute"},"Your stamps stay on this phone, so use the same browser each time. Anyone who scans your code sees what you enter here."),
      btn("Moving from another phone? Restore a backup","text",restore),
      el("a",{class:"btn text",href:"#demo",onclick:()=>setTimeout(()=>location.reload())},"Just looking? Try the demo"),credit())));
}
function profileForm(action,done){
  const m=db.me||{id:newId(),n:"",l:"",i:"",s:null,k:0}, err=el("p",{class:"err",role:"alert"});
  const opt=(list,val,first)=>[first&&el("option",{value:""},first),...list.map((t,i)=>el("option",{value:i,selected:i===val},t))];
  const n=el("input",{id:"f-n",autocomplete:"name",maxlength:50}), l=el("input",{id:"f-l",autocapitalize:"none",autocorrect:"off",spellcheck:"false",inputmode:"url",placeholder:"linkedin.com/in/yourname"}),
    s=el("select",{id:"f-s"},opt(SECTORS.map(x=>x[0]),m.s,"Choose one")), k=el("select",{id:"f-k"},opt(LOOKING,m.k)), i=el("input",{id:"f-i",maxlength:60,placeholder:"Cheaper batteries for e-bikes"});
  n.value=m.n; l.value=m.l?"linkedin.com/in/"+m.l:""; i.value=m.i;
  const fld=(x,t)=>[el("label",{for:x.id},t),x];
  return el("form",{novalidate:true,onsubmit:e=>{ e.preventDefault();
    const nn=clean(n.value,50), ll=slug(l.value);
    if(!nn){ err.textContent="Add your name."; return n.focus(); }
    if(l.value.trim()&&!ll){ err.textContent="That LinkedIn link doesn't look right. It should look like linkedin.com/in/yourname"; return l.focus(); }
    if(change(d=>d.me={id:m.id,n:nn,l:ll,i:clean(i.value,60),s:s.value===""?null:+s.value,k:+k.value})){ if(!demo&&navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{}); done(); } }},
    fld(n,"Your name"),fld(l,"LinkedIn (optional)"),fld(s,"What do you care about most?"),fld(k,"What are you here for?"),fld(i,"What are you working on? (optional)"),err,el("button",{class:"go"},action));
}
function home(){
  const c=db.stamps.length, stop=STOPS.find(x=>x[0]>c), recent=db.stamps.slice(-4).reverse();
  page(el("div",{class:"sky"},el("div",{class:"wrap"},el("div",{class:"top"},el("span",{},"StartMIT 2027 Passport"),btn("My details","",settings)),
    orbit(db.stamps,{fresh}), stop?el("p",{class:"next"},"Next stop: ",el("b",{},stop[1])," in "+(stop[0]-c)+(stop[0]-c===1?" person":" people")):el("p",{class:"next"},el("b",{},"You made it to Orbit.")),
    c>=GOAL&&el("div",{class:"stack"},btn("Show a TA","go",prove),el("span")),
    el("div",{class:"pair"},btn([ico("scan"),"Scan someone"],c>=GOAL?"plain":"go",scan),btn([ico("qr"),"My code"],"plain",code)))),
    el("div",{class:"ground"},el("div",{class:"wrap"},c?stats():null,el("h2",{},c?"Latest":"Meet your first person"),
      c?recent.map(rowOf):el("p",{class:"mute"},"Open your code, let someone scan it, then scan theirs. Find one thing you have in common."),
      c>4?btn("See everyone","text",()=>{view="people";render();scrollTo(0,0);}):null,credit())));
  fresh=null;
}
function stats(){
  const s=db.stamps, tile=(i,n,t)=>el("div",{class:"tile"},el("span",{class:"tile-i"},ico(i)),el("b",{},String(n)),el("small",{},t));
  return el("div",{class:"tiles"},tile("people",s.length,"met"),tile("star",s.filter(p=>p.star).length,"starred"),tile("team",s.filter(p=>p.k>0).length,"want a team"));
}
function rowOf(p){ return el("button",{type:"button",class:"row",onclick:()=>detail(p.id)},face(p),el("div",{},el("b",{},p.n),el("small",{},p.c||about(p))),p.star&&el("span",{class:"star",role:"img","aria-label":"Starred"},"★")); }
function people(){
  const list=el("div"), count=el("p",{class:"mute"});
  const draw=()=>{ const q=find.toLowerCase(); const r=db.stamps.filter(p=>(filter==="all"||filter==="star"&&p.star||filter==="team"&&p.k>0||filter==="same"&&p.s!=null&&p.s===db.me.s)&&(!q||[p.n,p.i,p.c,p.note,about(p)].join(" ").toLowerCase().includes(q))).reverse();
    count.textContent=r.length===1?"1 person":r.length+" people"; list.replaceChildren(...(r.length?r.map(rowOf):[el("p",{class:"mute"},db.stamps.length?"No one matches. Try another filter.":"Nobody yet. Scan someone to start your list.")])); };
  const s=el("input",{type:"search","aria-label":"Search people",placeholder:"Search people",oninput:()=>{find=s.value;draw();}}); s.value=find;
  const chips=el("div",{class:"chips"},[["all","Everyone"],["star","Starred"],["team","Wants a team"],["same","My field"]].map(([v,t])=>el("button",{type:"button","aria-pressed":String(filter===v),onclick:e=>{filter=v;chips.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===e.currentTarget)));draw();}},t)));
  draw();
  page(el("div",{class:"sky"},el("div",{class:"wrap"},el("h1",{},"People you've met"))),
    el("div",{class:"ground"},el("div",{class:"wrap"},s,chips,count,list,db.stamps.length?el("div",{class:"stack"},btn("Save as a spreadsheet","plain",csv)):null,credit())));
}

/* ---------- sheets ---------- */
let camera=null, scanRun=0, wake=null, clock=null;
function quiet(){ scanRun++; if(camera){camera.getTracks().forEach(t=>t.stop());camera=null;} if(wake){wake.release().catch(()=>{});wake=null;} clearInterval(clock); }
function open(title,cls,...kids){ quiet(); if(!sheet.open) lastFocus=document.activeElement; sheet.className=cls||"";
  sheet.replaceChildren(el("div",{class:"sheet"},btn("Close","close",()=>sheet.close()),el("h2",{id:"sheet-title",tabindex:"-1",autofocus:true},title),...kids)); if(!sheet.open) sheet.showModal(); sheet.scrollTop=0; $("sheet-title").focus(); }
sheet.addEventListener("close",()=>{ quiet(); document.body.append($("toast")); pending=null; db=load(); render(); if(lastFocus&&lastFocus.isConnected) lastFocus.focus(); });

async function stayAwake(){ try{ if(navigator.wakeLock){ const run=scanRun, w=await navigator.wakeLock.request("screen"); if(run!==scanRun||!sheet.open) w.release(); else wake=w; } }catch(e){} }
function code(){
  const q=qrcode(0,"M"); q.addData(BASE+"#s="+enc(db.me)); q.make();
  const box=el("div",{class:"qr",role:"img","aria-label":"Your passport code"}); box.innerHTML=q.createSvgTag({cellSize:4,margin:12,scalable:true});
  const m=db.me, pass=el("div",{class:"pass"},el("div",{class:"pass-top"},el("span",{},"StartMIT 2027"),el("span",{},"Passport")),
    el("div",{class:"pass-name"},face(m),el("div",{},el("b",{},m.n),el("small",{},about(m)||"StartMIT Explore"))),box,el("p",{class:"pass-foot"},"Scan to add me to your orbit"));
  open("My code","dark center",pass,el("div",{class:"stack"},btn([ico("scan"),"Now scan theirs"],"go",scan))); stayAwake();
}
function lib(src){ return new Promise((ok,no)=>{ if(window.jsQR) return ok(); const s=el("script",{src,onload:ok,onerror:no}); document.head.append(s); }); }
async function scan(){
  if(demo) return met(sampleNext());
  const v=el("video",{playsinline:true,muted:true,"aria-label":"Camera view"}); v.muted=true; const msg=el("p",{role:"status"},"Point at their code.");
  open("Scan someone","dark center",msg,el("div",{class:"cam"},v),el("div",{class:"stack"},btn("Show my code instead","plain",code)));
  const run=++scanRun;
  try{
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false});
    if(run!==scanRun||!sheet.open) return stream.getTracks().forEach(t=>t.stop());
    camera=stream; v.srcObject=stream; await v.play();
    let det=null; if("BarcodeDetector" in window){ try{ if((await BarcodeDetector.getSupportedFormats()).includes("qr_code")) det=new BarcodeDetector({formats:["qr_code"]}); }catch(e){} }
    if(!det) await lib("jsQR.js?v=6");
    const cv=el("canvas"), cx=cv.getContext("2d",{willReadFrequently:true});
    while(run===scanRun&&sheet.open){
      let text=null;
      if(v.videoWidth){ try{
        if(det) text=((await det.detect(v))[0]||{}).rawValue;
        else { const z=Math.min(1,720/Math.max(v.videoWidth,v.videoHeight)); cv.width=v.videoWidth*z; cv.height=v.videoHeight*z; cx.drawImage(v,0,0,cv.width,cv.height); const r=jsQR(cx.getImageData(0,0,cv.width,cv.height).data,cv.width,cv.height,{inversionAttempts:"dontInvert"}); text=r&&r.data; }
      }catch(e){} }
      if(run!==scanRun) return;
      if(text){ const t=token(text), p=t&&dec(t); if(p){ if(navigator.vibrate) navigator.vibrate(40); return meet(p); } msg.textContent="That isn't a StartMIT passport. Ask them to tap My code."; }
      await new Promise(r=>setTimeout(r,140));
    }
  }catch(e){ if(run!==scanRun) return; v.parentNode.remove(); msg.textContent="The camera is off for this page. Allow it in your browser settings, or scan their code with your phone's camera app."; }
}
function meet(p){
  db=load();
  if(p.id===db.me.id){ if(sheet.open) sheet.close(); return toast("That's your own code."); }
  if(db.stamps.some(s=>s.id===p.id)){ change(d=>Object.assign(d.stamps.find(s=>s.id===p.id),p)); detail(p.id); return toast("You already met "+p.n+"."); }
  met(p);
}
function met(p){
  const c=el("input",{id:"f-c",maxlength:120,placeholder:"We both..."}), err=el("p",{class:"err",role:"alert"}), m=db.me;
  const ideas=[p.s!=null&&p.s!==8&&p.s===m.s&&[SECTORS[p.s][0],"We both care about "+(p.s===0?"AI":SECTORS[p.s][0].toLowerCase())],p.k>0&&m.k>0&&["Finding a team","We both want a team"],["Same place","We're both from "],["Same school","We both go to "],["Same hobby","We both like "],["Same idea","We both want to build "]].filter(Boolean).slice(0,5);
  const chips=el("div",{class:"chips"},ideas.map(([t,full])=>el("button",{type:"button","aria-pressed":"false",onclick:e=>{c.value=full; err.textContent=""; chips.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===e.currentTarget))); if(full.endsWith(" ")){c.focus();c.setSelectionRange(full.length,full.length);}}},t)));
  open("You met "+p.n,"",about(p)&&el("p",{class:"mute"},about(p)),p.i&&el("p",{},p.i),
    el("form",{novalidate:true,onsubmit:e=>{ e.preventDefault(); const t=clean(c.value,120); if(t.length<3||/^we('re)? both( from| go to| like| want to build)?$/i.test(t)){ err.textContent="Add one thing you have in common."; return c.focus(); }
      const s=Object.assign({},p,{c:t,t:Date.now(),star:false,note:""}); if(change(d=>{ if(!d.stamps.some(x=>x.id===s.id)) d.stamps.push(s); })){ fresh=s.id; pending=null; done(s); } }},
      el("label",{for:"f-c"},"What do you have in common?"),chips,c,err,el("button",{class:"go"},"Stamp my passport")));
}
function done(s){
  const n=db.stamps.length, stop=STOPS.find(x=>x[0]===n);
  const mark=svg("svg",{class:"rubber",viewBox:"0 0 210 150","aria-hidden":"true"},svg("ellipse",{cx:105,cy:75,rx:100,ry:68,fill:"none",stroke:"currentColor","stroke-width":5}),svg("ellipse",{cx:105,cy:75,rx:89,ry:57,fill:"none",stroke:"currentColor","stroke-width":1.5}),svg("text",{x:105,y:47},"StartMIT"),svg("text",{class:"big",x:105,y:95},initials(s.n)),svg("text",{x:105,y:117},day(s.t)+", "+new Date(s.t).getFullYear()));
  open(stop?"You reached "+stop[1]+"!":s.n+" is in your orbit","center",el("p",{},stop?n+" people. "+s.n+" got you there.":s.c),el("div",{style:"height:18px"}),mark,
    el("div",{class:"stack"},btn("Let them scan you","go",code),out(s.l,"Connect on LinkedIn","plain"),btn("Scan the next person","plain",scan),btn("See my orbit","text",()=>{view="home";sheet.close();})));
  if(navigator.vibrate) navigator.vibrate(stop?[40,60,40,60,90]:60);
}
function detail(id){
  const p=db.stamps.find(x=>x.id===id); if(!p) return;
  const note=el("textarea",{id:"f-note",maxlength:300,placeholder:"What do you want to remember?",onchange:()=>change(d=>{const x=d.stamps.find(y=>y.id===id); if(x) x.note=clean(note.value,300);})}); note.value=p.note;
  const star=btn("","plain",()=>{ change(d=>{const x=d.stamps.find(y=>y.id===id); x.star=!x.star; p.star=x.star;}); lab(); }); const lab=()=>{star.textContent=p.star?"★ Starred":"☆ Star this person"; star.setAttribute("aria-pressed",String(p.star));}; lab();
  open(p.n,"",about(p)&&el("p",{class:"mute"},about(p)),p.i&&el("p",{},p.i),el("p",{},el("b",{},"In common: "),p.c),el("p",{class:"mute"},"Met "+day(p.t)),
    el("div",{class:"stack"},out(p.l,"Open LinkedIn","go"),star),el("label",{for:"f-note"},"Private note"),note,
    btn("Remove this stamp","text",()=>{ if(confirm("Remove "+p.n+" from your passport?")){ change(d=>d.stamps=d.stamps.filter(x=>x.id!==id)); sheet.close(); } }));
}
function settings(){ open("My details","",profileForm("Save",()=>{sheet.close();toast("Saved.");}),el("div",{class:"stack"},btn("Save a backup","plain",backup),btn("Restore a backup","plain",restore),el("a",{class:"btn text",href:"https://orbit.mit.edu",target:"_blank",rel:"noopener noreferrer"},"Join Orbit, the Trust Center's member site")),credit()); }
function helpPage(){
  const qa=(q,a)=>el("details",{class:"qa"},el("summary",{},q),el("p",{},a));
  const body=encodeURIComponent("What happened:\n\n\nWhat I expected:\n\n\n---\nPassport "+VERSION+"\n"+navigator.userAgent);
  open("Help","",
    qa("The camera won't open","Allow the camera for this site in your browser settings. Or scan their code with your phone's own camera app. It opens the passport and stamps it the same way."),
    qa("My stamps disappeared","Stamps live in the browser you made the passport in. Open the same link in that browser. If you cleared it or got a new phone, use Restore a backup in My details."),
    qa("How do I win?","The first three people to reach "+GOAL+" show a TA. The TA asks what you have in common with three random people, so stamp only people you really met."),
    qa("Can I keep it on my home screen?","Yes. In Safari tap Share, then Add to Home Screen. In Chrome tap the menu, then Add to Home screen. It opens the same passport with the same stamps."),
    qa("Who sees my details?","Only people who scan your code. Notes and stars stay private. Read About and privacy for the full list."),
    el("div",{class:"stack"},el("a",{class:"btn go",href:"mailto:"+HELP_MAIL+"?subject="+encodeURIComponent("StartMIT passport problem")+"&body="+body},ico("mail"),"Report a problem"),
      btn("About and privacy","plain",aboutPage)),
    el("p",{class:"mute"},"In person, ask any StartMIT TA in 1-190."));
}
function aboutPage(){
  open("About the passport","",
    el("p",{},"A networking game for StartMIT 2027, the Martin Trust Center's IAP program. Meet people, find what you have in common, and keep a list you can use after the program ends."),
    el("h3",{},"Your data"),
    el("ul",{class:"facts"},el("li",{},"Everything is saved on this phone, in this browser. There is no account and no server."),el("li",{},"The page cannot send data anywhere. It has no tracking or analytics."),el("li",{},"Someone who scans your code sees your name, LinkedIn, field, what you're here for and what you're working on. Nothing else."),el("li",{},"Your notes and stars are only for you."),el("li",{},"Clearing your browser data erases your passport. Save a backup from My details to keep it.")),
    el("h3",{},"Links"),LINKS.map(linkOut),
    el("h3",{},"Questions"),
    el("p",{},"Ask any StartMIT TA, or message ",el("a",{href:"https://www.linkedin.com/in/said-azaizah/",target:"_blank",rel:"noopener noreferrer"},"Said Azaizah")," on LinkedIn."),
    el("p",{class:"mute"},"Version "+VERSION));
}
function backup(){ save("startmit-passport-backup.json","application/json",JSON.stringify(db)); }
function restore(){
  const f=el("input",{type:"file",accept:".json,application/json",onchange:async()=>{ try{ const b=tidy(JSON.parse(await f.files[0].text())); if(!b.me) throw 0; let added=0; change(d=>{ d.me=d.me||b.me; b.stamps.forEach(s=>{ if(s.id!==d.me.id&&!d.stamps.some(x=>x.id===s.id)){d.stamps.push(s);added++;} }); d.stamps.sort((x,y)=>x.t-y.t); }); if(sheet.open) sheet.close(); else render(); toast(added===1?"1 stamp restored.":added+" stamps restored."); }catch(e){ toast("That file isn't a passport backup."); } }}); f.click();
}
function prove(){
  const pick=db.stamps.slice().sort(()=>Math.random()-.5).slice(0,3), t=el("b",{});
  open(db.me.n+", "+db.stamps.length+" people","dark",el("p",{},"Reached "+GOAL+" on "+new Date(db.stamps[GOAL-1].t).toLocaleString("en-US",{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit",second:"2-digit"})),el("p",{},"Right now: ",t),
    el("p",{style:"margin-top:24px"},"TA: cover the screen and ask what they have in common with these three."),el("ul",{class:"quiz"},pick.map(p=>el("li",{},el("b",{},p.n),el("br"),p.c))));
  const tick=()=>t.textContent=new Date().toLocaleTimeString("en-US"); tick(); clock=setInterval(tick,1000);
}
function csv(){
  const q=v=>{v=String(v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
  save("startmit-people.csv","text/csv","﻿"+[["Name","LinkedIn","Field","Here for","Working on","In common","Note","Starred","Met"],...db.stamps.map(s=>[s.n,s.l?li(s.l):"",s.s==null?"":SECTORS[s.s][0],s.k==null?"":LOOKING[s.k],s.i,s.c,s.note,s.star?"Yes":"",new Date(s.t).toLocaleString("en-US")])].map(r=>r.map(q).join(",")).join("\r\n"));
}

/* ---------- demo: made-up people, nothing saved ---------- */
const FN="Maya Leo Priya Omar Sofia Kenji Amara Lucas Noor Elena Diego Hana Theo Zara Mateo Ivy Ravi Nina Tariq Chloe".split(" "), LN="Chen Okafor Rossi Haddad Silva Tanaka Novak Patel Cohen Larsen".split(" ");
const fake=i=>({id:("demo"+String(i).padStart(4,"0")),n:FN[i%20]+" "+LN[(i*7+(i/20|0))%10],l:"",i:"",s:i*5%9,k:i%3,c:["We both want a team","We both like hiking","We're from the same place","We both care about climate"][i%4],t:Date.now()-(60-i)*36e5,star:i%6===0,note:""});
function sample(){ return {me:{id:"demome00",n:"Demo Student",l:"",i:"",s:0,k:1},stamps:Array.from({length:24},(_,i)=>fake(i))}; }
function sampleNext(){ const p=fake(db.stamps.length); return {id:p.id,n:p.n,l:"",i:"Building something new",s:p.s,k:p.k}; }

/* ---------- start ---------- */
if(window.top!==window.self){ document.body.replaceChildren(el("p",{style:"color:#fff;padding:24px"},"Open the passport at az-said.github.io/startmit-passport")); throw new Error("framed"); }
function route(){
  const h=location.hash; if(!demo&&h==="#demo") return location.reload();
  const t=token(h); if(h.startsWith("#s=")) history.replaceState(null,"",location.pathname+location.search);
  db=load(); const p=t&&!demo?dec(t):null;
  if(h.startsWith("#s=")&&!p) toast("That code didn't work. Ask them to open their passport and try again.");
  if(!db.me) pending=p; render(); if(p&&db.me) meet(p);
}
$("help").onclick=helpPage;
nav.onclick=e=>{ const v=e.target.dataset.v; if(v){ view=v; render(); scrollTo(0,0); } };
addEventListener("hashchange",route);
addEventListener("storage",e=>{ if(e.key===KEY&&!sheet.open&&db.me){ db=load(); render(); } });
document.addEventListener("visibilitychange",()=>{ if(document.hidden){ if(camera) sheet.close(); } else if(!sheet.open&&db.me){ db=load(); render(); } });
if(demo){ $("banner").hidden=false; $("banner").append("Demo with made-up people. ",btn("Make a real one","",()=>{location.hash="";location.reload();})); }
else if(/Instagram|FBAN|FBAV|LinkedInApp|WhatsApp|GSA\//.test(navigator.userAgent)){ $("banner").hidden=false; $("banner").textContent="Open this page in Safari or Chrome so your stamps are kept."; }
route();
scrollTo(0,0);
