import{c as n,j as e,m as i,f as h}from"./index-DpXEoqWn.js";import{s as r}from"./date-CqvoBxZP.js";import{C as u}from"./check-CGavOEBT.js";import{D as x,U as m}from"./user-x-5ZZSZRn_.js";/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=n("Minus",[["path",{d:"M5 12h14",key:"1ays0h"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f=n("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]);function o({mark:s}){const t="w-[65%] h-[65%]";return s==="p"?e.jsx(u,{className:t,strokeWidth:3.2}):s==="a"?e.jsx(f,{className:t,strokeWidth:3.2}):s==="e"?e.jsx(x,{className:t,strokeWidth:2.6}):s==="s"?e.jsx(m,{className:t,strokeWidth:2.6}):e.jsx(p,{className:t,strokeWidth:2.6})}function y({mark:s,review:t,onClick:a,small:l,big:c}){const d=c?"w-12 h-12 !rounded-2xl":l?"w-9 h-9 !rounded-xl":"w-10 h-10 !rounded-xl";return e.jsx(i.button,{whileTap:{scale:.82},onClick:a,"aria-label":`الحالة: ${r[s]} — اضغط للتغيير`,className:`mk mk-${s} ${d} ${t?"mark-review":""}`,children:e.jsx(h,{mode:"wait",initial:!1,children:e.jsx(i.span,{initial:{scale:.4,opacity:0,rotate:-30},animate:{scale:1,opacity:1,rotate:0},exit:{scale:.4,opacity:0,rotate:30},transition:{duration:.14},className:"inline-flex items-center justify-center w-full h-full",children:e.jsx(o,{mark:s})},s)})})}function M({mark:s,label:t,small:a}){return e.jsxs("span",{className:"flex flex-col items-center gap-1",title:r[s],children:[e.jsx("span",{className:`mk mk-${s} ${a?"w-8 h-8 !rounded-lg":"w-10 h-10"}`,children:e.jsx(o,{mark:s})}),t&&e.jsx("span",{className:"text-[9px] font-bold t3",children:t})]})}export{y as M,M as a};
