/* Draws the lessons, formula sheet and practice, and remembers progress in this browser (key mathSci).
   The saved shape matches the other lesson pages, so the website merges it across devices the same way. */
{
const box=document.getElementById("app"),KEY="mathSci",PASS=3,GR=[5,6,7,8,9,10,11,12];
const ALL=[...MATH.map(l=>[...l,"M"]),...SCIENCE.map(l=>[...l,"S"])].map(([id,g,t,sub,pic,idea,work,key,fx,q,s])=>({id,g,t,sub,pic,idea,work,key,fx:fx?fx.split(" "):[],q,s}));
const BY={},Q={},FX={};ALL.forEach(l=>{BY[l.id]=l;l.q.forEach((q,i)=>Q[l.id+"-"+(i+1)]={q:q[0],o:q[1],why:q[2],l:l.id})});FORMULAS.forEach(f=>FX[f[0]]=f);
const NAME={M:"Math",S:"Science"},CO={M:"var(--a)",S:"var(--b)"},of=(g,s)=>ALL.filter(l=>l.g===g&&(!s||l.s===s)),ids=l=>l.q.map((_,i)=>l.id+"-"+(i+1));
/* st: a = latest answer per question, or per formula as f:id [1 right / 0 wrong, time], seen = lessons read to the end, finals = grade and level checks, cur = open screen, run = quiz in progress, g = grade shown, u = last change */
let st={v:1,a:{},seen:{},finals:[],cur:null,run:null,g:5,u:0};
try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.v===1)st={...st,...x}}catch{}
const save=()=>{st.u=Date.now();try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const score=l=>ids(l).filter(k=>st.a[k]?.[0]).length,tried=l=>ids(l).some(k=>st.a[k]),passed=l=>score(l)>=PASS;
const missed=()=>Object.keys(Q).filter(k=>st.a[k]&&!st.a[k][0]);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);

/* ---------- Setting formulas ---------- */
const ROMAN=new Set("sin cos tan log ln lim sum old new of and or rad out net sum def".split(" "));
function math(s){s=s.replace(/[A-Za-z]+/g,w=>w.length<4&&!ROMAN.has(w)?`<i>${w}</i>`:w);let p;
 const one=/(\^|_|√)?\{([^{}|]*)(?:\|([^{}|]*))?\}/;while(s!==p){p=s;s=s.replace(one,(_,k,a,b)=>b!==undefined?`${k==="√"?"√":""}<span class="fr"><span>${a}</span><span>${b}</span></span>`:k==="^"?`<sup>${a}</sup>`:k==="_"?`<sub>${a}</sub>`:k==="√"?`<span class="rt">√<span>${a}</span></span>`:a)}
 return s.replace(/\^((?:<i>\w+<\/i>)|[\w+−])/g,"<sup>$1</sup>").replace(/_((?:<i>\w+<\/i>)|\w)/g,"<sub>$1</sub>")}
const fm=s=>`<div class="fm">${s.split(/, (?![^(]*\))/).map(x=>`<span>${math(x)}</span>`).join("")}</div>`;
/* running text: [[formula]], simple fractions, powers */
const tx=s=>s.split(/(\[\[.*?\]\])/).map(p=>p.startsWith("[[")?`<span class="m">${math(p.slice(2,-2))}</span>`:p.replace(/(?<![\d./])(\d{1,2})\/(\d{1,2})(?![\d/])/g,'<span class="fr"><span>$1</span><span>$2</span></span>').replace(/\^\(([^)]*)\)|\^([−\d.a-z]+)/g,(_,a,b)=>`<sup>${a??b}</sup>`).replace(/log_b/g,"log<sub>b</sub>")).join("");
const paras=s=>tx(s).split("¶").map(p=>`<p>${p}</p>`).join("");

/* ---------- Drawing with sliders ---------- */
let pic=null;
function lab(p){pic={n:p[0],v:{...p[1]},s:p[2]};return `<div class="lab"><div id="pic"></div><p class="say" id="say" aria-live="polite"></p>${p[2].map(([k,t,lo,hi,step])=>Array.isArray(lo)?`<div role="group" aria-label="${t}" class="pick">${lo.map((o,i)=>`<button type="button" data-pk="${k}" data-v="${i}">${o}</button>`).join("")}</div>`:`<label for="sl-${k}">${t}<output id="o-${k}"></output></label><input type="range" id="sl-${k}" data-k="${k}" min="${lo}" max="${hi}" step="${step}" value="${p[1][k]}">`).join("")}</div>`}
function drawPic(){if(!pic||!document.getElementById("pic"))return;const [svg,h,label,say]=PIC[pic.n](pic.v);document.getElementById("pic").innerHTML=`<svg viewBox="0 0 360 ${h}" role="img" aria-label="${esc(label)}">${svg}</svg>`;document.getElementById("say").innerHTML=say;
 pic.s.forEach(([k])=>{const o=document.getElementById("o-"+k);if(o)o.textContent=String(pic.v[k]).replace("-","−")});box.querySelectorAll("[data-pk]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.v===pic.v[b.dataset.pk]))}

/* ---------- Learn ---------- */
const btn=(t,d,c="")=>`<button type="button" class="lbtn ${c}" ${d}>${t}</button>`;
const lastF=k=>st.finals.filter(x=>x.k===k).at(-1);
function home(){const g=st.g,ls=of(g),nx=ls.find(l=>!passed(l)),m=missed().length,lv=lastF("level"),gf=lastF("g"+g),any=Object.keys(st.a).length;
 const list=s=>{const l=of(g,s);return `<section style="--c:${CO[s]}"><div class="subj"><h3>${NAME[s]}</h3><span>${l.filter(passed).length} of ${l.length} passed</span></div><ol class="llist">${l.map((x,i)=>`<li><button type="button" data-open="${x.id}" class="${passed(x)?"ok":""}"><span class="n">${i+1}</span><span><b>${x.t}</b><small>${x.sub}</small></span><em>${passed(x)?`Passed ${score(x)}/4`:tried(x)?`${score(x)}/4, try again`:st.seen[x.id]?"Quiz next":x===nx?"Next":""}</em></button></li>`).join("")}</ol></section>`};
 const check=btn(any?"Take the level check":"Find my level",'data-level="1"',any?"":"pri");
 return `${any&&!lv||lv?"":`<div class="start"><p><b>Not sure where to start?</b> Answer 16 questions, two from each grade. You get a suggested grade in about five minutes.</p>${check}</div>`}
 <h2>Choose a grade</h2><p class="lede">${ALL.filter(passed).length} of ${ALL.length} lessons passed${lv?`. Your last level check suggested grade ${lv.r}`:""}.</p>
 <div class="grades">${GR.map(x=>{const l=of(x),d=l.filter(passed).length;return `<button type="button" data-grade="${x}" aria-pressed="${x===g}" aria-label="Grade ${x}, ${d} of ${l.length} lessons passed">Grade<b>${x}</b><i><u style="width:${d/l.length*100}%"></u></i></button>`}).join("")}</div>
 <div class="two">${list("M")}${list("S")}</div>
 <div class="start" style="margin:26px 0 0"><p><b>Grade ${g} check:</b> 10 mixed questions. ${gf?`Last result ${gf.s} of ${gf.of}.`:"Score 8 or more and you can move on, even without reading every lesson."}</p>${btn("Take the grade check",`data-gcheck="${g}"`,nx?"":"pri")}</div>
 <div class="lnav">${nx?btn(`${ls.some(tried)?"Continue":"Start"}: ${nx.t}`,`data-open="${nx.id}"`,"pri"):g<12?btn(`Go to grade ${g+1}`,`data-grade="${g+1}"`,"pri"):""}${m?btn(`Review ${m} missed question${m>1?"s":""}`,"data-review"):""}${any?check:""}</div>
 <p class="fine">Grades follow the Ontario curriculum as a guide. Other places teach some topics a year earlier or later.</p>`}
const O="Ontario curriculum: ",OS="OpenStax textbook: ";
const SRC={M:g=>g<9?[[O+"math, grades 1 to 8","https://www.dcp.edu.gov.on.ca/en/curriculum/elementary-mathematics/grades/g7-math/strands"],[OS+"Prealgebra","https://openstax.org/details/books/prealgebra-2e"]]:g<11?[[O+"secondary math","https://www.dcp.edu.gov.on.ca/en/curriculum/secondary-mathematics"],[OS+"Precalculus","https://openstax.org/details/books/precalculus-2e"]]:[[O+"math, grades 11 and 12 (PDF)","https://www.edu.gov.on.ca/fre/curriculum/secondary/math1112currb.pdf"],[OS+"Precalculus","https://openstax.org/details/books/precalculus-2e"],[OS+"Calculus","https://openstax.org/details/books/calculus-volume-1"]],
S:(g,s="")=>[g<9?[O+"science, grades 1 to 8 (2007 edition, PDF)","https://www.edu.gov.on.ca/eng/curriculum/elementary/scientec18currb.pdf"]:g<11?[O+"secondary science","https://www.dcp.edu.gov.on.ca/en/curriculum/secondary-science"]:[O+"science, grades 11 and 12 (PDF)","https://www.edu.gov.on.ca/eng/curriculum/secondary/2009science11_12.pdf"],...(/^Bio/.test(s)?[[OS+"Biology","https://openstax.org/details/books/biology-2e"]]:/^Chem/.test(s)?[[OS+"Chemistry","https://openstax.org/details/books/chemistry-2e"]]:/^Phys/.test(s)?[["OpenStax: physics","https://openstax.org/k12/physics"],["NIST: physical constants (PDF)","https://physics.nist.gov/cuu/pdf/wallet_2022.pdf"]]:[["OpenStax: science","https://openstax.org/subjects/science"]])]};
const STEPS=["The idea","Worked example","Quiz"];
const bar=(l,s)=>`<div class="ltop"><button type="button" class="lback" data-home>← Grade ${l.g}</button><span>Grade ${l.g} ${NAME[l.s].toLowerCase()}</span></div><div class="lsteps" style="--c:${CO[l.s]}">${STEPS.map((x,j)=>`<button type="button" data-step="${j}" ${j===s?'aria-current="step"':""} class="${j<s?"past":""}">${x}</button>`).join("")}</div>`;
const fcard=(f,x="")=>`<article class="fx" style="--c:${CO[f[2]]}"><h4>${f[4]}</h4>${x?`<small>Grade ${f[1]} ${NAME[f[2]].toLowerCase()}${st.a["f:"+f[0]]?.[0]?", practised":""}</small>`:""}${fm(f[5])}<p>${tx(f[6])}</p><div class="lnav">${f.length>7?btn("Practise",`data-fp="${f[0]}"`):""}${x&&HOME[f[0]]?btn("Lesson",`data-open="${HOME[f[0]]}"`):""}</div></article>`;
const HOME={};ALL.forEach(l=>l.fx.forEach(f=>HOME[f]??=l.id));
function lesson(l,s){
 if(s===0)return bar(l,0)+`<div class="lbody two"><div><p class="lk">${l.sub}</p><h3>${l.t}</h3>${paras(l.idea)}</div>${lab(l.pic)}</div><div class="lnav">${btn("Next: worked example",'data-step="1"',"pri")}</div>`;
 const parts=tx(l.work).split("|"),p2=PIC2[l.id],calc=/[?.]$/.test(parts[0])||parts.length>2;
 const side=(p2?lab(p2):"")+l.fx.map(f=>fcard(FX[f])).join("");
 return bar(l,1)+`<div class="lbody ${side?"two":""}"><div><p class="lk">${l.t}</p><h3>Work through it</h3><ol class="work">${parts.map((x,i)=>`<li class="${i===0&&calc?"ask":""}"><span>${x}</span></li>`).join("")}</ol><p class="key"><b>Remember:</b> ${tx(l.key)}</p><div class="lnav">${btn("Back",'data-step="0"')}${btn("Take the quiz",'data-step="2"',"pri")}</div></div>${side?`<div>${side}</div>`:""}</div>
 <p class="fine">Read more: ${SRC[l.s](l.g,l.sub).map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("; ")}</p>`}

/* ---------- Quizzes ---------- */
function startRun(k,q){st.run={k,at:0,qs:q.map(id=>({id,o:shuffle([0,1,2]),p:null}))};st.cur={k:"quiz"};save();draw(true)}
const runName=k=>k==="level"?"Level check":k==="review"?"Missed questions":k[0]==="g"&&!BY[k]?`Grade ${k.slice(1)} check`:"";
function quiz(){const r=st.run,l=BY[r.k];r.qs=r.qs.filter(x=>Q[x.id]);
 const top=l?bar(l,2):`<div class="ltop"><button type="button" class="lback" data-home>← All lessons</button><span>${runName(r.k)}</span></div>`;
 if(r.at>=r.qs.length)return top+result(r,l);
 const x=r.qs[r.at],q=Q[x.id],done=x.p!==null,ok=x.p===0;
 return top+`<div class="lbody"><p class="lk">Question ${r.at+1} of ${r.qs.length}</p><h3>${tx(q.q)}</h3><div class="lopts">${x.o.map(o=>`<button type="button" data-ans="${o}" ${done?"disabled":""} class="${done?o===0?"right":o===x.p?"wrong":"":""}">${tx(q.o[o])}${done&&o===0?"<em>Correct answer</em>":done&&o===x.p?"<em>Your answer</em>":""}</button>`).join("")}</div>
 <div aria-live="polite">${done?`<div class="lwhy ${ok?"ok":""}"><b>${ok?"Correct":"Not quite"}</b><p>${tx(q.why)}</p></div>`:""}</div></div><div class="lnav">${done?btn(r.at+1<r.qs.length?"Next question":"See my result","data-qnext","pri"):l?"":btn("I don't know this",'data-ans="9"')}</div>`}
/* the level check suggests the first grade where an answer was missed */
const suggest=r=>GR.find(g=>r.qs.some(x=>BY[Q[x.id].l].g===g&&x.p!==0))||12;
function result(r,l){const s=r.qs.filter(x=>x.p===0).length,n=r.qs.length,bad=r.qs.filter(x=>x.p!==0);
 if(l){const ok=s>=PASS,i=of(l.g),nx=i[i.indexOf(l)+1];return `<div class="lbody"><p class="lk">${l.t}</p><h3>${s} of ${n}. ${ok?"Lesson passed":"Three are needed to pass"}</h3><p class="key"><b>Remember:</b> ${tx(l.key)}</p>${bad.length?`<h4 style="margin-top:18px">Worth another look</h4><ul>${bad.map(x=>`<li>${tx(Q[x.id].q)} <b>${tx(Q[x.id].o[0])}</b></li>`).join("")}</ul>`:""}</div><div class="lnav">${l.fx.some(f=>FX[f].length>7)?btn("Practise the formulas",`data-fp="${l.fx.find(f=>FX[f].length>7)}"`):""}${ok?nx?btn(`Next: ${nx.t}`,`data-open="${nx.id}"`,"pri"):btn(`Take the grade ${l.g} check`,`data-gcheck="${l.g}"`,"pri"):btn("Read it again",'data-step="0"')+btn("Try the quiz again",`data-quiz="${l.id}"`,"pri")}</div>`}
 const weak=[...new Set(bad.map(x=>Q[x.id].l))].map(k=>BY[k]).sort((a,b)=>a.g-b.g),lv=r.k==="level",g=lv?suggest(r):+r.k.slice(1);
 const head=lv?`${s} of ${n}. Start with grade ${g}`:r.k==="review"?`${s} of ${n} correct`:s/n>=.8?`${s} of ${n}. You know grade ${g} well`:`${s} of ${n}. Read the lessons listed here first`;
 return `<div class="lbody"><h3>${head}</h3>${lv?"<p>This is the first grade where you missed a question. It is a rough guide from two questions a grade, so move up or down as you like.</p>":""}${weak.length?`<h4>Lessons that will help</h4><div class="lnav col">${weak.map(w=>btn(`Grade ${w.g}: ${w.t}`,`data-open="${w.id}"`)).join("")}</div>`:"<p>Nothing to revisit.</p>"}</div><div class="lnav">${lv?btn(`Go to grade ${g}`,`data-grade="${g}"`,"pri"):r.k!=="review"&&s/n>=.8&&g<12?btn(`Go to grade ${g+1}`,`data-grade="${g+1}"`,"pri"):btn("All lessons","data-home","pri")}</div>`}

/* ---------- Formula sheet ---------- */
let fs={q:"",s:"",g:""},pr={s:"",g:"",f:null},prob=null;
const opt=(v,t,c)=>`<option value="${v}" ${String(v)===String(c)?"selected":""}>${t}</option>`;
const pickS=(id,c)=>`<label for="${id}">Subject<select id="${id}">${opt("","Both",c)}${opt("M","Math",c)}${opt("S","Science",c)}</select></label>`,pickG=(id,c)=>`<label for="${id}">Grade<select id="${id}">${opt("","All grades",c)}${GR.map(g=>opt(g,"Grade "+g,c)).join("")}</select></label>`;
const sheet=()=>`<h2>All ${FORMULAS.length} formulas</h2><p class="lede">Search by name, topic or letter. Practise gives you a problem with new numbers.</p><div class="tools"><label for="fq">Search<input id="fq" type="search" value="${esc(fs.q)}" placeholder="circle, speed, energy" autocomplete="off"></label>${pickS("fs-s",fs.s)}${pickG("fs-g",fs.g)}</div><div id="flist"></div>`;
function drawList(){const w=fs.q.toLowerCase().trim().split(/\s+/).filter(Boolean),L=FORMULAS.filter(f=>(!fs.s||f[2]===fs.s)&&(!fs.g||f[1]===+fs.g)&&w.every(x=>(f[4]+" "+f[3]+" "+f[6]+" "+NAME[f[2]]+" "+(x.length<3||/=/.test(x)?f[5].replace(/[{}]/g,"").toLowerCase():"")).toLowerCase().includes(x)));
 const T=[...new Set(L.map(f=>f[2]+f[3]))];document.getElementById("flist").innerHTML=T.length?T.map(t=>`<h3 class="topic">${t.slice(1)}</h3><div class="cards">${L.filter(f=>f[2]+f[3]===t).map(f=>fcard(f,1)).join("")}</div>`).join(""):"<p>No formula matches. Try a shorter word, or choose all grades.</p>"}

/* ---------- Practice: a new problem each time ---------- */
const nice=v=>{if(v===0)return "0";const a=Math.abs(v);if(a>=1e6||a<1e-3){const e=Math.floor(Math.log10(a));return `${+(v/10**e).toPrecision(3)} × 10<sup>${String(e).replace("-","−")}</sup>`.replace("-","−")}return (a>=100?+v.toFixed(2):+v.toPrecision(4)).toLocaleString("en-US",{maximumFractionDigits:6}).replace("-","−")};
const pool=()=>pr.f?[FX[pr.f]]:FORMULAS.filter(f=>f.length>7&&(!pr.s||f[2]===pr.s)&&(!pr.g||f[1]===+pr.g));
const plug=(s,v)=>s.replace(/#([a-zA-Z])/g,(_,k)=>String(v[k])).replace(/(^|[^\d.])1(?=x)/g,"$1");
function newProb(){const P=pool();if(!P.length){prob=null;return}
 /* formulas not yet answered right come up three times as often */
 const bag=P.flatMap(f=>st.a["f:"+f[0]]?.[0]?[f]:[f,f,f]).filter(f=>P.length<2||f[0]!==prob?.id);const f=bag[Math.random()*bag.length|0],ps=f.slice(7),p=ps[Math.random()*ps.length|0];
 let v={};for(const k in p[0]){const [a,b,s]=p[0][k];v[k]=+(a+Math.round(Math.random()*(b-a)/s)*s).toFixed(4)}if(p[5])v={...v,...p[5](v)};
 prob={id:f[0],q:plug(p[1],v),ans:p[2](v),unit:p[3],work:plug(p[4],v),said:null,ok:null,help:false}}
function read(s){s=s.trim().toLowerCase().replace(/[−–]/g,"-").replace(/[,\s$]/g,"").replace(/(?:x|×|\*)10\^?\(?(-?\d+)\)?/,"e$1");let m=s.match(/^(-?[\d.]+)\/([\d.]+)$/);if(m)return m[1]/m[2];m=s.match(/^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/);return m?+m[0]:NaN}
const right=(x,a)=>{const exact=Math.abs(a*100-Math.round(a*100))<1e-7&&Math.abs(a)<1000;return Math.abs(x-a)<=(exact?.0051:Math.abs(a)*.01+1e-12)};
function practice(){if(!prob)newProb();const P=pool(),done=P.filter(f=>st.a["f:"+f[0]]?.[0]).length,f=prob&&FX[prob.id];
 return `<h2>Practice problems</h2><p class="lede">${pr.f?`Only ${FX[pr.f][4].toLowerCase().replace("newton","Newton").replace("ohm","Ohm").replace("hardy-weinberg","Hardy-Weinberg")}.`:`${done} of ${P.length} formulas in this set answered correctly at last try.`} New numbers every time. A calculator is fine.</p>
 <div class="tools p">${pr.f?btn("Practise all formulas","data-allp"):pickS("pr-s",pr.s)+pickG("pr-g",pr.g)}</div>
 ${prob?`<div class="two" style="margin-top:8px"><div><p class="lk">Grade ${f[1]}: ${f[4]}</p><p class="q">${tx(prob.q)}</p>
 <form id="pf" class="ans"><label for="pa">Your answer${prob.unit?`, in ${prob.unit==="$"?"dollars":prob.unit}`:""}<input id="pa" autocomplete="off" ${prob.ok!==null?"readonly":""} value="${esc(prob.said??"")}"></label>${prob.ok===null?`<button class="lbtn pri">Check</button>`:""}</form>
 <div aria-live="polite">${prob.err?`<p class="fine">Type a number, such as 12.5, 3/4 or 2e-7.</p>`:""}${prob.ok!==null?`<div class="lwhy ${prob.ok?"ok":""}"><b>${prob.ok?"Correct":prob.said===null?"Here is how":"Not quite"}</b><p>${tx(prob.work)} = <b>${prob.unit==="$"?"$":""}${nice(prob.ans)}${prob.unit&&prob.unit!=="$"?" "+prob.unit:""}</b></p></div>`:""}</div>
 <div class="lnav">${prob.ok!==null?btn("Next problem","data-pnext","pri"):(prob.help?"":btn("Show the formula","data-phelp"))+btn("Show the answer","data-pshow")}</div></div>
 <div>${prob.help||prob.ok!==null?`<article class="fx"><h4>${f[4]}</h4>${fm(f[5])}<p>${tx(f[6])}</p>${HOME[f[0]]?`<div class="lnav">${btn("Open the lesson",`data-open="${HOME[f[0]]}"`)}</div>`:""}</article>`:""}</div></div>`:"<p>No practice problems for this choice.</p>"}`}

/* ---------- Screens ---------- */
let view="learn";const VIEWS=["learn","formulas","practice"];
function draw(scroll){pic=null;const c=st.cur;
 document.querySelectorAll("#views button").forEach(b=>b.dataset.view===view?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
 if(view==="formulas"){box.innerHTML=sheet();drawList()}
 else if(view==="practice")box.innerHTML=practice();
 else if(c&&c.k==="quiz"&&st.run)box.innerHTML=quiz();
 else if(c&&BY[c.l])box.innerHTML=lesson(BY[c.l],c.s===1?1:0);
 else box.innerHTML=home();
 drawPic();
 if(scroll){const y=box.getBoundingClientRect().top;if(y<0||y>innerHeight*.5)box.scrollIntoView({block:"start",behavior:"instant"});const h=box.querySelector("h2,h3");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}}
function go(v,scroll){view=v;if(location.hash!=="#"+v&&!(v==="learn"&&!location.hash))location.hash=v;draw(scroll)}
addEventListener("hashchange",()=>{const v=location.hash.slice(1);if(VIEWS.includes(v)&&v!==view){view=v;draw(true)}});
const pickIds=l=>shuffle(ids(l));
function gradeIds(g){const p=shuffle(of(g)).map(pickIds);return shuffle([...p.map(x=>x[0]),...shuffle(p.flatMap(x=>x.slice(1)))].slice(0,10))}
const levelIds=()=>GR.flatMap(g=>["M","S"].map(s=>pickIds(shuffle(of(g,s))[0])[0]));
function finish(ok){prob.ok=ok;st.a["f:"+prob.id]=[ok?1:0,Date.now()];save();draw();box.querySelector("[data-pnext]")?.focus({preventScroll:true});box.querySelector(".lwhy")?.scrollIntoView({block:"nearest"})}
function act(b){const d=b.dataset;
 if(d.view){if(d.view==="learn"&&view==="learn"){st.cur=null;save()}if(d.view==="practice"&&pr.f){pr.f=null;prob=null}go(d.view)}
 else if(d.pk){pic.v[d.pk]=+d.v;drawPic()}
 else if("home" in d){const l=BY[st.cur?.l]||BY[st.run?.k];if(l)st.g=l.g;st.cur=null;save();go("learn",true)}
 else if(d.grade){st.g=+d.grade;const was=st.cur;st.cur=null;save();draw(!!was);if(!was)box.querySelector(`[data-grade="${d.grade}"]`)?.focus({preventScroll:true})}
 else if(d.open){st.cur={l:d.open,s:0};st.g=BY[d.open].g;save();go("learn",true)}
 else if(d.step!==undefined){const l=st.cur.k==="quiz"?st.run.k:st.cur.l,s=+d.step;if(s===2){if(st.cur.k==="quiz")return;st.seen[l]=1;startRun(l,pickIds(BY[l]))}else{st.cur={l,s};save();draw(true)}}
 else if(d.quiz)startRun(d.quiz,pickIds(BY[d.quiz]));
 else if(d.level)startRun("level",levelIds());
 else if(d.gcheck)startRun("g"+d.gcheck,gradeIds(+d.gcheck));
 else if("review" in d)startRun("review",shuffle(missed()).slice(0,20));
 else if(d.ans!==undefined){const x=st.run.qs[st.run.at];if(x.p!==null)return;x.p=+d.ans;st.a[x.id]=[x.p===0?1:0,Date.now()];save();draw();box.querySelector("[data-qnext]")?.focus({preventScroll:true});box.querySelector(".lwhy")?.scrollIntoView({block:"nearest"})}
 else if("qnext" in d){const r=st.run;r.at++;if(r.at===r.qs.length&&!BY[r.k]&&r.k!=="review"){const e={t:Date.now(),k:r.k,s:r.qs.filter(x=>x.p===0).length,of:r.qs.length};if(r.k==="level")e.r=suggest(r);st.finals=[...st.finals,e].slice(-30)}save();draw(true)}
 else if(d.fp){pr.f=d.fp;prob=null;go("practice",true)}
 else if("allp" in d){pr.f=null;prob=null;draw(true)}
 else if("phelp" in d){prob.help=true;prob.said=document.getElementById("pa").value;draw();document.getElementById("pa").focus()}
 else if("pshow" in d){prob.said=null;finish(false)}
 else if("pnext" in d){newProb();draw();document.getElementById("pa").focus()}}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(b&&!b.disabled&&b.type==="button"||b?.dataset.view)act(b)});
box.addEventListener("input",e=>{const t=e.target;if(t.dataset.k){pic.v[t.dataset.k]=+t.value;drawPic()}else if(t.id==="fq"){fs.q=t.value;drawList()}});
box.addEventListener("change",e=>{const t=e.target;if(t.id==="fs-s"||t.id==="fs-g"){fs[t.id.at(-1)]=t.value;drawList()}else if(t.id==="pr-s"||t.id==="pr-g"){pr[t.id.at(-1)]=t.value;prob=null;draw();document.getElementById(t.id).focus()}});
box.addEventListener("submit",e=>{e.preventDefault();if(prob.ok!==null)return;const s=document.getElementById("pa").value,x=read(s);prob.said=s;prob.err=Number.isNaN(x);if(prob.err){draw();document.getElementById("pa").focus();return}finish(right(x,prob.ans))});
if(VIEWS.includes(location.hash.slice(1)))view=location.hash.slice(1);
draw();
/* a new version of the page keeps the problem that is being worked on */
window.claude?.hot?.snapshot(()=>({fs,pr,prob,said:document.getElementById("pa")?.value}));
window.claude?.hot?.ready?.(d=>{if(d?.fs){fs=d.fs;pr=d.pr;prob=d.prob;if(prob&&prob.ok===null)prob.said=d.said??null;draw()}});
}
