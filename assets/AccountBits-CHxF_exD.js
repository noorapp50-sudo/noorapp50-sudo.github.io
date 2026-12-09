import{c as l,r as n,p as h,j as e,q as x,t as p,u as m,L as y,v as u,w as g}from"./index-DpXEoqWn.js";/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=l("LogOut",[["path",{d:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",key:"1uf3rs"}],["polyline",{points:"16 17 21 12 16 7",key:"1gabdz"}],["line",{x1:"21",x2:"9",y1:"12",y2:"12",key:"1uyos4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f=l("MonitorSmartphone",[["path",{d:"M18 8V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8",key:"10dyio"}],["path",{d:"M10 19v-3.96 3.15",key:"1irgej"}],["path",{d:"M7 19h5",key:"qswx4l"}],["rect",{width:"6",height:"10",x:"16",y:"12",rx:"2",key:"1egngj"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b=l("Moon",[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",key:"a7tn18"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v=l("Palette",[["circle",{cx:"13.5",cy:"6.5",r:".5",fill:"currentColor",key:"1okk4w"}],["circle",{cx:"17.5",cy:"10.5",r:".5",fill:"currentColor",key:"f64h9f"}],["circle",{cx:"8.5",cy:"7.5",r:".5",fill:"currentColor",key:"fotxhn"}],["circle",{cx:"6.5",cy:"12.5",r:".5",fill:"currentColor",key:"qy21gx"}],["path",{d:"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z",key:"12rzf8"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j=l("Smartphone",[["rect",{width:"14",height:"20",x:"5",y:"2",rx:"2",ry:"2",key:"1yt0o3"}],["path",{d:"M12 18h.01",key:"mhygvu"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N=l("Sun",[["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"m4.93 4.93 1.41 1.41",key:"149t6j"}],["path",{d:"m17.66 17.66 1.41 1.41",key:"ptbguv"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"m6.34 17.66-1.41 1.41",key:"1m8zz5"}],["path",{d:"m19.07 4.93-1.41 1.41",key:"1shlcs"}]]);function M(){const[a,r]=n.useState(h());return e.jsx("div",{className:"grid grid-cols-3 gap-1.5 p-1.5 soft rounded-2xl",children:[{id:"light",label:"فاتح",Icon:N},{id:"dark",label:"غامق",Icon:b},{id:"auto",label:"تلقائي",Icon:f}].map(({id:t,label:c,Icon:o})=>e.jsxs("button",{onClick:()=>{r(t),x(t)},className:`flex items-center justify-center gap-1.5 py-3 rounded-xl text-[13px] font-bold transition-colors ${a===t?"bg-white dark:bg-[#121e38] t1 shadow-sm border hair":"t3"}`,children:[e.jsx(o,{className:"w-4 h-4"})," ",c]},t))})}function S(){const[a,r]=n.useState(p());return e.jsx("div",{className:"grid grid-cols-5 gap-1 p-1.5 soft rounded-2xl",children:[{id:"xs",label:"صغير جدًا"},{id:"s",label:"صغير"},{id:"m",label:"عادي"},{id:"l",label:"كبير"},{id:"xl",label:"كبير جدًا"}].map(({id:t,label:c})=>e.jsx("button",{onClick:()=>{r(t),m(t)},className:`flex items-center justify-center gap-1 py-3 px-0.5 rounded-xl font-bold transition-colors leading-4 text-center ${a===t?"bg-white dark:bg-[#121e38] t1 shadow-sm border hair":"t3"} ${t==="xs"?"text-[11px]":t==="xl"?"text-[14px]":"text-[12px]"}`,children:c},t))})}function C(){const[a,r]=n.useState(null),[t,c]=n.useState(""),o=()=>g().then(r).catch(()=>r([]));n.useEffect(()=>{o()},[]);const i=s=>new Date(s).toLocaleString("ar-EG",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}),d=s=>s?/iPhone/.test(s)?"آيفون":/Android/.test(s)?"أندرويد":/Windows/.test(s)?"ويندوز":/Mac/.test(s)?"ماك":"متصفح":"جهاز غير معروف";return e.jsxs("div",{className:"card p-5",children:[e.jsxs("h3",{className:"h-sec",children:[e.jsx(j,{className:"w-4 h-4 text-gold-deep"})," الأجهزة المسجلة",e.jsx("span",{className:"h-note",children:"تقدر تدخل من أكتر من موبايل"})]}),!a&&e.jsxs("div",{className:"flex items-center gap-2 t3 py-2",children:[e.jsx(y,{className:"w-3.5 h-3.5 animate-spin"}),e.jsx("span",{className:"text-xs font-bold",children:"بيحمل..."})]}),e.jsx("div",{className:"space-y-2",children:(a||[]).map(s=>e.jsxs("div",{className:"flex items-center gap-2.5 soft rounded-2xl px-4 py-3",children:[e.jsx("span",{className:`w-2 h-2 rounded-full shrink-0 ${s.current?"bg-emerald-500":"bg-slate-300 dark:bg-slate-600"}`}),e.jsxs("span",{className:"flex-1 text-[12px] font-bold t1",children:[d(s.user_agent),s.current?" (الجهاز ده)":""]}),e.jsxs("span",{className:"text-[12px] font-semibold t3",children:["آخر نشاط ",i(s.last_seen_at)]})]},s.token))}),a&&a.length>1&&e.jsxs("button",{onClick:async()=>{await u().catch(()=>{}),c("اتسجل الخروج من كل الأجهزة التانية ✓"),setTimeout(()=>c(""),2200),o()},className:"mt-3 flex items-center gap-1.5 font-bold text-xs bg-red-50 dark:bg-red-950/40 text-red-500 dark:text-red-400 rounded-xl px-3.5 py-2.5",children:[e.jsx(k,{className:"w-3.5 h-3.5"})," تسجيل الخروج من باقي الأجهزة"]}),t&&e.jsx("p",{className:"text-[12px] font-bold text-emerald-600 dark:text-emerald-400 mt-2",children:t})]})}export{C as D,k as L,v as P,S,M as T};
