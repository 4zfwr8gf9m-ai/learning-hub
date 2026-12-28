/* Draws data.js and lessons.js, runs the quizzes and remembers progress in this browser (key govLearn).
   The lesson engine is the one used on the electric motors page. */
{
const $=i=>document.getElementById(i),box=$("learnbox"),KEY="govLearn",PASS=4;
const Q={};LESSONS.forEach((l,i)=>[...l.q,...l.x||[]].forEach(q=>Q[q[0]]={id:q[0],q:q[1],o:q[2],why:q[3],l:i}));
/* st: a = latest answer per question [1 right / 0 wrong, time], seen = lessons read to the end, finals = final tests, cur = open screen, run = quiz in progress, u = last change */
let st={v:1,a:{},seen:{},finals:[],cur:null,run:null,u:0};
try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.v===1)st={...st,...x}}catch{}
/* o = lesson order. Order 2 came with the change to styles of government: answers stay, but an open lesson or quiz from the old order is closed. */
if(st.o!==2){st.o=2;st.cur=st.run=null}
const save=()=>{st.u=Date.now();try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const score=l=>l.q.filter(q=>st.a[q[0]]?.[0]).length,tried=l=>l.q.some(q=>st.a[q[0]]),passed=l=>score(l)>=PASS;
const missed=()=>Object.keys(Q).filter(k=>st.a[k]&&!st.a[k][0]),nextL=()=>LESSONS.findIndex(l=>!passed(l));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const flag=c=>`<img class="flag" alt="" src="data:image/svg+xml,${encodeURIComponent(FLAG[c])}">`;

/* ---------- Power map: boxes in fixed places, joined by the lines each country lists ---------- */
const POS={head:[20,12,152,62],court:[188,12,152,62],exec:[80,136,200,62],upper:[20,262,152,62],lower:[188,262,152,62],wide:[20,262,320,62]};
const PATH={"v-l":"M264 380V328","v-x":"M350 380V167H284","h-w":"M50 74V258","v-u":"M96 380V328","v-w":"M180 380V328","v-e":"M180 380V202","v-h":"M10 380V43H16","l-e":"M236 262V202","w-e":"M180 262V202","l-c":"M340 293H350V43H344","h-e":"M116 74V132","e-h":"M116 136V78","e-c":"M244 136V78","e-u":"M110 198V258","h-c":"M172 43H184"};
const get=k=>C[k]||STYLES[k];
function map(k,on){const c=get(k),f=c.lines.some(l=>l.endsWith(":f")),v=c.lines.some(l=>!l.includes(":"));
 return `<svg class="map" viewBox="0 0 360 446" role="group" aria-label="Power map: ${c.n}"><defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--mut)"/></marker><marker id="av" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--act)"/></marker></defs>
 ${c.lines.map(l=>{const [p,t]=l.split(":");return `<path class="ln ${t||"v"}" d="${PATH[p]}" marker-end="url(#${t==="p"?"ar":"av"})"/>`}).join("")}
 ${Object.entries(c.nodes).map(([n,d])=>{const [x,y,w,h]=POS[n];return `<g class="node ${n===on?"on":""}" data-node="${n}" data-c="${k}" tabindex="0" role="button" aria-pressed="${n===on}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/><text x="${x+w/2}" y="${y+27}" text-anchor="middle" ${w<200&&d[0].length>18?'style="font-size:12.8px"':""}>${d[0]}</text><text class="sm" x="${x+w/2}" y="${y+46}" text-anchor="middle">${n==="exec"||n==="wide"?d[1]:short(d[1])}</text></g>`}).join("")}
 <g class="vot"><rect x="2" y="384" width="356" height="34" rx="5"/><text x="180" y="406" text-anchor="middle">${v?"Voters":"Citizens"}</text></g>
 ${v||f?`<path class="ln ${f?"f":"v"}" d="M20 435H48"/><text class="sm" x="54" y="439">${f?"votes, limited choice":"elects or must support"}</text>`:""}<g${v||f?"":` transform="translate(-192 0)"`}><path class="ln p" d="M212 435H240"/><text class="sm" x="246" y="439">appoints</text></g></svg>`}
const short=t=>t.length>24?t.split(",")[0]:t;
const how=(k,n)=>{const d=get(k).nodes[n];return `<h4>${d[0]}</h4><dl><div><dt>Who chooses</dt><dd>${d[2]}</dd></div><div><dt>What it can do</dt><dd>${d[3]}</dd></div><div><dt>Who can remove it</dt><dd>${d[4]}</dd></div></dl>`};
const top1=k=>get(k).lines.some(l=>l==="h-w:p")?"head":"exec";
const mapBox=(k,n=top1(k))=>`<div class="mb">${map(k,n)}<div class="how" aria-live="polite">${how(k,n)}</div></div>`;
document.addEventListener("click",e=>{const g=e.target.closest(".node");if(g)pick(g)});
document.addEventListener("keydown",e=>{const g=e.target.closest?.(".node");if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();pick(g)}});
function pick(g){const b=g.closest(".mb"),{c,node}=g.dataset;b.querySelectorAll(".node").forEach(x=>{const o=x.dataset.node===node;x.classList.toggle("on",o);x.setAttribute("aria-pressed",o)});b.querySelector(".how").innerHTML=how(c,node)}
function hemi([title,s]){const tot=s.reduce((a,x)=>a+x[1],0),pt=(r,a)=>`${(180-r*Math.cos(a)).toFixed(1)} ${(172-r*Math.sin(a)).toFixed(1)}`;let a=0;
 return `<h4>${title}</h4><svg class="hemi" viewBox="0 0 360 180" role="img" aria-label="${s.map(x=>x[0]+" "+x[1]).join(", ")}">${s.map(([,n,c])=>{const b=a+n/tot*Math.PI,p=`<path d="M${pt(100,a)}L${pt(165,a)}A165 165 0 0 1 ${pt(165,b)}L${pt(100,b)}A100 100 0 0 0 ${pt(100,a)}z" fill="${c}" stroke="var(--bg)" stroke-width="1.5"/>`;a=b;return p}).join("")}<path d="M180 2V78" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 3"/><text x="180" y="136" text-anchor="middle">${Math.floor(tot/2)+1} of ${tot}</text><text class="sm" x="180" y="158" text-anchor="middle">seats for a majority</text></svg><ul class="key">${s.map(([n,v,c])=>`<li><i style="background:${c}"></i>${n} ${v}</li>`).join("")}</ul>`}

/* ---------- Style explorer. A style opens with its general pattern; real examples are one tap away ---------- */
let ss="pres",ex=null;
function example(k){const c=C[k],a=ACTS.filter(x=>x[1][k]);
 return `<p class="kind">Example of: ${c.kind}</p><h3>${c.n}</h3><p>${c.one}</p><h4>In office now</h4><dl class="now">${c.now.map(([r,n,w])=>`<div><dt>${r}</dt><dd><b>${n}</b><small>${w}</small></dd></div>`).join("")}<div><dt>Next election</dt><dd><b>${c.next}</b></dd></div></dl>${c.seats?hemi(c.seats):""}<p class="fine">Office holders checked on ${CHECKED}.</p>${a.length?`<details><summary>What the ${LEADER[k].toLowerCase()} can do alone</summary>${a.map(x=>`<p><b>${x[0]}: ${LVL[x[1][k][0]].toLowerCase()}.</b> ${x[1][k][1]}</p>`).join("")}</details>`:""}`}
function explore(){$("tabs").innerHTML=SO.map(k=>`<button type="button" data-ss="${k}" aria-pressed="${k===ss}"><b>${STYLES[k].n}</b><small>${STYLES[k].who}</small></button>`).join("");const c=STYLES[ss];
 $("style").innerHTML=`<div class="exs"><span>Show:</span><button type="button" data-ex="" aria-pressed="${!ex}">The general pattern</button>${c.maps.map(k=>`<button type="button" data-ex="${k}" aria-pressed="${ex===k}">${flag(k)}${NAME[k]}</button>`).join("")}</div>
 <div class="two"><div>${mapBox(ex||ss)}</div><div>${ex?example(ex):`<h3>${c.n}</h3><p>${c.one}</p><h4>What differs within this style</h4><ul class="vary">${c.vary.map(x=>`<li>${x}</li>`).join("")}</ul><h4>${ss==="mon"||ss==="one"?"Where it is used":"Examples of where it is used"}</h4><ul class="uses">${c.uses.map(([k,t])=>`<li>${flag(k)}<span><b>${NAME[k]}</b> ${t}</span></li>`).join("")}</ul>`}</div></div>`}
$("tabs").addEventListener("click",e=>{const b=e.target.closest("[data-ss]");if(b){ss=b.dataset.ss;ex=null;explore();$("tabs").querySelector(`[data-ss=${ss}]`).focus({preventScroll:true})}});
$("style").addEventListener("click",e=>{const b=e.target.closest("[data-ex]");if(b){ex=b.dataset.ex||null;explore();$("style").querySelector(`[data-ex="${ex||""}"]`).focus({preventScroll:true})}});
explore();

/* ---------- Compare the styles ---------- */
$("act").innerHTML=[...new Set(ASK.map(a=>a[0]))].map(g=>`<optgroup label="${g}">${ASK.map((a,i)=>a[0]===g?`<option value="${i}">${a[1]}</option>`:"").join("")}</optgroup>`).join("");
const cmp=()=>{const a=ASK[+$("act").value||0][2];$("cmp").innerHTML=SO.map(k=>`<div><small>${STYLES[k].n}</small><b>${a[k][0]}</b><p>${a[k][1]}</p></div>`).join("")};
$("act").addEventListener("change",cmp);cmp();

/* ---------- People ---------- */
const card=([,k,n,y,p,d,x,r,cur])=>`<article><header>${flag(k)}<div><h4>${n}</h4><small>${NAME[k]}. ${cur?'<span class="cur">In office</span>, ':""}${y.replace(/(\d{4})–(?=\d)/g,"$1 to ").replace(/(\d{4})–/g,"since $1")}, ${p}${r?`<br>${RANK.replace("%n",r)}`:""}</small></div></header><p>${d}</p><p><b>Debated:</b> ${x}</p></article>`;
let pf="pres";
const FILT=[["now","In office now"],...SO.map(k=>[k,STYLES[k].n])];
function people(){$("filt").innerHTML=FILT.map(([k,n])=>`<button type="button" data-pf="${k}" aria-pressed="${k===pf}">${n}</button>`).join("");$("ppl").innerHTML=PEOPLE.filter(p=>pf==="now"?p[8]:STYLE_OF[p[1]]===pf).map(card).join("")}
$("filt").addEventListener("click",e=>{const b=e.target.closest("[data-pf]");if(b){pf=b.dataset.pf;people();$("filt").querySelector(`[data-pf=${pf}]`).focus({preventScroll:true})}});
people();$("checked").textContent=`Current leaders checked on ${CHECKED}.`;
const byId=ids=>ids.split(",").map(i=>PEOPLE.find(p=>p[0]===i));

/* ---------- Pictures beside the first screen ---------- */
const span=y=>{const m=y.match(/\d{4}/g).map(Number);return [m[0],/–$/.test(y)?2026:m.at(-1)]};
function line(ids){const p=byId(ids).map(x=>[x[2].replace(/^(Franklin D\.|Theodore|William Lyon) /,m=>({"Franklin D. ":"F. D. ","Theodore ":"T. ","William Lyon ":""})[m]),...span(x[3]),x[1]]).sort((a,b)=>a[1]-b[1]),a=p[0][1],b=Math.max(...p.map(x=>x[2])),X=v=>14+(v-a)/(b-a)*332;
 return `<svg class="map" viewBox="0 0 360 ${p.length*40+26}" role="img" aria-label="Timeline: ${p.map(x=>`${x[0]} ${x[1]} to ${x[2]}`).join(", ")}">${p.map((x,i)=>{const y=i*40,l=X(x[1]),r=Math.max(X(x[2]),l+5),right=l>190;return `<path d="M14 ${y+34}H346" stroke="var(--line)"/><rect x="${l}" y="${y+22}" width="${r-l}" height="12" fill="var(--act)"/><text x="${right?r:l}" y="${y+16}" text-anchor="${right?"end":"start"}">${x[0]}</text>`}).join("")}<text class="sm" x="14" y="${p.length*40+18}">${a}</text><text class="sm" x="346" y="${p.length*40+18}" text-anchor="end">${b}</text></svg>`}
const tri=(y,t,rows)=>`<text x="10" y="${y+16}">${t}</text>${rows.map(([x,w,n,c])=>`<g class="${c}"><rect x="${x}" y="${y+28}" width="${w}" height="38" rx="5" fill="var(--panel)" stroke="var(--mut)"/><text x="${x+w/2}" y="${y+52}" text-anchor="middle" style="font-size:13.5px">${n}</text></g>`).join("")}`;
const ar=(d)=>`<path class="ln v" d="${d}" marker-end="url(#at)"/>`;
const PIC={types:()=>`<svg class="map" viewBox="0 0 360 548" role="img" aria-label="Presidential: voters choose president and legislature separately. Parliamentary: voters choose parliament, which chooses the government. Semi-presidential: voters choose both, and the prime minister stands between them. One-party: the party chooses the leader. Absolute monarchy: the ruling family chooses the monarch."><defs><marker id="at" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--act)"/></marker></defs>
 ${tri(0,"Presidential",[[10,80,"Voters","vot"],[250,100,"President",""]])}<rect x="130" y="74" width="100" height="34" rx="5" fill="var(--panel)" stroke="var(--mut)"/><text x="180" y="96" text-anchor="middle" style="font-size:13.5px">Legislature</text>${ar("M90 47H246")}${ar("M50 66V91H126")}
 ${tri(128,"Parliamentary",[[10,80,"Voters","vot"],[130,90,"Parliament",""],[256,94,"Government",""]])}${ar("M90 175H126")}${ar("M220 175H252")}
 ${tri(230,"Semi-presidential",[[10,80,"Voters","vot"],[130,90,"President",""],[256,94,"Prime min.",""]])}<rect x="130" y="312" width="90" height="38" rx="5" fill="var(--panel)" stroke="var(--mut)"/><text x="175" y="336" text-anchor="middle" style="font-size:13.5px">Parliament</text>${ar("M90 277H126")}${ar("M220 277H252")}${ar("M50 296V331H126")}${ar("M220 331H303V300")}
 ${tri(362,"One-party state",[[10,110,"Ruling party",""],[256,94,"Leader",""]])}${ar("M120 409H252")}
 ${tri(456,"Absolute monarchy",[[10,110,"Royal family",""],[256,94,"Monarch",""]])}${ar("M120 503H252")}</svg>`,
votes:()=>`<h4>The same votes, counted two ways</h4>${bars([["Party A",42],["Party B",33],["Party C",25]])}<p class="fine">Votes, in percent. With fair shares, the seats look the same.</p>${bars([["Party A",61],["Party B",34],["Party C",5]])}<p class="fine">Seats out of 100 under first past the post, in a typical case. Made-up figures.</p>`};
const bars=r=>`<div class="bars">${r.map(([n,v])=>`<div><span>${n}</span><b>${v}</b><i><u style="width:${v}%"></u></i></div>`).join("")}</div>`;
const pic=p=>p.startsWith("map:")?mapBox(p.slice(4)):p.startsWith("line:")?`<div class="lab">${line(p.slice(5))}</div>`:`<div class="lab">${PIC[p]()}</div>`;

/* ---------- Activities ---------- */
const guess=(o,q)=>`<div class="lab">${q.map(([t,a,w],i)=>`<div class="g" data-a="${a}"><b>${t}</b><div class="o">${o.map((x,j)=>`<button type="button" data-g="${j}">${x}</button>`).join("")}</div><p hidden aria-live="polite">${w}</p></div>`).join("")}</div>`;
/* 100 districts. A, B and C have local strongholds. D is spread evenly. */
const seed=(i,k)=>{const x=Math.sin(i*12.9898+k*78.233)*43758.5453;return x-Math.floor(x)};
function count(v){const t=v.reduce((a,b)=>a+b,0)||1,s=v.map(x=>x/t*100),f=[0,0,0,0];for(let i=0;i<100;i++){const l=s.map((x,k)=>x*(k===3?1:.45+1.1*seed(i+1,k+1)));f[l.indexOf(Math.max(...l))]++}
 const in5=s.map(x=>x>=5?x:0),u=in5.reduce((a,b)=>a+b,0),raw=in5.map(x=>x/u*100),p=raw.map(Math.floor);let left=100-p.reduce((a,b)=>a+b,0);raw.map((x,k)=>[x-p[k],k]).sort((a,b)=>b[0]-a[0]).slice(0,left).forEach(x=>p[x[1]]++);return {s,f,p}}
const seatLab=()=>`<div class="lab">${[["A",35],["B",30],["C",20],["D",15]].map(([n,v],i)=>`<label for="sv${i}"><span>Party ${n}</span><output id="so${i}"></output></label><input type="range" id="sv${i}" min="1" max="60" value="${v}">`).join("")}<div id="sout"></div><p class="fine">Simplified model with made-up districts. The proportional count leaves out parties below 5%.</p></div>`;
function runSeats(){const r=count([0,1,2,3].map(i=>+$("sv"+i).value)),N="ABCD";r.s.forEach((x,i)=>$("so"+i).textContent=Math.round(x)+"% of votes");
 const side=a=>bars(a.map((v,i)=>["Party "+N[i],v])),top=Math.max(...r.f),w=N[r.f.indexOf(top)];
 $("sout").innerHTML=`<div class="two" style="gap:18px;margin-top:14px;grid-template-columns:repeat(2,minmax(0,1fr))"><div><h4>First past the post</h4>${side(r.f)}</div><div><h4>Proportional</h4>${side(r.p)}</div></div><p>${top>50?`Under first past the post, party ${w} governs alone with ${top} seats.`:"No party has a majority under first past the post."} ${Math.max(...r.p)>50?"The proportional count also gives one party a majority.":"Under the proportional count, parties must work together."}</p>`}
const lab=l=>l==="seats"?seatLab():typeof l==="string"?guess(LVL,ACTS.filter(a=>a[1][l.slice(4)]).map(a=>[a[0],a[1][l.slice(4)][0],a[1][l.slice(4)][1]])):guess(l.o,l.q);

/* ---------- Screens ---------- */
const btn=(t,d,c="")=>`<button type="button" class="lbtn ${c}" ${d}>${t}</button>`;
function home(){const n=nextL(),done=LESSONS.filter(passed).length,m=missed().length,F=st.finals.at(-1);
 return `<div class="lhome"><div><div class="lprog"><b>${done} of ${LESSONS.length} lessons passed</b><i><u style="width:${done/LESSONS.length*100}%"></u></i></div>
 <div class="lacts">${n>=0?btn(`${done||tried(LESSONS[n])?"Continue":"Start"}: ${LESSONS[n].t}`,`data-open="${n}"`,"pri"):""}${m?btn(`Review ${m} missed question${m>1?"s":""}`,"data-review"):""}</div>
 <div class="lfinal"><h4>Final test: 20 questions</h4><p>${F?`Last result: <b>${F.s} of ${F.of}</b>. Questions change each time.`:"At least one question from every lesson. Best taken after you have passed most of them."}</p>${btn(F?"Take it again":"Take the final test","data-final",n<0?"pri":"")}</div></div>
 <div>${GROUPS.map(([a,t],g)=>`<h4 class="lgrp">${t}</h4><ol class="llist">${LESSONS.map((l,i)=>[l,i]).slice(a,GROUPS[g+1]?.[0]).map(([l,i])=>`<li><button type="button" data-open="${i}" class="${passed(l)?"ok":""}"><span class="n">${i+1}</span><span><b>${l.t}</b><small>${l.sub}</small></span><em>${passed(l)?`Passed ${score(l)}/5`:tried(l)?`${score(l)}/5, try again`:st.seen[l.id]?"Quiz next":i===n?"Next":""}</em></button></li>`).join("")}</ol>`).join("")}</div></div>`}
const bar=(i,s)=>`<div class="ltop"><button type="button" class="lback" data-home>← All lessons</button><span>Lesson ${i+1} of ${LESSONS.length}</span></div><div class="lsteps">${[...LESSONS[i].steps.map(x=>x[0]),"Quiz"].map((x,j)=>`<button type="button" data-step="${j}" ${j===s?'aria-current="step"':""} class="${j<s?"past":""}">${x}</button>`).join("")}</div>`;
function lesson(i,s){const l=LESSONS[i],[,h,t,ids]=l.steps[s],txt=`<p class="lk">${l.t}</p><h3>${h}</h3>${t}`;
 const body=s===0?`<div class="two"><div>${txt}</div>${pic(l.pic)}</div>`:s===3?`<div class="two"><div>${txt}</div>${lab(l.lab)}</div>`:txt+(ids?`<div class="ppl">${byId(ids).map(card).join("")}</div>`:"");
 const src=s===3?`<p class="fine">Sources: ${l.src.map(k=>S[k]).map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("; ")}</p>`:"";
 return bar(i,s)+`<div class="lbody">${body}</div><div class="lnav">${s?btn("Back",`data-step="${s-1}"`):""}${btn(s===3?"Take the quiz":`Next: ${l.steps[s+1][0].toLowerCase()}`,`data-step="${s+1}"`,"pri")}</div>${src}`}
function startRun(k,ids){st.run={k,at:0,qs:ids.map(id=>({id,o:shuffle([0,1,2]),p:null}))};st.cur={k:"quiz"};save();draw(true)}
function quiz(){const r=st.run,i=r.k>=0?r.k:-1,name=r.k==="final"?"Final test":"Review of missed questions";
 const top=i>=0?bar(i,4):`<div class="ltop"><button type="button" class="lback" data-home>← All lessons</button><span>${name}</span></div>`;
 if(r.at>=r.qs.length)return top+result(r,i);
 const x=r.qs[r.at],q=Q[x.id],done=x.p!==null,ok=x.p===0;
 return top+`<div class="lbody"><p class="lk">Question ${r.at+1} of ${r.qs.length}</p><h3>${q.q}</h3><div class="lopts">${x.o.map(o=>`<button type="button" data-ans="${o}" ${done?"disabled":""} class="${done?o===0?"right":o===x.p?"wrong":"":""}">${q.o[o]}${done&&o===0?"<em>Correct answer</em>":done&&o===x.p?"<em>Your answer</em>":""}</button>`).join("")}</div>
 <div aria-live="polite">${done?`<div class="lwhy ${ok?"ok":""}"><b>${ok?"Correct":"Not quite"}</b><p>${q.why}</p></div>`:""}</div></div>${done?`<div class="lnav">${btn(r.at+1<r.qs.length?"Next question":"See my result","data-qnext","pri")}</div>`:""}`}
function result(r,i){const s=r.qs.filter(x=>x.p===0).length,of=r.qs.length,bad=r.qs.filter(x=>x.p!==0);
 if(i>=0){const l=LESSONS[i],ok=s>=PASS,last=i===LESSONS.length-1;return `<div class="lbody"><p class="lk">${l.t}</p><h3>${s} of ${of}. ${ok?"Lesson passed":"Four are needed to pass"}</h3><p class="lkey"><b>Remember:</b> ${l.key}</p>${bad.length?`<h4>Worth another look</h4><ul>${bad.map(x=>`<li>${Q[x.id].q} <b>${Q[x.id].o[0]}</b></li>`).join("")}</ul>`:""}</div><div class="lnav">${btn(ok?"Quiz again":"Read it again",ok?`data-quiz="${i}"`:'data-step="0"')}${ok?last?btn("Take the final test","data-final","pri"):btn(`Next: ${LESSONS[i+1].t}`,`data-open="${i+1}"`,"pri"):btn("Try the quiz again",`data-quiz="${i}"`,"pri")}</div>`}
 const weak=[...new Set(bad.map(x=>Q[x.id].l))].sort((a,b)=>a-b);
 return `<div class="lbody"><h3>${s} of ${of} correct${r.k==="final"&&s/of<.8?". Below 80%, so revisit the lessons listed here":""}</h3>${weak.length?`<h4>Lessons to revisit</h4><div class="lacts col">${weak.map(w=>btn(`${w+1}. ${LESSONS[w].t}`,`data-open="${w}"`)).join("")}</div>`:"<p>Nothing to revisit.</p>"}</div><div class="lnav">${btn("All lessons","data-home","pri")}</div>`}
function draw(scroll){const c=st.cur;
 if(c&&c.k==="quiz"&&st.run)box.innerHTML=quiz();
 else if(c&&LESSONS[c.l]){box.innerHTML=lesson(c.l,c.s);if($("sout"))runSeats()}
 else box.innerHTML=home();
 if(scroll){const y=box.getBoundingClientRect().top;if(y<0||y>innerHeight*.5)box.scrollIntoView({block:"start",behavior:"instant"});const h=box.querySelector("h3");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}}
/* 20 questions: one from each lesson, the rest from random lessons */
const quizIds=i=>shuffle(LESSONS[i].q.map(q=>q[0]));
const finalIds=()=>{const p=LESSONS.map((l,i)=>quizIds(i)),extra=LESSONS.flatMap(l=>(l.x||[]).map(q=>q[0]));return shuffle([...p.map(x=>x[0]),...shuffle([...p.flatMap(x=>x.slice(1)),...extra]).slice(0,20-p.length)])};
function act(b){const d=b.dataset;
 if(d.g!==undefined){const g=b.closest(".g"),a=g.dataset.a;g.querySelectorAll("button").forEach(x=>{x.disabled=true;if(x.dataset.g===a)x.className="right";else if(x===b)x.className="wrong"});const p=g.querySelector("p");p.hidden=false}
 else if("home" in d){st.cur=null;save();draw(true)}
 else if(d.open!==undefined){st.cur={l:+d.open,s:0};save();draw(true)}
 else if(d.step!==undefined){const l=st.cur.k==="quiz"?st.run.k:st.cur.l,s=+d.step;
  if(s===4){if(st.cur.k==="quiz")return;st.seen[LESSONS[l].id]=1;startRun(l,quizIds(l))}else{st.cur={l,s};save();draw(true)}}
 else if(d.quiz!==undefined)startRun(+d.quiz,quizIds(+d.quiz));
 else if("review" in d)startRun("review",shuffle(missed()).slice(0,20));
 else if("final" in d)startRun("final",finalIds());
 else if(d.ans!==undefined){const x=st.run.qs[st.run.at];if(x.p!==null)return;x.p=+d.ans;st.a[x.id]=[x.p===0?1:0,Date.now()];save();draw();box.querySelector("[data-qnext]")?.focus({preventScroll:true});box.querySelector(".lwhy")?.scrollIntoView({block:"nearest"})}
 else if("qnext" in d){const r=st.run;r.at++;if(r.at===r.qs.length&&r.k==="final")st.finals=[...st.finals,{t:Date.now(),s:r.qs.filter(x=>x.p===0).length,of:r.qs.length}].slice(-30);save();draw(true)}}
box.addEventListener("click",e=>{const b=e.target.closest("button");if(b&&!b.disabled)act(b)});
box.addEventListener("input",e=>{if(e.target.id.startsWith("sv"))runSeats()});
draw();
}
