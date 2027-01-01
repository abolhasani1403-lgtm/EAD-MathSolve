// Catalog: input schema, SI values and calculation stay together. No dynamic code evaluation.
(() => {
const fluids='مکانیک سیالات', heat='انتقال حرارت', math='ریاضی مهندسی', ode='دیفرانسیل';
const units={rho:{'kg/m³':1,'g/cm³':1000},V:{'m/s':1,'km/h':1/3.6},D:{m:1,cm:.01,mm:.001},mu:{'Pa·s':1,cP:.001},A:{'m²':1,'cm²':1e-4},P:{Pa:1,kPa:1000,bar:1e5},L:{m:1,cm:.01,mm:.001},Q:{'m³/s':1,'L/s':.001,'L/min':1/60000},k:{'W/(m·K)':1},h:{'W/(m²·K)':1},dT:{K:1,'Δ°C':1},m:{kg:1,g:.001},cp:{'J/(kg·K)':1,'kJ/(kg·K)':1000},t:{s:1,min:60},g:{'m/s²':1},T:{K:1},F:{N:1,kN:1000}};
const variables={rho:'چگالی',V:'سرعت',D:'قطر',mu:'گرانروی دینامیکی',A:'مساحت',P:'فشار',L:'طول یا ضخامت',Q:'دبی حجمی',k:'رسانندگی حرارتی',h:'ضریب جابه‌جایی',dT:'اختلاف دما',m:'جرم',cp:'گرمای ویژه',t:'زمان',g:'شتاب گرانش',T:'دمای مطلق',F:'نیرو',f:'ضریب دارسی',Pr:'عدد پرانتل',e:'ضریب گسیل'};
const catalog=[];
function calc(group,name,tex,fields,fn,out,note){catalog.push({group,name,tex,fields,fn,out,note})}
const pipe={rho:998,V:2,D:.05,mu:.001};
calc(fluids,'عدد رینولدز • Reynolds','Re=\\frac{\\rho VD}{\\mu}',pipe,(r,v,d,u)=>r*v*d/u,'','جریان داخلی لولهٔ دایره‌ای؛ سرعت متوسط را وارد کنید.');
calc(fluids,'دبی حجمی • Flow','Q=AV',{A:.1,V:2},(a,v)=>a*v,'m³/s','سرعت متوسط عمود بر مقطع');
calc(fluids,'دبی جرمی','\\dot m=\\rho Q',{rho:998,Q:.02},(r,q)=>r*q,'kg/s','چگالی یکنواخت در مقطع');
calc(fluids,'فشار دینامیکی','q=\\rho V^2/2',{rho:1.2,V:10},(r,v)=>r*v*v/2,'Pa','جریان با چگالی ثابت');
calc(fluids,'فشار هیدروستاتیک','\\Delta p=\\rho gL',{rho:998,g:9.81,L:5},(r,g,l)=>r*g*l,'Pa','طول برابر عمق عمودی، سیال ساکن');
calc(fluids,'افت فشار دارسی–ویسباخ','\\Delta p=f\\frac{L}{D}\\frac{\\rho V^2}{2}',{f:.02,L:10,D:.05,rho:998,V:2},(f,l,d,r,v)=>f*l/d*r*v*v/2,'Pa','لوله مستقیم، بدون افت موضعی؛ ضریب دارسی نه فنینگ');
calc(fluids,'هاگن–پوازوی','Q=\\frac{\\pi D^4\\Delta p}{128\\mu L}',{D:.001,P:100,mu:.001,L:1},(d,p,u,l)=>Math.PI*d**4*p/(128*u*l),'m³/s','فشار را به صورت افت فشار وارد کنید؛ جریان آرام نیوتنی کاملاً توسعه‌یافته');
calc(fluids,'توان هیدرولیکی','W=\\Delta p Q',{P:100000,Q:.01},(p,q)=>p*q,'W','افزایش فشار و دبی، بدون احتساب بازده');
calc(fluids,'عدد فرود','Fr=V/\\sqrt{gL}',{V:3,g:9.81,L:1},(v,g,l)=>v/Math.sqrt(g*l),'','طول مشخصه برای کانال باز برابر عمق هیدرولیکی است.');
calc(fluids,'گرانروی سینماتیکی','\\nu=\\mu/\\rho',{mu:.001,rho:998},(u,r)=>u/r,'m²/s','خواص را در یک دما وارد کنید.');
calc(heat,'هدایت دیواره تخت • Fourier','\\dot Q=kA\\Delta T/L',{k:.8,A:2,dT:10,L:.1},(k,a,d,l)=>k*a*d/l,'W','پایا و یک‌بعدی، بدون تولید داخلی، رسانندگی ثابت');
calc(heat,'جابه‌جایی نیوتن','\\dot Q=hA\\Delta T',{h:20,A:2,dT:15},(h,a,d)=>h*a*d,'W','دمای سطح منهای دمای توده سیال');
calc(heat,'مقاومت هدایت','R=L/(kA)',{L:.1,k:.8,A:2},(l,k,a)=>l/k/a,'K/W','دیوار تخت همگن');
calc(heat,'مقاومت جابه‌جایی','R=1/(hA)',{h:20,A:2},(h,a)=>1/h/a,'K/W','ضریب یکنواخت روی سطح');
calc(heat,'عدد ناسلت • Nusselt','Nu=hL/k',{h:20,L:.1,k:.026},(h,l,k)=>h*l/k,'','رسانندگی مربوط به سیال است.');
calc(heat,'عدد بیو • Biot','Bi=hL/k',{h:20,L:.01,k:200},(h,l,k)=>h*l/k,'','طول مشخصه برابر حجم به سطح و رسانندگی مربوط به جامد است.');
calc(heat,'عدد پرانتل • Prandtl','Pr=\\mu c_p/k',{mu:.001,cp:4180,k:.6},(u,c,k)=>u*c/k,'','خواص سیال در دمای یکسان');
calc(heat,'پخشایی حرارتی','\\alpha=k/(\\rho c_p)',{k:.6,rho:998,cp:4180},(k,r,c)=>k/r/c,'m²/s','خواص در دمای یکسان');
calc(heat,'انرژی گرمای محسوس','Q=m c_p\\Delta T',{m:1,cp:4180,dT:10},(m,c,d)=>m*c*d,'J','فشار و گرمای ویژه ثابت، بدون تغییر فاز');
calc(heat,'شعاع بحرانی عایق استوانه','r_c=k/h',{k:.04,h:10},(k,h)=>k/h,'m','استوانه بلند، جابه‌جایی خارجی ثابت و بدون تابش');
calc(heat,'تابش گسیلی • Stefan–Boltzmann','E=\\varepsilon\\sigma T^4',{e:.9,T:300},(e,t)=>e*5.670374419e-8*t**4,'W/m²','توان گسیلی واحد سطح، نه تابش خالص؛ دما به کلوین');
function templates(group,rows){for(const [name,tex,note] of rows)catalog.push({group,name,tex,note})}
templates(fluids,[
 ['برنولی • Bernoulli','p/\\rho+V^2/2+gz=C','فشار، سرعت و ارتفاع در دو نقطه، چگالی و مجهول؛ پایا، تراکم‌ناپذیر، بدون اتلاف و کار محوری روی خط جریان'],
 ['ناویر–استوکس','\\rho D\\mathbf v/Dt=-\\nabla p+\\mu\\nabla^2\\mathbf v+\\rho\\mathbf g','سیال نیوتنی تراکم‌ناپذیر با خواص ثابت؛ هندسه، فرضیات و شرایط مرزی و اولیه را مشخص کنید.'],
 ['پیوستگی تراکم‌پذیر','\\partial_t\\rho+\\nabla\\cdot(\\rho\\mathbf v)=0','میدان چگالی و بردار سرعت، دستگاه مختصات و مجهول'],
 ['ورتیسیته','\\boldsymbol\\omega=\\nabla\\times\\mathbf v','مؤلفه‌های سرعت و دستگاه مختصات'],
 ['اویلر','\\rho D\\mathbf v/Dt=-\\nabla p+\\rho\\mathbf g','جریان غیرلزج؛ میدان سرعت، چگالی، شرایط مرزی و خواسته']]);
templates(heat,[['معادله گرما','\\rho c_p\\partial_t T=\\nabla\\cdot(k\\nabla T)+\\dot q','هندسه، خواص، تولید حرارت حجمی، شرایط مرزی و اولیه'],['مبدل حرارتی LMTD','\\dot Q=UA\\frac{\\Delta T_1-\\Delta T_2}{\\ln(\\Delta T_1/\\Delta T_2)}','آرایش همسو یا ناهمسو، دماهای ورودی و خروجی، سطح و ضریب کلی'],['هدایت شعاعی استوانه','R=\\ln(r_2/r_1)/(2\\pi kL)','شعاع داخلی و خارجی، طول و رسانندگی ثابت؛ هدایت پایا']]);
templates(math,[['گرادیان','\\nabla f','تابع اسکالر و مختصات'],['دیورژانس','\\nabla\\cdot\\mathbf F','میدان برداری و مختصات'],['کرل','\\nabla\\times\\mathbf F','میدان برداری و مختصات'],['لاپلاسین کروی','\\nabla^2 f(r,\\theta,\\phi)','تابع و قرارداد زاویه‌ها'],['تبدیل لاپلاس','\\mathcal L\\{f(t)\\}','تابع و دامنه و پارامترها'],['تبدیل معکوس لاپلاس','\\mathcal L^{-1}\\{F(s)\\}','تابع در حوزه s'],['سری فوریه','f(x)\\sim a_0/2+\\sum_{n=1}^{\\infty}(a_n\\cos nx+b_n\\sin nx)','تابع با دوره ۲π و بازه تعریف آن']]);
templates(ode,[['جدایی‌پذیر',"y'=f(x)g(y)",'توابع و شرط اولیه، بررسی جواب‌های ثابت'],['خطی مرتبه اول',"y'+p(x)y=q(x)",'توابع p و q و شرط اولیه'],['مرتبه دوم',"ay''+by'+cy=f(x)",'ضرایب، تابع سمت راست، شرایط اولیه یا مرزی'],['اویلر–کوشی',"ax^2y''+bxy'+cy=f(x)",'ضرایب، تابع سمت راست، دامنه و شرایط اولیه']]);
const box=document.createElement('section');box.id='library';el('tab-engineering').prepend(box);
box.innerHTML=`<h2>کتابخانهٔ مهندسی</h2><p>محاسبهٔ محلی بدون اینترنت انجام می‌شود. الگوها را می‌توانید برای حل با مدل به ویرایشگر بفرستید.</p><input type="search" id="findTool" placeholder="جست‌وجو؛ مثلاً برنولی یا Re" aria-label="جستجوی ابزار"><div class="tools" id="groups"></div><div id="toolList"></div><div id="toolDetail" hidden></div>`;
let group='همه';const detail=el('toolDetail'),list=el('toolList');
const norm=s=>s.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s‌]/g,'');
function refresh(){
  detail.hidden=true;list.hidden=false;list.replaceChildren();
  for(const b of el('groups').children)b.classList.toggle('chosen',b.textContent===group);
  for(const item of catalog){if((group==='همه'||item.group===group)&&norm(item.name+item.tex).includes(norm(el('findTool').value))){
    const b=button(list,item.name,()=>openTool(item));const tag=document.createElement('small');tag.textContent=item.fn?'محاسبهٔ محلی':'الگوی حل';b.append(tag);
  }}if(!list.children.length)list.textContent='موردی پیدا نشد.';
}
for(const name of ['همه',fluids,heat,math,ode])button(el('groups'),name,()=>{group=name;refresh()});
el('findTool').oninput=refresh;refresh();
function openTool(item){
  list.hidden=true;detail.hidden=false;detail.replaceChildren();button(detail,'بازگشت به فهرست',refresh);
  const add=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;detail.append(n);return n};
  add('h3',item.name);const eq=add('div');eq.dir='ltr';eq.className='formula';renderLatex(eq,item.tex,true);add('p',item.note);
  const inputs=[];
  for(const [k,v] of Object.entries(item.fields||{})){
    const label=add('label',variables[k]+' • '+k);const input=document.createElement('input');input.value=v;input.dir='ltr';input.inputMode='decimal';label.append(input);
    const select=document.createElement('select');select.dir='ltr';select.setAttribute('aria-label','واحد '+variables[k]);
    for(const [unit,mult] of Object.entries(units[k]||{'—':1}))select.add(new Option(unit,mult));label.append(select);inputs.push({k,input,select});
  }
  const result=add('output');result.setAttribute('aria-live','polite');detail.oninput=()=>result.textContent='';
  if(item.fn)button(detail,'محاسبهٔ محلی',()=>{
    const a=inputs.map(({k,input,select})=>{const n=normalizeDigits(input.value.trim());const x=Number(n)*Number(select.value);return !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(n)||(k!=='dT'&&x<=0&&!(k==='e'&&x===0))||(k==='e'&&x>1)?NaN:x});
    const y=item.fn(...a);if(!a.every(Number.isFinite)||!Number.isFinite(y)){result.textContent='داده‌ها را بررسی کنید؛ مقادیر مثبت، اختلاف دمای علامت‌دار و گسیل بین صفر و یک.';return}
    const hint=item===catalog[0]?(y<2300?'آرام':y<4000?'گذار':'آشفته'):'';
    result.textContent='ورودی‌های SI: '+inputs.map(({k},i)=>`${k}=${+a[i].toPrecision(8)}`).join(' ، ')+'\nنتیجه: '+Number(y.toPrecision(9))+' '+item.out+' '+hint;
  }).className='primary';
  button(detail,'انتقال به ویرایشگر',()=>{
    if((combinedQuestion()||el('taskText').value)&&!confirm('سؤال فعلی جایگزین شود؟'))return;
    setTask(item.name+'\n'+item.note+'\n'+inputs.map(({k,input,select})=>variables[k]+' = '+input.value+' '+select.selectedOptions[0].text).join('\n')+(item.fn?'\nنتیجه را با تبدیل واحد و تحلیل فیزیکی به دست بیاور.':'\nداده‌ها و خواسته: '));
    mainField.value=item.tex;switchMainTab('solver');el('taskText').focus();mainField.scrollIntoView({block:'center'});
  });
}
})();
