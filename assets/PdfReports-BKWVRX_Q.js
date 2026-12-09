import{c as rt,r as u,A as ct,d as pt,k as Y,j as s,m as xt,L as M,F as R,S as ft}from"./index-DpXEoqWn.js";import{t as K,a as o,c as tt,p as ht,d as et,m as gt}from"./date-CqvoBxZP.js";import{C as V}from"./ClassPicker-DOfANXkH.js";import{D as W}from"./DateSel-D4cn14fe.js";import{U as J}from"./users-qRAzPFTz.js";/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yt=rt("User",[["path",{d:"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",key:"975kel"}],["circle",{cx:"12",cy:"7",r:"4",key:"17ys0d"}]]),I="/",Q=new Map;function X(t){let e=Q.get(t);return e||(e=new Promise((a,d)=>{const p=document.createElement("script");p.src=t,p.onload=()=>a(),p.onerror=()=>d(new Error("تعذر تحميل مكون التصدير")),document.head.appendChild(p)}),Q.set(t,e)),e}async function mt(){var e;await Promise.all([X(I+"vendor/dom-to-image-more.min.js"),X(I+"vendor/jspdf.umd.min.js")]);const t=window;if(!((e=t.jspdf)!=null&&e.jsPDF)||!t.domtoimage)throw new Error("تعذر تجهيز مكون التصدير");return{jsPDF:t.jspdf.jsPDF,domtoimage:t.domtoimage}}const st=794,$t=1123,N=t=>String(t).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),nt=t=>t.grade>=1&&t.grade<=3&&t.section>=1&&t.section<=20?`${t.name} (${tt(t.grade,t.section)})`:t.name,L=t=>{const e=new Date(t+"T12:00:00");return`${et[e.getDay()]} ${o(e.getDate())} ${gt[e.getMonth()]} ${o(e.getFullYear())}`},ut=t=>{const e=new Date(t+"T12:00:00");return`${et[e.getDay()]} ${o(e.getDate())}/${o(e.getMonth()+1)}`},A="#0e2144",y="#d4af37",bt="#16243f",w="#7c8aa5",H="#e5eaf3",Z={p:{fg:"#0d7a44",bg:"#e2f6ec",t:"ح"},a:{fg:"#c2283b",bg:"#fde7ea",t:"غ"},e:{fg:"#b07809",bg:"#fdf2d7",t:"إ"},s:{fg:"#7c3aed",bg:"#f0e8fd",t:"ت"},x:{fg:w,bg:"#eef2f8",t:"—"}},wt=t=>{const e=Z[t]||Z.x;return`<span style="display:inline-block;min-width:22px;padding:2px 5px;border-radius:7px;background:${e.bg};color:${e.fg};font-weight:800;font-size:11px;text-align:center">${e.t}</span>`},O=t=>t===null?'<span style="color:#b7c1d4">—</span>':`<span dir="ltr" style="display:inline-block;min-width:46px;padding:2px 6px;border-radius:999px;background:${t>=85?"#e2f6ec":t>=70?"#fdf2d7":"#fde7ea"};color:${t>=85?"#0d7a44":t>=70?"#b07809":"#c2283b"};font-weight:800;font-size:11px">${o(t)}٪</span>`,vt=`
  font-family:'Cairo','Alexandria',sans-serif; direction:rtl; color:${bt};
  background:#fff; width:${st}px; box-sizing:border-box;
  line-height:1.8; word-spacing:normal; letter-spacing:normal;
`;function E(t,e,a){const d=t.class?N(nt(t.class)):"";return`
  <div style="background:linear-gradient(135deg,#1d3c74 0%,#0e2144 55%,#081630 100%);color:#fff;padding:24px 40px 18px;display:flex;align-items:center;gap:16px;border-bottom:4px solid ${y}">
    <div style="width:76px;height:76px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 0 0 3px ${y}, 0 6px 16px rgba(0,0,0,.35)">
      <img src="${I}logo-256.webp" style="width:64px;height:64px;object-fit:contain" crossorigin="anonymous" />
    </div>
    <div style="flex:1;min-width:0">
      <div style="font-family:'Aref Ruqaa';font-weight:700;font-size:25px;line-height:1.7;color:#ffffff">مدرسة علي سليمان الثانوية بنين</div>
      <div style="font-size:11px;color:#c3cfec;font-weight:600;margin-top:2px">إدارة جنوب التعليمية — محافظة بورسعيد &nbsp;•&nbsp; بوابة الحضور والغياب</div>
    </div>
    <div style="text-align:left;flex-shrink:0;white-space:nowrap">
      <div style="font-family:'Alexandria';font-weight:800;font-size:16.5px;color:${y}">${N(e)}</div>
      <div style="font-size:11px;color:#c3cfec;font-weight:600;margin-top:3px">${N(a)}</div>
      ${d?`<div style="display:inline-block;font-size:10.5px;color:#0e2144;font-weight:800;margin-top:5px;background:${y};border-radius:999px;padding:2px 10px">${d}</div>`:""}
    </div>
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:${w};font-weight:700;padding:10px 40px 0">
    <span style="white-space:nowrap"><span style="color:${y}">●</span> المدة: ${L(t.from)} — ${L(t.to)}</span>
    <span style="white-space:nowrap"><span style="color:${y}">●</span> تاريخ الإصدار: ${L(new Date().toISOString().slice(0,10))}</span>
  </div>`}const h=`background:${A};color:#fff;font-weight:800;font-size:11.5px;padding:9px 6px;text-align:center;line-height:1.9`,r=`padding:7px 6px;font-size:11.5px;font-weight:700;text-align:center;border-bottom:1px solid ${H};line-height:1.9`,G=t=>`<div style="border:1px solid ${H};border-radius:14px;overflow:hidden;margin:14px 40px 0">${t}</div>`;function P(t){return`<div style="${vt}height:${$t}px;display:flex;flex-direction:column">${t}
    <div style="margin:auto 40px 0;padding-top:10px">
      <div style="font-size:9px;color:${w};font-weight:600;text-align:center;line-height:1.9">
        ح = حاضر &nbsp;•&nbsp; غ = غائب &nbsp;•&nbsp; إ = إذن &nbsp;•&nbsp; ت = تزويغ &nbsp;•&nbsp; نسبة المواظبة = حصص الحضور من إجمالي الحصص المسجلة (يوم الغياب = ${o(7)} حصص) &nbsp;•&nbsp; — = لا توجد حصص مسجلة في المدة
      </div>
      <div style="border-top:2px solid ${y};margin-top:8px;padding:8px 2px 14px;display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:9.5px;color:${w};font-weight:700">بوابة الحضور والغياب — مدرسة علي سليمان الثانوية بنين</span>
        <span style="font-size:10px;color:${A};font-weight:800">صفحة {{PAGE}} من {{PAGES}}</span>
      </div>
    </div>
  </div>`}const ot=t=>{const e=t.absent_days*7+t.excused+t.skipping+t.present;return e?Math.round(100*t.present/e):null};function jt(t,e){return G(`<table style="width:100%;border-collapse:collapse;table-layout:fixed">
    <thead><tr>
      <th style="${h};width:34px">م</th><th style="${h};text-align:right">اسم الطالب</th>
      <th style="${h};width:64px">الكود</th><th style="${h};width:56px">حضور<br/><span style="font-weight:600;font-size:9px">(أيام)</span></th>
      <th style="${h};width:56px">غياب<br/><span style="font-weight:600;font-size:9px">(أيام)</span></th>
      <th style="${h};width:52px">أذونات</th><th style="${h};width:52px">تزويغ</th>
      <th style="${h};width:64px">المواظبة</th>
    </tr></thead><tbody>${t.map((a,d)=>`<tr style="background:${d%2?"#f8fafd":"#fff"}">
      <td style="${r};width:34px;color:${w}">${o(e+d+1)}</td>
      <td style="${r};text-align:right;font-weight:800">${N(a.name)}</td>
      <td style="${r};color:${w}">${N(a.code)}</td>
      <td style="${r};color:#0d7a44">${o(a.present_days)}</td>
      <td style="${r};color:#c2283b">${o(a.absent_days)}</td>
      <td style="${r};color:#b07809">${o(a.excused)}</td>
      <td style="${r};color:#7c3aed">${o(a.skipping)}</td>
      <td style="${r}">${O(ot(a))}</td>
    </tr>`).join("")}</tbody></table>`)}async function U(t,e,a){const{jsPDF:d,domtoimage:p}=await mt();await document.fonts.ready;const g=new d({orientation:"p",unit:"pt",format:"a4",compress:!0}),l=document.createElement("div");l.style.cssText="position:fixed;left:-10000px;top:0;pointer-events:none",document.body.appendChild(l);try{for(let i=0;i<t.length;i++){l.innerHTML=t[i].replaceAll("{{PAGE}}",o(i+1)).replaceAll("{{PAGES}}",o(t.length));const c=l.firstElementChild;await document.fonts.ready;const b=await p.toPng(c,{pixelRatio:2,bgcolor:"#ffffff",width:st});i>0&&g.addPage(),g.addImage(b,"PNG",0,0,595.28,841.89,void 0,"FAST"),a==null||a(i+1,t.length),await new Promise(m=>setTimeout(m,30))}}finally{l.remove()}g.save(e)}function at(t){const e=[];let a=0;for(;a<t.students.length;){const d=e.length===0?17:22;e.push(void 0);const p=t.students.slice(a,a+d);e[e.length-1]=P(E(t,"تقرير الحضور والغياب",e.length===1?`عدد الطلاب: ${o(t.students.length)}`:"تابع")+jt(p,e.length===1?0:17+(e.length-2)*22)),a+=d}return e.length||e.push(P(E(t,"تقرير الحضور والغياب",`عدد الطلاب: ${o(0)}`))),e}async function kt(t,e){const a=t.class&&t.class.grade>=1&&t.class.grade<=3?tt(t.class.grade,t.class.section).replace(/[\u200e\u200f]/g,""):"class";await U(at(t),`تقرير-حضور-${a}-${t.from}_${t.to}.pdf`,e)}function Nt(t){const e=l=>l.reduce((i,c)=>({p:i.p+c.present,a:i.a+c.absent_days*7,e:i.e+c.excused,s:i.s+c.skipping}),{p:0,a:0,e:0,s:0}),a=l=>{const i=l.p+l.a+l.e+l.s;return i?Math.round(100*l.p/i):null},d=t.map((l,i)=>{const c=e(l.students);return`<tr style="background:${i%2?"#f8fafd":"#fff"}">
      <td style="${r};width:34px;color:${w}">${o(i+1)}</td>
      <td style="${r};text-align:right;font-weight:800">${l.class?N(nt(l.class)):"—"}</td>
      <td style="${r};color:${w}">${o(l.students.length)}</td>
      <td style="${r};color:#0d7a44">${o(c.p)}</td>
      <td style="${r};color:#c2283b">${o(c.a)}</td>
      <td style="${r};color:#b07809">${o(c.e)}</td>
      <td style="${r};color:#7c3aed">${o(c.s)}</td>
      <td style="${r}">${O(a(c))}</td>
    </tr>`}).join(""),p=e(t.flatMap(l=>l.students)),g=`<tr style="background:#faf3dd">
    <td style="${r};width:34px;border-top:2px solid ${y}"></td>
    <td style="${r};text-align:right;font-weight:800;color:${A};border-top:2px solid ${y}">المدرسة كلها</td>
    <td style="${r};font-weight:800;color:${A};border-top:2px solid ${y}">${o(t.reduce((l,i)=>l+i.students.length,0))}</td>
    <td style="${r};font-weight:800;color:#0d7a44;border-top:2px solid ${y}">${o(p.p)}</td>
    <td style="${r};font-weight:800;color:#c2283b;border-top:2px solid ${y}">${o(p.a)}</td>
    <td style="${r};font-weight:800;color:#b07809;border-top:2px solid ${y}">${o(p.e)}</td>
    <td style="${r};font-weight:800;color:#7c3aed;border-top:2px solid ${y}">${o(p.s)}</td>
    <td style="${r};border-top:2px solid ${y}">${O(a(p))}</td>
  </tr>`;return`<div style="font-family:'Alexandria';font-weight:800;font-size:13.5px;color:${A};margin:16px 40px 0;display:flex;align-items:center;gap:8px"><span style="display:inline-block;width:5px;height:18px;border-radius:4px;background:linear-gradient(180deg,#f3d97e,#a8842a)"></span>ملخص الفصول</div>`+G(`<table style="width:100%;border-collapse:collapse;table-layout:fixed">
    <thead><tr>
      <th style="${h};width:34px">م</th><th style="${h};text-align:right">الفصل</th>
      <th style="${h};width:56px">الطلاب</th><th style="${h};width:64px">حضور<br/><span style="font-weight:600;font-size:9px">(حصص)</span></th>
      <th style="${h};width:64px">غياب<br/><span style="font-weight:600;font-size:9px">(حصص)</span></th>
      <th style="${h};width:56px">أذونات</th><th style="${h};width:56px">تزويغ</th>
      <th style="${h};width:64px">المواظبة</th>
    </tr></thead><tbody>${d}${g}</tbody></table>`)}async function zt(t,e){const{from:a,to:d}=t[0],p={from:a,to:d,class:null},g=t.reduce((c,b)=>c+b.students.length,0),l=P(E(p,"تقرير الحضور والغياب",`المدرسة كلها — ${o(t.length)} فصول، ${o(g)} طالب`)+Nt(t)),i=t.flatMap(c=>at(c));await U([l,...i],`تقرير-حضور-المدرسة-${a}_${d}.pdf`,e)}async function St(t,e){const a=ot(e),d=Object.keys(e.days||{}).sort(),p=new Set;d.forEach(m=>Object.keys(e.days[m]).forEach(x=>p.add(+x)));const g=[...p].sort((m,x)=>m-x),l=g.length?g:Array.from({length:7},(m,x)=>x+1),i=d.map((m,x)=>{const z=e.days[m];return`<tr style="background:${x%2?"#f8fafd":"#fff"}">
      <td style="${r};text-align:right;font-weight:700">${ut(m)}</td>
      ${l.map(S=>`<td style="${r}">${z[S]?wt(z[S]):'<span style="color:#c6cedd">—</span>'}</td>`).join("")}
    </tr>`}).join(""),c=(m,x,z,S)=>`<div style="flex:1;background:${S};border:1px solid ${H};border-radius:14px;padding:10px 4px;text-align:center">
       <div style="font-size:18px;font-weight:800;color:${z};line-height:1.6">${x}</div>
       <div style="font-size:10px;color:${w};font-weight:700;margin-top:1px">${m}</div>
     </div>`,b=E(t,"كشف حضور طالب","")+`
    <div style="margin:16px 40px 0;background:linear-gradient(135deg,#1d3c74,#0e2144 70%);color:#fff;border-radius:16px;padding:16px 20px;display:flex;align-items:center;gap:12px;box-shadow:0 10px 24px -14px rgba(14,33,68,.5)">
      <div style="flex:1">
        <div style="font-family:'Alexandria';font-weight:800;font-size:17px">${N(e.name)}</div>
        <div style="font-size:10.5px;opacity:.78;font-weight:600;margin-top:3px">الكود: ${N(e.code)}${e.row_no?` &nbsp;•&nbsp; رقم الجلوس: ${o(e.row_no)}`:""}</div>
      </div>
      <div style="text-align:center;background:rgba(255,255,255,.08);border:1.5px solid ${y};border-radius:14px;padding:8px 16px">
        <div dir="ltr" style="font-size:20px;font-weight:800;color:${y};line-height:1.5">${a===null?"—":o(a)+"٪"}</div>
        <div style="font-size:9px;opacity:.8;font-weight:700">المواظبة</div>
      </div>
    </div>
    <div style="display:flex;gap:8px;margin:12px 40px 0">
      ${c("أيام حضور",o(e.present_days),"#0d7a44","#f2faf5")}
      ${c("أيام غياب",o(e.absent_days),"#c2283b","#fdf4f5")}
      ${c("أذونات",o(e.excused),"#b07809","#fdf9ec")}
      ${c("تزويغ",o(e.skipping),"#7c3aed","#f7f3fe")}
    </div>
    ${d.length?G(`<table style="width:100%;border-collapse:collapse;table-layout:fixed">
      <thead><tr><th style="${h};text-align:right">اليوم</th>${l.map(m=>`<th style="${h};width:${Math.floor(420/l.length)}px">${ht[m-1]||o(m)}</th>`).join("")}</tr></thead>
      <tbody>${i}</tbody></table>`):`<div style="text-align:center;color:${w};font-weight:700;padding:40px 0">لا توجد تسجيلات في هذه المدة</div>`}`;await U([P(b)],`كشف-حضور-${e.code}-${t.from}_${t.to}.pdf`)}function Tt({onExpired:t}){const[e,a]=u.useState([]),[d,p]=u.useState("class"),[g,l]=u.useState(""),[i,c]=u.useState(K(new Date(Date.now()-2592e6))),[b,m]=u.useState(K()),[x,z]=u.useState(null),[S,T]=u.useState(""),[$,v]=u.useState(""),[D,k]=u.useState(""),C=u.useCallback(n=>n instanceof ct?(t(),!0):(T(n.message),!1),[t]);u.useEffect(()=>{pt().then(n=>{a(n),n.length&&l(n[0].id)}).catch(C)},[C]);const F=u.useRef(0);u.useEffect(()=>{if(!g||d==="school")return;const n=++F.current;z(null),T(""),v("load"),Y(g,i,b).then(f=>{n===F.current&&(z(Array.isArray(f)?f[0]:f),v(""))}).catch(f=>{n===F.current&&(v(""),C(f))})},[g,i,b,d,C]);const B=(n,f)=>k(`تجهيز صفحة ${o(n)} من ${o(f)}…`),lt=async()=>{if(!(!x||$)){v("class"),k("");try{await kt(x,B)}catch(n){C(n)}finally{v(""),k("")}}},dt=async n=>{if(!x||$)return;const f=x.students.find(j=>j.id===n);if(f){v(n),k("");try{await St(x,f)}catch(j){C(j)}finally{v(""),k("")}}},it=async()=>{if(!(!e.length||$)){v("school"),T(""),k("");try{const n=[];for(let f=0;f<e.length;f++){k(`تحميل بيانات الفصول… ${o(f+1)} من ${o(e.length)}`);const j=await Y(e[f].id,i,b);n.push(Array.isArray(j)?j[0]:j)}await zt(n,B)}catch(n){C(n)}finally{v(""),k("")}}},q=e.find(n=>n.id===g),_=(n,f,j)=>s.jsxs("button",{onClick:()=>p(n),className:`flex-1 !rounded-2xl !py-3 !text-[12.5px] font-extrabold flex items-center justify-center gap-1.5 transition-all ${d===n?"btn-gold":"soft t2"}`,"aria-pressed":d===n,children:[s.jsx(j,{className:"w-4 h-4"})," ",f]});return s.jsxs("div",{className:"space-y-4 w-full",children:[s.jsxs("div",{className:"page-head",children:[s.jsx("div",{className:"ph-title",children:"تقارير PDF"}),s.jsx("div",{className:"ph-sub",children:"كشوف حضور جاهزة للطباعة (A4) — بتتجهز على جهازك ومفيش نسخة بتتخزن على الإنترنت"})]}),s.jsxs(xt.div,{initial:{y:14,opacity:0},animate:{y:0,opacity:1},className:"card p-4 md:p-5",children:[s.jsxs("div",{className:"grid grid-cols-3 gap-2 mb-4",role:"radiogroup","aria-label":"نطاق التقرير",children:[_("school","المدرسة كلها",ft),_("class","فصل واحد",J),_("student","طالب واحد",yt)]}),s.jsxs("div",{className:"soft rounded-2xl p-3 mb-4",children:[s.jsx("div",{className:"text-[12px] font-extrabold t1 mb-2",children:"المدة"}),s.jsxs("div",{className:"flex flex-wrap gap-2 items-center",children:[s.jsxs("label",{className:"text-[11px] font-bold t3 flex items-center gap-1",children:["من ",s.jsx(W,{value:i,onChange:c})]}),s.jsxs("label",{className:"text-[11px] font-bold t3 flex items-center gap-1",children:["إلى ",s.jsx(W,{value:b,onChange:m})]}),s.jsx("span",{className:"text-[10px] font-bold t3",children:"(حد أقصى ٩٢ يوم)"})]})]}),S&&s.jsx("div",{className:"bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-300 text-[13px] font-bold rounded-2xl p-3 mb-3",children:S}),d==="school"&&s.jsxs(s.Fragment,{children:[s.jsxs("button",{onClick:it,disabled:!e.length||$!=="",className:"btn-gold w-full lg:max-w-2xl lg:mx-auto !py-3.5 !text-[14px]",children:[$==="school"?s.jsx(M,{className:"w-4 h-4 animate-spin"}):s.jsx(R,{className:"w-5 h-5"}),$==="school"?"جاري تجهيز الملف…":`تقرير المدرسة كلها — ${o(e.length)} فصول`]}),$==="school"&&D&&s.jsx("div",{className:"text-center text-[12px] font-bold t3 mt-2","aria-live":"polite",children:D}),s.jsx("p",{className:"text-[11px] font-bold t3 mt-3 text-center",children:"ملف واحد فيه ملخص المدرسة + قسم لكل فصل. بياخد وقت أطول شوية لأنه بيتجهز صفحة صفحة على جهازك."})]}),d==="class"&&s.jsxs(s.Fragment,{children:[s.jsx("div",{className:"mb-4",children:s.jsx(V,{classes:e,value:g,onChange:l,counts:Object.fromEntries(e.map(n=>[n.id,n.student_count]))})}),s.jsxs("button",{onClick:lt,disabled:!x||$!=="",className:"btn-gold w-full lg:max-w-2xl lg:mx-auto !py-3.5 !text-[14px]",children:[$==="class"?s.jsx(M,{className:"w-4 h-4 animate-spin"}):s.jsx(R,{className:"w-5 h-5"}),$==="class"?"جاري تجهيز الملف…":`تقرير الفصل كاملًا${q?` — ${q.name}`:""}`]}),$==="class"&&D&&s.jsx("div",{className:"text-center text-[12px] font-bold t3 mt-2","aria-live":"polite",children:D})]}),d==="student"&&s.jsxs(s.Fragment,{children:[s.jsx("div",{className:"mb-4",children:s.jsx(V,{classes:e,value:g,onChange:l,counts:Object.fromEntries(e.map(n=>[n.id,n.student_count]))})}),$==="load"&&s.jsx("div",{className:"space-y-2 py-1","aria-busy":"true",children:[0,1,2,3].map(n=>s.jsx("div",{className:"skl h-[48px]",style:{opacity:1-n*.16}},n))}),x&&s.jsxs(s.Fragment,{children:[s.jsxs("div",{className:"h-sec",children:[s.jsx(J,{className:"w-4 h-4 text-navy dark:text-gold"})," كشف طالب لوحده ",s.jsxs("span",{className:"h-note",children:[o(x.students.length)," طالب"]})]}),s.jsxs("div",{className:"space-y-2",children:[x.students.map((n,f)=>s.jsxs("div",{className:"card !rounded-2xl p-3 flex items-center gap-2.5",children:[s.jsx("span",{className:"text-[11px] t3 font-bold w-5",children:o(f+1)}),s.jsx("span",{className:"font-extrabold text-[13px] t1 flex-1 truncate",children:n.name}),s.jsxs("button",{onClick:()=>dt(n.id),disabled:$!=="",className:"btn-navy !py-2 !px-3 !text-[11px] !rounded-xl",children:[$===n.id?s.jsx(M,{className:"w-3.5 h-3.5 animate-spin"}):s.jsx(R,{className:"w-3.5 h-3.5"}),$===n.id?"لحظة…":"كشف PDF"]})]},n.id)),x.students.length===0&&s.jsx("p",{className:"text-center text-sm font-bold t3 py-8",children:"مفيش طلاب في الفصل ده لسه."})]})]})]})]})]})}export{Tt as default};
