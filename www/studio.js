'use strict';
const el=id=>document.getElementById(id);
const mainField=el('mathInput'), graphField=el('plotExpr'), keyboard=el('sharedKeys');
let selectedField=mainField;
function button(parent,title,action,hint=title){
  const b=document.createElement('button');b.type='button';b.textContent=title;b.title=hint;b.setAttribute('aria-label',hint);
  b.onclick=()=>action(b);parent.append(b);return b;
}
function activeField(){
  const f=state.activeMainTab==='plot'?graphField:selectedField;
  f.focus({preventScroll:true});return f;
}
function watchField(f){
  f.mathVirtualKeyboardPolicy='manual';
  f.addEventListener('focus',()=>{if(f!==graphField){selectedField=f;document.querySelectorAll('.currentRow').forEach(n=>n.classList.remove('currentRow'));f.classList.add('currentRow')}});
  f.addEventListener('paste',e=>{const raw=e.clipboardData?.getData('text/plain');if(raw){e.preventDefault();e.stopImmediatePropagation();pasteFormula(f,raw)}},true);
}
watchField(mainField);watchField(graphField);
function resetRows(){document.querySelectorAll('.extraRow').forEach(n=>n.remove());selectedField=mainField}
function addRow(){
  const row=document.createElement('div');row.className='extraRow';
  const f=document.createElement('math-field');f.dir='ltr';f.setAttribute('inputmode','none');row.append(f);
  button(row,'×',()=>{if(!f.value||confirm('این معادله حذف شود؟')){row.remove();selectedField=mainField;mainField.focus()}},'حذف معادله');
  el('editTools').before(row);watchField(f);selectedField=f;f.focus();
}
function combinedQuestion(){
  const a=[mainField,...document.querySelectorAll('.extraRow math-field')].map(f=>f.value.trim()).filter(Boolean);
  return a.length<2?a.join(''):'\\begin{cases}'+a.join('\\\\')+'\\end{cases}';
}
function normalizeDigits(s){return s.replace(/[۰-۹٠-٩]/g,x=>String(x.charCodeAt(0)&15)).replace(/٫/g,'.')}
async function pasteFormula(f,raw){
  if(raw===undefined){try{raw=await navigator.clipboard.readText()}catch{}}
  if(!raw?.trim()){
    raw=prompt('متن یا فرمول را اینجا بچسبانید. در صورت وجود، کپی داخلی پیشنهاد شده است.',clip);
    if(!raw?.trim())return;
  }
  if(f!==graphField&&/\p{Script=Arabic}/u.test(normalizeDigits(raw).replace(/[،؛؟٬]/g,''))){
    const t=el('taskText');t.value+=(t.value?'\n':'')+raw;t.focus();return;
  }
  let s=normalizeDigits(raw.trim()).replace(/^\$\$?([\s\S]*?)\$\$?$/,'$1').replace(/^\\[[(]([\s\S]*?)\\[\]) ]$/,'$1').replace(/−/g,'-');
  const latex=/[\\{}]/.test(s);
  if(!latex)s=s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,m=>'^'+Array.from(m,x=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(x)).join('')).replace(/√\s*\(/g,'sqrt(').replace(/×/g,'*').replace(/÷/g,'/');
  if(!f.isConnected)return;
  f.focus({preventScroll:true});f.insert(s,{format:latex?'latex':'ascii-math',selectionMode:'after'});f.dispatchEvent(new Event('input',{bubbles:true}));
}
const tools=el('editTools');
button(tools,'چسباندن',()=>pasteFormula(selectedField));button(tools,'کپی فرمول',b=>copyEq(b,selectedField.value));
button(tools,'＋ معادله',addRow);
const keyTabs=el('kbGrid').previousElementSibling;
keyTabs.id='keyTabs';keyTabs.dir='ltr';
const labels={basic:['123','پایه'],functions:['f(x)','توابع'],calculus:['∫','حسابان'],letters:['ABC','انگلیسی'],greek:['αβ','یونانی'],vector:['∇','برداری'],matrix:['▦','ماتریس و روابط']};
const keys=items=>items.map(([label,insert])=>({label,insert}));
KEYBOARD_TABS.vector=keys([['∇','\\nabla '],['∇²','\\nabla^2 '],['∇·','\\nabla\\cdot '],['∇×','\\nabla\\times '],['D/Dt','\\frac{D}{Dt}'],['∂','\\partial '],['∬','\\iint '],['∭','\\iiint '],['∮','\\oint '],['v⃗','\\vec{#@}'],['î','\\hat{i}'],['ĵ','\\hat{j}'],['k̂','\\hat{k}'],['·','\\cdot '],['×','\\times ']]);
KEYBOARD_TABS.matrix=keys([['2×2','\\begin{pmatrix}#?&#?\\\\#?&#?\\end{pmatrix}'],['3×3','\\begin{bmatrix}#?&#?&#?\\\\#?&#?&#?\\\\#?&#?&#?\\end{bmatrix}'],['|A|','\\det(#@)'],['Aᵀ','^{T}'],['A⁻¹','^{-1}'],...['<','>','≤','≥','≠','≈','∞','∈','→','±'].map(x=>[x,x])]);
KEYBOARD_TABS.basic[4]={label:'π',insert:'\\pi '};KEYBOARD_TABS.basic[9]={label:'x²',insert:'^2'};
for(const [id,[text,title]] of Object.entries(labels)){
  const b=keyTabs.querySelector(`[data-kb-tab=${id}]`)||document.createElement('button');b.classList.add('kb-tab-btn');b.dataset.kbTab=id;b.textContent=text;b.title=title;b.setAttribute('aria-label',title);keyTabs.append(b);
}
const bar=document.createElement('div');bar.id='keyBar';bar.dir='ltr';keyboard.append(bar);
for(const [label,cmd,title] of [['←','moveToPreviousChar','چپ'],['→','moveToNextChar','راست'],['↑','moveUp','بالا'],['↓','moveDown','پایین'],['فاصله','','فاصله'],['⌫','deleteBackward','حذف'],['C','clear','پاک کردن فرمول']]){
  button(bar,label,()=>{
    const f=activeField();if(!cmd)f.insert('\\quad ',{format:'latex',selectionMode:'after'});
    else if(cmd==='clear'){if(f.value){f.executeCommand('selectAll');f.executeCommand('deleteBackward')}}else f.executeCommand(cmd);
  },title);
}
const actions=document.createElement('div');actions.className='tools';keyboard.prepend(actions);
for(const [label,cmd,title] of [['↶','undo','واگرد'],['↷','redo','انجام مجدد'],['انتخاب همه','selectAll','انتخاب همه']])button(actions,label,()=>activeField().executeCommand(cmd),title);
button(actions,'جمع کردن',b=>{b.textContent=keyboard.classList.toggle('fold')?'نمایش کلیدها':'جمع کردن'});
for(const n of [keyboard,tools])n.addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});
function theme(mode){document.body.classList.toggle('night',mode==='night');el('theme').textContent=mode==='night'?'☀':'☾'}
theme(localStorage.eadTheme||(matchMedia('(prefers-color-scheme:dark)').matches?'night':'day'));
el('theme').onclick=()=>theme(localStorage.eadTheme=document.body.classList.contains('night')?'day':'night');
const prefs=document.createElement('details');prefs.id='preferences';prefs.innerHTML='<summary>روش حل و نوع پاسخ</summary><label>روش <input id="method" placeholder="خودکار، مثلاً جزءبه‌جزء"></label><label>پاسخ <select id="answerType"><option>دقیق</option><option>عددی</option><option>دقیق و عددی</option></select></label>';el('solveBtn').before(prefs);
function solvePreferences(){return `روش ترجیحی: ${el('method').value.trim()||'خودکار'}؛ اگر مناسب نیست علت را توضیح بده. نوع پاسخ: ${el('answerType').value}`}
let pending=false;
async function requestAPI(url,options){
  if(pending)throw Error('یک درخواست در حال اجرا است.');
  if(new URL(url).protocol!=='https:')throw Error('آدرس امن HTTPS وارد کنید.');
  const controller=new AbortController();const start=Date.now();pending=true;
  const stop=button(document.body,'توقف درخواست',()=>controller.abort());stop.id='cancelApi';
  const tick=setInterval(()=>stop.textContent=`توقف درخواست • ${Math.floor((Date.now()-start)/1000)} ثانیه`,1000);
  const timeout=setTimeout(()=>controller.abort(),120000);
  try{const res=await fetch(url,{...options,redirect:'error',signal:controller.signal});return {res,rawText:await res.text()}}
  catch(e){if(controller.signal.aborted)throw Error('درخواست متوقف شد یا زمان انتظار پایان یافت.');throw e}
  finally{pending=false;stop.remove();clearInterval(tick);clearTimeout(timeout)}
}
