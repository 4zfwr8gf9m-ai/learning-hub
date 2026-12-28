/* Focus lessons: draws lessons.js, runs the quizzes and remembers progress in this browser (key peLearn). */
{
const box=document.getElementById("learnbox"),KEY="peLearn",STEPS=["The layer","The parts","The use","The design","Quiz"],PASS=4;
const Q={};LESSONS.forEach((l,i)=>l.q.forEach(q=>Q[q[0]]={id:q[0],q:q[1],o:q[2],why:q[3],l:i}));
/* st: a = latest answer per question [1 right / 0 wrong, time], seen = lessons read to the end, finals = final tests, cur = open screen, run = quiz in progress, u = last change */
let st={v:1,a:{},seen:{},finals:[],cur:null,run:null,u:0};
try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.v===1)st={...st,...x}}catch{}
const save=()=>{st.u=Date.now();try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const score=l=>l.q.filter(q=>st.a[q[0]]?.[0]).length,tried=l=>l.q.some(q=>st.a[q[0]]),passed=l=>score(l)>=PASS;
const missed=()=>Object.keys(Q).filter(k=>st.a[k]&&!st.a[k][0]);
const nextL=()=>LESSONS.findIndex(l=>!passed(l));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const f=(n,d=0)=>n.toLocaleString("en-US",{maximumFractionDigits:d,minimumFractionDigits:d});

/* ---------- Pictures ---------- */
const SLABS=[["control","Control board","var(--em)"],["gate","Gate driver board","var(--em)"],["link","DC link and busbar","var(--pas)"],["chip","Chips","var(--act)"],["module","Power module","var(--pas)"],["cool","Cooling","var(--mec)"],["safe","Housing and filter","var(--mec)"]];
function stack(on,tap){return `<svg class="lpic" viewBox="0 0 360 372" role="group" aria-label="The seven layers of an inverter, pulled apart">${SLABS.map(([id,n,c],i)=>{
 const y=8+i*50,o=!on||on===id,chip=id==="chip",L=LESSONS.findIndex(l=>l.id===id);
 const slab=(x,w,yy,h)=>`<path d="M${x} ${yy+22}l${w*.5} -20l${w*.5} 20l${-w*.5} 20z" fill="${c}"/><path d="M${x} ${yy+22}l${w*.5} 20v${h}l${-w*.5} -20z" fill="${c}" style="filter:brightness(.72)"/><path d="M${x+w} ${yy+22}l${-w*.5} 20v${h}l${w*.5} -20z" fill="${c}" style="filter:brightness(.86)"/>`;
 return `<g class="slab" ${tap?`data-open="${L}" role="button" tabindex="0" aria-label="Lesson ${L+1}: ${n}"`:""} opacity="${o?1:.22}"><rect x="0" y="${y-2}" width="360" height="50" fill="transparent"/>${chip?[[30,44],[73,44],[116,44]].map(([x,w])=>slab(x,w,y,4)).join(""):slab(6,184,y,id==="cool"||id==="safe"?14:7)}<path d="M198 ${y+22}h14" stroke="var(--mut)"/><text x="218" y="${y+27}" font-weight="${on===id?800:600}">${n}</text></g>`}).reverse().join("")}</svg>`}
function flow(){const b=(x,y,w,t,s,c)=>`<rect x="${x}" y="${y}" width="${w}" height="46" rx="3" fill="${c||"var(--bg)"}" stroke="${c||"var(--ink)"}" stroke-width="1.5"/><text x="${x+w/2}" y="${y+20}" text-anchor="middle" font-weight="700" ${c?'style="fill:#fff"':""}>${t}</text><text x="${x+w/2}" y="${y+36}" text-anchor="middle" class="sm" ${c?'style="fill:#fff"':""}>${s}</text>`;
 return `<svg class="lpic" viewBox="0 0 360 330" role="img" aria-label="Energy flows from the wall through the charger to the battery and distribution unit, then through the inverter to the motor and through the DC-DC converter to the 12 volt system"><g stroke="var(--ink)" stroke-width="2" fill="none"><path d="M75 54v32M75 132v32M130 187h50M235 164v-32M235 86v-32M235 210v24M235 280v14"/></g><path d="M180 187l-9 -5v10zM75 164l-5 -9h10zM235 54l-5 9h10zM235 294l-5 -9h10zM130 187l9 -5v10z" fill="var(--ink)"/>
 ${b(20,8,110,"Wall","AC")}${b(20,86,110,"Charger","AC to DC","#C4000D")}${b(20,164,110,"Battery","400 or 800 V DC")}${b(180,164,110,"Distribution","connect, protect","#3E5A78")}${b(180,86,110,"Inverter","DC to AC","#C4000D")}${b(180,8,110,"Motor","three-phase AC")}${b(180,234,110,"DC-DC","high to low DC","#C4000D")}<text x="235" y="314" text-anchor="middle" font-weight="700">12 V system</text></svg>`}
function section(){const r=[["Bond wire","var(--mut)",0],["Chip","var(--act)",16],["Solder or sintered silver","var(--mec)",7],["Copper","#B87333",12],["Ceramic: blocks voltage","var(--pas)",16],["Copper","#B87333",12],["Joint","var(--mec)",7],["Baseplate with pin fins","#B87333",22]];let y=34;
 return `<svg class="lpic" viewBox="0 0 360 236" role="img" aria-label="Cross-section of a power module from bond wire to baseplate"><path d="M58 ${y}C66 4 104 4 112 ${y+16}" fill="none" stroke="var(--mut)" stroke-width="4"/><text x="196" y="22">Bond wire</text><path d="M108 18h82" stroke="var(--line)"/>
 ${r.slice(1).map(([n,c,h],i)=>{const w=i<2?70:[0,0,130,160,140,150,180][i],x=95-w/2,s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/><path d="M${x+w} ${y+h/2}L190 ${44+i*25-4}" stroke="var(--mut)" opacity=".5"/><text x="196" y="${44+i*25}">${n}</text>`;y+=h;return s}).join("")}
 ${Array.from({length:12},(_,i)=>`<rect x="${12+i*14.4}" y="${y}" width="6" height="26" fill="#B87333"/>`).join("")}<text x="95" y="${y+44}" text-anchor="middle" class="sm">coolant around pins</text><path d="M95 ${y+52}v30" stroke="var(--red)" stroke-width="3"/><path d="M95 ${y+90}l-6 -10h12z" fill="var(--red)"/><text x="82" y="${y+78}" text-anchor="end" class="sm">heat out</text></svg>`}

/* ---------- Spot the difference: one drawing per lesson, shown on "The use" ---------- */
const T=(x,y,t,a="",c="")=>`<text x="${x}" y="${y}" ${a?`text-anchor="${a}"`:""} ${c}>${t}</text>`,R=(x,y,w,h,c,r=0,e="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${e}/>`;
const H=(x,y,t,a="middle")=>T(x,y,t,a,'font-weight="800"'),M=(x,y,t,a="middle",c="")=>T(x,y,t,a,`class="sm" ${c}`),RED='style="fill:var(--redt);font-weight:700"',BLU='style="fill:var(--pas);font-weight:700"',CU="#B87333",HV="#E07B00";
const L2=(d,c="var(--ink)",w=2.5,e="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${e}/>`;
const arr=(x,y,x2,c="var(--ink)")=>{const s=x2>x?1:-1;return L2(`M${x} ${y}H${x2-6*s}`,c,3)+`<path d="M${x2} ${y}l${-10*s} -6v12z" fill="${c}"/>`};
const pic=(h,l,b)=>`<svg class="lpic" viewBox="0 0 360 ${h}" role="img" aria-label="${l}">${b}</svg>`;
const DIFF={
why:()=>pic(238,"Resistance turns 20 kilowatts into heat, switching well under 1 kilowatt",
 H(85,18,"With resistance")+H(275,18,"With switching")+L2("M180 6V232","var(--line)",1.5)+L2("M10 62H45l6 -12l10 24l10 -24l10 24l10 -24l10 24l6 -12H160","var(--red)",3)+L2("M200 80V44h20V80h20V44h20V80h20V44h20V80h20V44h20V80")
 +M(10,104,"400 V in","")+M(160,104,"200 V out","end")+M(200,104,"400 V in","")+M(350,104,"200 V average","end")+M(85,138,"Heat")+M(275,138,"Heat")+R(10,148,150,34,"var(--red)")+R(200,148,5,34,"var(--red)")+H(85,206,"20 kW")+H(200,206,"well under 1 kW","")+M(180,232,"")),
chip:()=>pic(330,"Two graphs. When on, the IGBT starts at a fixed voltage drop while SiC starts at zero. When turning off, the IGBT current has a tail",
 H(4,16,"While on: voltage lost","")+L2("M34 26V140H350","var(--mut)",1.5)+L2("M34 112L330 74","var(--pas)",3.5)+L2("M34 140L330 48","var(--red)",3.5)+R(34,26,110,114,"var(--em)",0,'opacity=".14"')+M(89,42,"everyday driving")+M(346,92,"IGBT","end",BLU)+M(300,46,"SiC","end",RED)+M(346,157,"more current","end")
 +H(4,190,"While turning off: current","")+L2("M34 200V300H350","var(--mut)",1.5)+`<path d="M128 262C150 284 190 296 250 299L128 300z" fill="var(--pas)" opacity=".3"/>`+L2("M34 218H100L128 262C150 284 190 296 250 299","var(--pas)",3.5)+L2("M34 214H100L112 299","var(--red)",3.5)+M(350,268,"IGBT tail: wasted energy","end",BLU)+M(92,282,"SiC","end",RED)+M(346,318,"time (millionths of a second)","end")),
module:()=>pic(232,"Left: bond wires and solder. Right: copper clip and sintered silver",
 H(88,18,"Wires and solder")+H(272,18,"Clip and silver")+L2("M180 6V226","var(--line)",1.5)
 +[0,184].map((o,i)=>R(o+38,88,64,16,"var(--act)")+R(o+38,104,64,i?5:10,i?"#C9CED3":"#7C848B")+R(o+12,i?109:114,152,13,CU)+R(o+12,i?122:127,152,16,"var(--pas)")+R(o+12,i?138:143,152,13,CU)).join("")
 +[46,60,74].map(x=>L2(`M${x} 88C${x} 44 ${x+66} 44 ${x+66} 113`,"var(--mut)",3)).join("")+`<path d="M222 76h70l26 33h32v-10h-26l-26 -33h-76z" fill="${CU}"/>`
 +M(88,182,"Thin wires flex, solder")+M(88,200,"cracks: shorter life",)+M(272,182,"Wide joint, hard silver:")+M(272,200,"longer life, higher cost")),
cool:()=>pic(262,"Three cooling designs: flat base with paste, pins in the coolant, and coolant on both sides",
 [["Paste and plate",0],["Pins in coolant",122],["Both sides",244]].map(([n,o],i)=>{const c=o+58,top=i===2?96:70;let s=T(c,18,n,"middle",'font-weight="800" style="font-size:14px"');
  const W=y=>R(o+6,y,104,26,"var(--em)",3,'opacity=".55"');
  if(i===2)s+=W(34)+Array.from({length:9},(_,k)=>R(o+14+k*10,40,5,20,CU)).join("")+R(o+10,60,96,9,CU)+R(o+22,69,72,8,"var(--pas)")+R(c-18,77,36,19,CU);
  s+=R(c-22,top,44,14,"var(--act)")+R(o+22,top+14,72,8,"var(--pas)")+R(o+10,top+22,96,9,CU);let y=top+31;
  if(i===0){s+=R(o+10,y,96,9,"#D8C25A")+R(o+6,y+9,104,10,"var(--mec)")+W(y+19);y+=45}else{s+=W(y)+Array.from({length:9},(_,k)=>R(o+14+k*10,y,5,20,CU)).join("");y+=26}
  return s+M(c,196,"Chip runs")+H(c,215,["hottest","cooler","coolest"][i])}).join("")+R(4,234,14,12,"#D8C25A")+M(24,245,"paste","")+R(92,234,14,12,"var(--em)",0,'opacity=".55"')+M(112,245,"coolant","")+R(196,234,14,12,"var(--act)")+M(216,245,"chip","")+R(270,234,14,12,"var(--pas)")+M(290,245,"ceramic","")),
link:()=>pic(236,"Bars far apart enclose a large loop and cause a large spike. Stacked plates enclose a small loop and cause a small spike",
 H(88,18,"Bars far apart")+H(272,18,"Plates stacked")+L2("M180 6V230","var(--line)",1.5)+R(24,40,128,64,"var(--red)",0,'opacity=".18"')+R(24,32,128,9,CU)+R(24,104,128,9,CU)+M(88,77,"large loop","middle",RED)+R(208,72,128,3,"var(--red)")+R(208,63,128,9,CU)+R(208,75,128,9,CU)+M(272,106,"almost no loop","middle",RED)
 +L2("M12 200H50L56 128C62 128 64 172 72 172C80 172 82 152 90 152C98 152 100 166 108 164H166")+L2("M196 200H234L240 152C246 152 248 168 256 168C264 168 266 162 274 164H350")+M(88,222,"large voltage spike")+M(272,222,"small spike")),
gate:()=>pic(262,"Fast switching overlaps voltage and current briefly but rings. Slow switching overlaps for longer but is smooth",
 H(88,18,"Fast switching")+H(272,18,"Slow switching")+L2("M180 6V206","var(--line)",1.5)+`<path d="M62 150L70 100L78 150z" fill="var(--red)" opacity=".45"/><path d="M226 150L264 100L302 150z" fill="var(--red)" opacity=".45"/>`
 +L2("M10 50H62L78 150H168","var(--pas)",3)+L2("M10 150H62L80 34C86 34 88 66 96 66C104 66 106 44 114 44C122 44 126 56 134 52H168")+L2("M196 50H226L302 150H350","var(--pas)",3)+L2("M196 150H226L302 50H350")
 +M(12,42,"current","",BLU)+M(166,82,"voltage","end")+M(200,42,"current","",BLU)+M(350,42,"voltage","end")+M(88,180,"Small heat (red area)")+M(88,198,"Spike and noise")+M(272,180,"Large heat (red area)")+M(272,198,"Smooth and quiet")+M(180,240,"One switch turning off. The red overlap is energy lost.")),
control:()=>{const row=(y,n,c)=>H(4,y,n,"")+["Battery","Inverter","Motor"].map((t,i)=>R(4+i*130,y+10,92,40,i===1?"#C4000D":"var(--bg)",3,`stroke="${i===1?"#C4000D":"var(--ink)"}" stroke-width="1.5"`)+T(50+i*130,y+35,t,"middle",i===1?'style="fill:#fff;font-weight:700"':'font-weight="700"')).join("")+c;
 return pic(268,"Driving: power flows from battery to motor. Braking: it flows back. Safe state: no controlled torque",row(18,"Driving",arr(98,48,132,"var(--red)")+arr(228,48,262,"var(--red)"))+row(104,"Braking",arr(132,134,98,"var(--em)")+arr(262,134,228,"var(--em)"))+row(190,"Fault: safe state",[115,245].map(x=>L2(`M${x-9} 211l18 18m0 -18l-18 18`,"var(--mut)",3)).join("")+M(180,262,"no unwanted torque")))},
safe:()=>pic(292,"Without a filter noise returns through the vehicle body and disturbs a radio. With Y-capacitors it returns inside the box",
 [[0,"Without a filter"],[148,"With Y-capacitors"]].map(([y,n],i)=>H(4,y+16,n,"")+R(200,y+26,110,54,"var(--bg)",4,'stroke="var(--ink)" stroke-width="1.5"')+T(255,y+58,"Inverter","middle",'font-weight="700"')+R(4,y+34,70,38,"var(--bg)",3,'stroke="var(--ink)" stroke-width="1.5"')+T(39,y+58,"Battery","middle",'font-weight="700"')+L2(`M74 ${y+46}H200M74 ${y+60}H200`,HV,3)+R(4,y+112,352,8,"var(--mec)")+M(4,y+138,"vehicle body","")
 +(i?L2(`M176 ${y+60}V${y+84}M176 ${y+92}V${y+112}M164 ${y+84}h24M164 ${y+92}h24`)+L2(`M255 ${y+82}V${y+102}H192`,"var(--em)",3,'stroke-dasharray="6 4"')+`<path d="M186 ${y+102}l10 -6v12z" fill="var(--em)"/>`+M(356,y+138,"noise stays local","end",'style="fill:var(--em);font-weight:700"')
 :L2(`M255 ${y+82}V${y+102}H36V${y+80}`,"var(--red)",3,'stroke-dasharray="6 4"')+`<path d="M36 ${y+73}l-6 10h12z" fill="var(--red)"/>`+M(356,y+138,"noise reaches radios","end",RED))).join("")),
conv:()=>{const ac="M0 0q8 -24 16 0t16 0t16 0t16 0",dc=y=>`M0 ${y}H64`,w=(x,y,d,c)=>`<g transform="translate(${x} ${y})">${L2(d,c||"var(--ink)",3)}</g>`;
 return pic(296,"Input and output of four boxes: inverter DC to AC, charger AC to DC, DC-DC high to low, distribution unit unchanged",
 M(150,14,"in")+M(308,14,"out")+[["Inverter",dc(-10),ac,"battery DC","three-phase AC"],["Charger",ac,dc(-10),"wall AC","battery DC"],["DC-DC",dc(-14),dc(10),"400 or 800 V","12 V"],["Distribution",dc(-10),dc(-10),"battery DC","same, protected"]].map(([n,a,b,c,d],i)=>{const y=54+i*68;return (i?L2(`M0 ${y-34}H360`,"var(--line)",1.5):"")+H(4,y,n,"")+w(118,y-4,a)+arr(206,y-4,250,i===3?"var(--mut)":"var(--red)")+w(276,y-4,b)+M(150,y+27,c)+M(308,y+27,d)}).join(""))},
system:()=>pic(262,"Separate boxes need cables and connectors. One box shares a housing and busbar but fails and is replaced as one",
 H(88,18,"Separate boxes")+H(272,18,"X-in-1")+L2("M180 6V256","var(--line)",1.5)+L2("M40 74V150M130 74V150M62 56H108M62 160H108",HV,5)
 +[[8,34,"Inverter"],[98,34,"Charger"],[8,140,"DC-DC"],[98,140,"PDU"]].map(([x,y,t])=>R(x,y,66,42,"var(--bg)",3,'stroke="var(--ink)" stroke-width="2"')+T(x+33,y+26,t,"middle",'class="sm" font-weight="700"')).join("")
 +R(196,34,152,148,"var(--bg)",4,'stroke="var(--ink)" stroke-width="2"')+R(200,103,144,9,CU)+[[234,72,"Inverter"],[310,72,"Charger"],[234,148,"DC-DC"],[310,148,"PDU"]].map(([x,y,t])=>T(x,y,t,"middle",'class="sm" font-weight="700"')).join("")
 +M(88,208,"4 housings, many cables")+M(88,226,"Replace one at a time")+M(272,208,"1 housing, no cables")+M(272,226,"Replace all at once"))
};
/* ---------- Try-it models. Each: inputs [name, unit, min, max, step, start], draw(values) returns HTML ---------- */
const bars=r=>`<div class="lbars">${r.map(([n,v,max,txt,c])=>`<div><span>${n}</span><b>${txt}</b><i><u style="width:${Math.max(1,Math.min(100,v/max*100))}%;background:${c||"var(--pas)"}"></u></i></div>`).join("")}</div>`;
const say=(t,bad)=>`<p class="lsay${bad?" bad":""}">${t}</p>`;
const LAB={
pwm:{t:"Change the duty cycle and watch the average",in:[["Duty cycle","%",5,95,5,60]],draw([d]){let p="M10 130";for(let i=0;i<5;i++){const x=10+i*68;p+=`V30H${x+68*d/100}V130H${x+68}`}const y=130-d;
 return `<svg class="lpic wide" viewBox="0 0 360 150" role="img" aria-label="Square wave with its average"><path d="${p}" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M10 ${y}H350" stroke="var(--red)" stroke-width="3" stroke-dasharray="8 5"/><text x="10" y="20" class="sm">400 V when on</text><text x="350" y="20" text-anchor="end" class="sm" style="fill:var(--red);font-weight:700">average ${f(4*d)} V</text></svg>`+say(`400 V × ${d}% = <b>${f(4*d)} V</b> on average. The inverter changes this many times during each turn of the motor to draw a smooth AC wave.`)}},
chip:{t:"Change the load and compare the two chips",in:[["Current per switch","A",50,600,25,100]],draw([i]){const g=i*(1+.0015*i),s=.003*i*i,m=Math.max(g,s,400);
 return bars([["Silicon IGBT",g,m,f(g)+" W"],["SiC MOSFET",s,m,f(s)+" W","var(--act)"]])+say(`At ${i} A, the SiC chip wastes <b>${f(100-s/g*100)}% less</b> while on. ${i<250?"Most everyday driving happens down here.":"Near full load the gap shrinks, because SiC loss grows with the square of current."}`)}},
life:{t:"Change the temperature swing and watch the lifetime",in:[["Temperature swing on each cycle","°C",30,100,5,50]],draw([t]){const r=Math.pow(50/t,5);
 return bars([["Cycles before wear-out, compared with a 50 °C swing",Math.log10(r*100),Math.log10(1300),r>=10?f(r)+" times":r>=1?f(r,1)+" times":f(r*100,r<.1?1:0)+"%","var(--act)"]])+say(t===50?"This is the starting point. Move the slider either way.":`Going from 50 °C to ${t} °C ${t>50?"cuts life to":"extends life to"} <b>${r>=1?f(r,1)+" times":f(r*100,r<.1?1:0)+"%"}</b>. Doubling the swing leaves only about 3% of the cycles.`)+`<p class="lfine">The bar uses a compressed (logarithmic) scale.</p>`}},
heat:{t:"Find a combination that keeps the chip below 175 °C",in:[["Heat from one chip","W",100,500,20,300],["Thermal resistance","°C per W",.1,.3,.01,.24]],draw([p,r]){const T=65+p*r;
 return bars([["Coolant",65,215,"65 °C","var(--em)"],["Chip",T,215,f(T)+" °C",T>175?"var(--act)":"var(--pas)"]])+say(`65 + ${p} × ${f(r,2)} = <b>${f(T)} °C</b>. ${T>175?"Too hot. Reduce the heat, or improve the cooling.":T>150?"Within a typical 175 °C limit, but with little margin.":"Comfortable. You could use a smaller chip."}`,T>175)}},
spike:{t:"Change the loop inductance and watch the spike",in:[["Loop inductance","nH",5,100,5,20]],draw([l]){const v=l*5,pk=800+v,y=u=>150-u*.1;let p=`M10 ${y(0)}H90L100 ${y(pk)}`;for(let x=100;x<=350;x+=3){const k=x-100;p+=`L${x} ${y(800+v*Math.exp(-k/55)*Math.cos(k/9))}`}
 return `<svg class="lpic wide" viewBox="0 0 360 160" role="img" aria-label="Voltage at switch-off with an overshoot"><path d="M10 ${y(1200)}H350" stroke="var(--red)" stroke-width="2" stroke-dasharray="7 5"/><text x="350" y="${y(1200)-6}" text-anchor="end" class="sm" style="fill:var(--red)">1,200 V chip limit</text><path d="${p}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/><text x="350" y="${y(800)+34}" text-anchor="end" class="sm">800 V battery</text><text x="14" y="${y(0)-8}" class="sm">switch on</text></svg>`+say(`${l} nH × 5 A/ns = <b>${v} V</b> spike. The chip sees ${f(pk)} V. ${pk>=1200?"That reaches the limit and can destroy the chip.":pk>1050?"The safety margin is getting thin.":"There is a healthy margin."}`,pk>=1200)}},
gate:{t:"Choose a gate resistor and balance heat against noise",in:[["Gate resistor","ohm",1,20,1,3]],draw([r]){const h=18+4*r,n=100/(1+.16*(r-1));
 return bars([["Switching heat",h,100,h<35?"low":h<65?"medium":"high","var(--act)"],["Voltage spike and noise",n,100,n<40?"low":n<70?"medium":"high","var(--pas)"]])+say(r<4?"Fast switching. Efficient, but it needs an excellent busbar and filter.":r<10?"A middle setting. Real designs are tuned here on test hardware.":"Slow switching. Quiet, but the chip runs hotter.")}},
angle:{t:"Add an error to the rotor angle",in:[["Angle error","degrees",0,90,5,10]],draw([a]){const c=Math.cos(a*Math.PI/180),x=60+150*Math.sin(a*Math.PI/180),y=175-150*c;
 return `<svg class="lpic wide" viewBox="0 0 360 190" role="img" aria-label="Current arrow and the share that makes torque"><path d="M60 175V25" stroke="var(--line)" stroke-width="2"/><path d="M60 175V${Math.min(174,y)}" stroke="var(--red)" stroke-width="8"/><path d="M60 175L${x} ${y}" stroke="var(--ink)" stroke-width="3"/><circle cx="${x}" cy="${y}" r="5" fill="var(--ink)"/><path d="M${x} ${y}H60" stroke="var(--mut)" stroke-dasharray="4 4"/><text x="60" y="16" text-anchor="middle" class="sm">best angle</text><text x="230" y="90" class="sm">Black: current</text><text x="230" y="112" class="sm" style="fill:var(--red);font-weight:700">Red: useful part</text></svg>`+say(`Torque is <b>${f(c*100)}%</b> of what the current could give. ${a<=10?"A small error costs little.":a<90?"The same current still makes the same heat.":"All the current is wasted: heat, but no torque."}`,a>=60)}},
ycap:{t:"Stay under the 0.2 joule limit",in:[["Y-capacitance to the body","nF",100,3000,100,1000],["Battery voltage","V",400,900,100,400]],draw([c,v]){const e=.5*c*1e-9*v*v,m=.4/(v*v)*1e9;
 return bars([["Stored energy",e,.4,f(e,2)+" J",e>.2?"var(--act)":"var(--pas)"],["Limit",.2,.4,"0.20 J","var(--mec)"]])+say(`${e>.2?"Over the limit.":"Within the limit."} At ${v} V you can use at most <b>${f(m)} nF</b>.`,e>.2)}},
amps:{t:"Move the same power at three voltages",in:[["Power","kW",1,4,.5,3]],draw([p]){const r=[12,400,800].map(v=>[v,p*1000/v]);
 return bars(r.map(([v,i])=>[`At ${v} V`,i,340,f(i,i<20?1:0)+" A",v===12?"var(--act)":"var(--pas)"]))+say(`${f(p,1)} kW needs <b>${f(r[0][1])} A</b> at 12 V but only ${f(r[1][1],1)} A at 400 V. More current needs thicker copper.`)}},
loop:{t:"See what one percent of efficiency is worth",in:[["Power","kW",50,300,10,200],["Efficiency","%",95,99.5,.5,97]],draw([p,e]){const h=p*(100-e)/100,k=p*.03;
 return bars([["Heat at 97%",k,15,f(k,1)+" kW","var(--mec)"],["Heat at your setting",h,15,f(h,1)+" kW","var(--act)"]])+say(`At ${f(e,1)}% the coolant loop must remove <b>${f(h,1)} kW</b>. ${e>97?`That is ${f(100-h/k*100)}% less heat than at 97%.`:e<97?"More heat means a larger cooler or more chips.":"Raise the efficiency by one point and watch the heat."}`)}}
};
function lab(k){const L=LAB[k];return `<div class="llab"><h4>Try it: ${L.t}</h4>${L.in.map(([n,u,a,b,s,v],i)=>`<label for="lab-${k}-${i}"><span>${n}</span><output id="lab-${k}-${i}-v"></output></label><input type="range" id="lab-${k}-${i}" data-lab="${k}" min="${a}" max="${b}" step="${s}" value="${v}">`).join("")}<div id="labout"></div><p class="lfine">Simplified model for learning, not design data.</p></div>`}
function runLab(k){const L=LAB[k],v=L.in.map((x,i)=>+document.getElementById(`lab-${k}-${i}`).value);L.in.forEach((x,i)=>document.getElementById(`lab-${k}-${i}-v`).textContent=f(v[i],x[4]<.1?2:x[4]<1?1:0)+(x[1]==="%"?"%":" "+x[1]));document.getElementById("labout").innerHTML=L.draw(v)}

/* ---------- Screens ---------- */
const btn=(t,d,c="")=>`<button type="button" class="lbtn ${c}" ${d}>${t}</button>`;
function home(){const n=nextL(),done=LESSONS.filter(passed).length,m=missed().length,F=st.finals.at(-1);
 return `<div class="lhome"><div class="lside">${stack(null,true)}<p class="lfine">An inverter pulled apart. Tap a layer to open its lesson.</p></div><div>
 <div class="lprog"><b>${done} of ${LESSONS.length} lessons passed</b><i><u style="width:${done/LESSONS.length*100}%"></u></i></div>
 <div class="lacts">${n>=0?btn(`${done||tried(LESSONS[n])?"Continue":"Start"}: ${LESSONS[n].t}`,`data-open="${n}"`,"pri"):""}${m?btn(`Review ${m} missed question${m>1?"s":""}`,'data-review'):""}</div>
 <ol class="llist">${LESSONS.map((l,i)=>`<li><button type="button" data-open="${i}" class="${passed(l)?"ok":""}"><span class="n">${i+1}</span><span><b>${l.t}</b><small>${l.sub}</small></span><em>${passed(l)?`Passed ${score(l)}/5`:tried(l)?`${score(l)}/5, try again`:st.seen[l.id]?"Quiz next":i===n?"Next":""}</em></button></li>`).join("")}</ol>
 <div class="lfinal"><h4>Final test: 20 questions across all lessons</h4><p>${F?`Last result: <b>${F.s} of ${F.of}</b>. Questions change each time.`:"Two questions from every lesson. Best taken after you have passed most of them."}</p>${btn(F?"Take it again":"Take the final test","data-final",n<0?"pri":"")}</div></div></div>`}
function bar(i,s){return `<div class="ltop"><button type="button" class="lback" data-home>← All lessons</button><span>Lesson ${i+1} of ${LESSONS.length}</span></div><div class="lsteps">${STEPS.map((x,j)=>`<button type="button" data-step="${j}" ${j===s?'aria-current="step"':""} class="${j<s?"past":""}">${x}</button>`).join("")}</div>`}
function lesson(i,s){const l=LESSONS[i];let h;
 const side=()=>`<div class="lside">${l.pic==="flow"?flow():stack(l.lay)}</div>`;
 if(s===0)h=`<div class="lsplit"><div><p class="lk">${l.sub}: ${l.t}</p><h3>${l.layer[0]}</h3>${l.layer[1]}</div>${side()}</div>`;
 if(s===1)h=`<h3>${l.parts[0]}</h3>${l.parts[2]?`<div class="lside in">${section()}</div>`:""}<div class="lparts">${l.parts[1].map(([id,n,t,v])=>`<div><b>${n}</b><p>${t}</p><button type="button" class="l3d" data-part="${id}" data-view="${v||"board-deep-dive"}" aria-label="See ${n} in 3D">See it in 3D</button></div>`).join("")}</div>`;
 if(s===2)h=`<div class="lsplit"><div><h3>${l.use[0]}</h3>${l.use[1]}<p class="lmix"><b>Easy to mix up:</b> ${l.mix}</p></div><figure class="ldiff"><div class="lside"><h4>Spot the difference</h4>${DIFF[l.id]()}</div><figcaption>${l.diff}</figcaption></figure></div>`;
 if(s===3)h=`<div class="lsplit"><div><h3>${l.design[0]}</h3>${l.design[1]}</div>${lab(l.lab)}</div>`;
 const src=s===3&&l.src.length?`<p class="lfine">Sources: ${l.src.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("; ")}</p>`:"";
 return bar(i,s)+`<div class="lbody">${h}</div><div class="lnav">${s?btn("Back",`data-step="${s-1}"`):""}${btn(s===3?"Take the quiz":`Next: ${STEPS[s+1].toLowerCase()}`,`data-step="${s+1}"`,"pri")}</div>${src}`}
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
 return `<div class="lbody"><h3>${s} of ${of} correct${r.k==="final"?s/of>=.8?". You know your layers":". Below 80%, so revisit the lessons listed here":""}</h3>${weak.length?`<h4>Lessons to revisit</h4><div class="lacts col">${weak.map(w=>btn(`${w+1}. ${LESSONS[w].t}`,`data-open="${w}"`)).join("")}</div>`:"<p>Nothing to revisit.</p>"}</div><div class="lnav">${btn("All lessons","data-home","pri")}</div>`}
function draw(scroll){const c=st.cur;let labk=null;
 if(c&&c.k==="quiz"&&st.run)box.innerHTML=quiz();
 else if(c&&LESSONS[c.l]){box.innerHTML=lesson(c.l,c.s);if(c.s===3)runLab(labk=LESSONS[c.l].lab)}
 else box.innerHTML=home();
 if(scroll){const y=box.getBoundingClientRect().top;if(y<0||y>innerHeight*.5)box.scrollIntoView({block:"start"});const h=box.querySelector("h3");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}}
const quizIds=i=>shuffle(LESSONS[i].q.map(q=>q[0]));
function act(b){const d=b.dataset;
 if("home" in d){st.cur=null;save();draw(true)}
 else if(d.open!==undefined){st.cur={l:+d.open,s:0};save();draw(true)}
 else if(d.step!==undefined){const l=st.cur.k==="quiz"?st.run.k:st.cur.l,s=+d.step;
  if(s===4){if(st.cur.k==="quiz")return;st.seen[LESSONS[l].id]=1;startRun(l,quizIds(l))}else{st.cur={l,s};save();draw(true)}}
 else if(d.quiz!==undefined)startRun(+d.quiz,quizIds(+d.quiz));
 else if("review" in d)startRun("review",shuffle(missed()).slice(0,20));
 else if("final" in d)startRun("final",shuffle(LESSONS.flatMap((l,i)=>quizIds(i).slice(0,2))));
 else if(d.ans!==undefined){const x=st.run.qs[st.run.at];if(x.p!==null)return;x.p=+d.ans;st.a[x.id]=[x.p===0?1:0,Date.now()];save();draw();box.querySelector("[data-qnext]")?.focus({preventScroll:true});box.querySelector(".lwhy")?.scrollIntoView({block:"nearest"})}
 else if("qnext" in d){const r=st.run;r.at++;if(r.at===r.qs.length&&r.k==="final")st.finals=[...st.finals,{t:Date.now(),s:r.qs.filter(x=>x.p===0).length,of:r.qs.length}].slice(-30);save();draw(true)}
 else if(d.part){const g=window.__dbg;if(!g)return;const go=()=>{g.select(d.part);document.getElementById("view").scrollIntoView({block:"start"});ret.hidden=false};
  if(location.hash.slice(1)===d.view)go();else{location.hash=d.view;setTimeout(go,80)}}}
box.addEventListener("click",e=>{const b=e.target.closest("button,.slab[data-open]");if(b&&!b.disabled)act(b)});
box.addEventListener("keydown",e=>{const b=e.target.closest(".slab[data-open]");if(b&&(e.key==="Enter"||e.key===" ")){e.preventDefault();act(b)}});
box.addEventListener("input",e=>{if(e.target.dataset.lab)runLab(e.target.dataset.lab)});
const ret=document.getElementById("lret");ret.addEventListener("click",()=>{ret.hidden=true;box.scrollIntoView({block:"start"})});
addEventListener("openlesson",e=>{st.cur={l:e.detail,s:0};save();ret.hidden=true;draw();box.scrollIntoView({block:"start"})});
draw();
}
