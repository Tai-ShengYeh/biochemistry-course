/* 上課流程元件（第 12–17 週）：放在 reveal.js 之後、Reveal.initialize 之前。
   原則：老師只要一直按「下一頁」。答案、標號、互動圖的每一步都是 fragment；
   元件狀態 = 這一頁已出現的 fragment 數，所以往回按也會還原。也可以直接點按鈕。
   不存資料、不上傳。快速鍵：T 顯示／隱藏計時，H 老師提示。 */
(() => {
 const $=(s,r=document)=>[...r.querySelectorAll(s)];
 const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
 const ev=(host,n=1)=>{const a=[];for(let i=0;i<n;i++){const s=el('span','fragment ev');s.setAttribute('aria-hidden','true');host.append(s);a.push(s);}return a;};
 const shown=a=>a.filter(s=>s.classList.contains('visible')).length;
 const syncs=[];
 const reg=(node,fn)=>syncs.push({section:node.closest('section'),fn});
 const tap=(b,fn)=>b.addEventListener('click',e=>{e.stopPropagation();fn(e);b.blur();}); // blur：空白鍵繼續翻頁

 /* 路線圖 */
 const ROUTE=[[12,'能量規則'],[13,'葡萄糖→丙酮酸'],[14,'乙醯CoA→循環'],[15,'電子鏈→ATP'],[16,'脂肪、胺基酸'],[17,'誰決定燒哪個']];
 $('.routemap').forEach(m=>{const w=+m.dataset.week;
  m.innerHTML=ROUTE.map(([k,t])=>k<w
   ?`<a class="done" href="w${k}.html" target="_blank" rel="noopener" title="開第 ${k} 週投影片 · Mở bài tuần ${k}">W${k} ${t} ↗</a>`
   :`<span class="${k===w?'here':''}">${k===w?'📍':''}W${k} ${t}</span>`).join('<i>›</i>');
  $('a',m).forEach(a=>a.addEventListener('click',e=>e.stopPropagation()));});

 /* 投票：有 data-answer → 按下一頁公布；data-guess → 只先猜，不公布 */
 $('.vote').forEach(v=>{
  const btns=$('.opts button',v),ans=v.dataset.answer,guess=v.hasAttribute('data-guess');
  const fb=el('p','fb');fb.setAttribute('role','status');v.append(fb);
  const clear=()=>{btns.forEach(b=>b.classList.remove('pick','ok','no'));fb.className='fb';fb.textContent=guess?(v.dataset.hold||''):'';};
  const reveal=()=>{clear();btns.forEach(b=>{if(b.dataset.v===ans)b.classList.add('ok');});fb.className='fb ok';fb.textContent=v.dataset.ok;};
  const f=guess?[]:ev(v);let was=0;
  btns.forEach(b=>tap(b,()=>{
   if(guess){btns.forEach(x=>x.classList.toggle('pick',x===b));return;}
   if(b.dataset.v===ans)reveal();else{clear();b.classList.add('no');fb.className='fb no';fb.textContent=b.dataset.no||v.dataset.no;}
  }));
  clear();
  reg(v,()=>{const n=shown(f);if(n&&!was)reveal();if(!n&&was)clear();was=n;});
 });

 /* 標號圖：點圖放大，再點或按任何鍵回來 */
 $('.labrow>img').forEach(i=>i.addEventListener('click',e=>{e.stopPropagation();
  const z=el('div','zoomed');z.append(i.cloneNode());document.body.append(z);
  const key=k=>{k.preventDefault();k.stopPropagation();off();};
  const off=()=>{z.remove();document.removeEventListener('keydown',key,true);};
  z.addEventListener('click',off);document.addEventListener('keydown',key,true);}));

 /* 互動圖：CW[name]() → {n:按「下一頁」的步數, draw(state)→{svg,vb,msg}, buttons} */
 const CW={};
 const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.z||24}" text-anchor="${o.a||'middle'}" fill="${o.f||'#1F2933'}" font-weight="${o.w||400}">${s}</text>`;
 const R=(x,y,w,h,f,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r??12}" fill="${f}" stroke="${o.s||'none'}" stroke-width="${o.sw||2}" opacity="${o.o??1}"/>`;
 const C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 const L=(d,c,o={})=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${o.sw||5}" class="${o.flow?'flowdash':''}" opacity="${o.o??1}" ${o.m===false?'':'marker-end="url(#ah)"'} stroke-linecap="round"/>`;
 const DEF='<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>';
 const carbons=(x,y,n,f='#37474F',r=13)=>Array.from({length:n},(_,i)=>(i?`<path d="M${x+(i-1)*r*2.5+r} ${y}h${r*.5}" stroke="${f}" stroke-width="4"/>`:'')+C(x+i*r*2.5,y,r,f)+T(x+i*r*2.5,y+6,'C',{z:16,f:'#fff',w:700})).join('');

 /* W12 山：ΔG 與活化能 */
 CW.hill=()=>({n:2,buttons:[['沒有酵素',0],['加酵素',1],['看 ΔG',2]],draw(s){
  const top=s>=1?170:60,c=s>=1?'#16865A':'#C8532B';
  const path=t=>`M90 250 H300 C380 250 390 ${t} 470 ${t} C560 ${t} 580 360 690 360 H900`;
  return {vb:'0 20 1200 380',svg:T(190,235,'反應物 Chất phản ứng',{z:22})+T(800,392,'產物 Sản phẩm',{z:22})
   +(s>=1?L(path(60),'#D8B9AC',{m:false}):'')+L(path(top),c,{m:false,sw:7})
   +L(`M470 250V${top+14}`,c,{sw:4})+T(640,top+20,'山頂：多快？',{a:'start',z:26,f:c,w:700})
   +L('M300 250H960','#9AAEB5',{m:false,sw:2})
   +(s>=2?L('M930 255V350','#1F4E5F',{sw:6})+T(950,312,'ΔG：會不會？',{a:'start',z:28,f:'#1F4E5F',w:700}):''),
   msg:['山很高，反應很慢。|Núi cao → phản ứng chậm','酵素降低山頂，變快。|Enzyme hạ đỉnh núi → nhanh hơn','兩邊的高低差沒變：ΔG 不變。|Chênh lệch hai bên không đổi: ΔG không đổi'][s]};}});

 /* W12 能量耦合 */
 CW.couple=()=>({n:3,buttons:[['只有 +20',0],['+20，1 個 ATP',1],['+35，1 個 ATP',2],['+35，2 個 ATP',3]],draw(s){
  const up=[20,20,35,35][s],k=[0,1,1,2][s],net=Math.round((up-30.5*k)*10)/10,sc=3.1,z=200;
  let g=L(`M60 ${z}H760`,'#46666F',{m:false,sw:3})+T(70,z-10,'0',{z:20,a:'start'});
  g+=R(130,z-up*sc,150,up*sc,'#C8532B')+T(205,z-up*sc-12,`需要 +${up}`,{w:700})+T(205,z+30,'吸能反應',{z:22});
  for(let i=0;i<k;i++)g+=R(350,z+i*30.5*sc,150,30.5*sc-3,'#2E7D8A')+T(425,z+i*30.5*sc+55,'ATP −30.5',{f:'#fff',z:22,w:700});
  if(!k)g+=T(425,z+32,'（沒有 ATP）',{z:20,f:'#5C767F'});
  const h=Math.max(4,Math.abs(net)*sc),ok=net<0;g+=R(580,ok?z:z-h,150,h,ok?'#16865A':'#C8382F')+T(655,ok?z-14:z-h-12,`淨 ${net>0?'+':'−'}${Math.abs(net)}`,{w:700});
  g+=R(800,95,370,210,ok?'#E3F4EC':'#FBE5E3',{r:18})+T(985,175,ok?'⭕ 會發生':'❌ 不會發生',{z:42,w:700,f:ok?'#116B47':'#B3261E'})+T(985,220,ok?'Xảy ra':'Không xảy ra',{z:22})+T(985,270,ok?'淨 ΔG 小於 0':'淨 ΔG 大於 0',{z:24});
  return {svg:g,vb:'0 40 1200 360',msg:['+20 單獨：推不動。|Một mình: không xảy ra','+20 − 30.5 = −10.5，會發生！|Ghép với 1 ATP: −10.5 kJ/mol','+35 − 30.5 = +4.5，還不夠。|Vẫn chưa đủ','+35 − 61 = −26，夠了！|2 ATP: đủ rồi!'][s]};}});

 /* W13 錢包：先花再賺 */
 CW.coins=()=>({n:6,buttons:'step',draw(s){
  const spend=[0,1,2,2,2,2,2][s],earn=[0,0,0,0,0,2,4][s],nadh=s>=4?2:0,net=earn-spend;
  let g=T(330,40,['葡萄糖','第 1 步：花 1 ATP','第 3 步：再花 1 ATP','裂開：6C → 兩個 3C','第 6 步：做 NADH（×2）','第 7 步：賺 ATP（×2）','第 10 步：再賺（×2）'][s],{z:30,w:700,f:'#1F4E5F'});
  if(s<3)g+=carbons(250,160,6)+T(330,215,'6 個碳',{z:22});
  else for(const y of [125,260])g+=carbons(90,y,3)+T(122,y+44,s===6?'丙酮酸 3C':'3 個碳',{z:20})+(s>=4?R(220,y-22,110,44,'#6B4FA0')+T(275,y+7,'NADH',{z:20,f:'#fff',w:700}):'')+(s>=5?R(350,y-22,110,44,'#F5D27A')+T(405,y+8,'+1 ATP',{z:20,w:700}):'')+(s>=6?R(480,y-22,110,44,'#F5D27A')+T(535,y+8,'+1 ATP',{z:20,w:700}):'');
  const coin=(y,n,f,lab)=>T(710,y,lab,{z:24,w:700,a:'start'})+Array.from({length:n},(_,i)=>C(900+i*56,y-9,24,f)+T(900+i*56,y-4,'ATP',{z:15,w:700})).join('');
  g+=R(680,20,490,340,'#F7FBFC',{s:'#D9E7EC',r:18})+T(925,62,'👛 ATP 錢包',{z:26,w:700})
   +coin(120,spend,'#F2B8A5','花 Tốn')+coin(188,earn,'#F5D27A','賺 Được')
   +L('M710 218H1140','#9AAEB5',{m:false,sw:2})+T(710,268,`淨得 Ròng：${earn} − ${spend} = ${net<0?'−'+(-net):net}`,{a:'start',z:30,w:700,f:net>0?'#116B47':'#B3261E'})
   +T(710,325,`NADH：${nadh} 個（不是 ATP）`,{a:'start',z:24,f:'#6B4FA0',w:700});
  return {svg:g,vb:'20 -5 1160 380',msg:['一個葡萄糖開始。|Bắt đầu: 1 glucose','先花錢：投資期。|Tốn trước: giai đoạn đầu tư','共花 2 ATP。|Tổng cộng tốn 2 ATP','一個變兩個，後面都 ×2。|1 thành 2 → từ đây ×2','兩邊各做 1 個 NADH。|Mỗi bên tạo 1 NADH','兩邊各賺 1 ATP。|Mỗi bên được 1 ATP','賺 4、花 2，淨得 2。|Được 4, tốn 2, ròng 2'][s]};}});

 /* W13 NAD⁺ 庫存 */
 CW.nad=()=>({n:5,buttons:[['開始',0],['糖解 1 次',1],['糖解 2 次',2],['第 3 次？',3],['發酵',4],['再糖解',5]],draw(s){
  const nad=[4,2,0,0,4,2][s],atp=[0,2,4,4,4,6][s],stop=s===3;
  let g=T(300,40,'NAD⁺（空車 xe trống）',{z:24,w:700,f:'#2E7D8A'})+T(300,345,'NADH（載著電子 chở electron）',{z:24,w:700,f:'#6B4FA0'});
  for(let i=0;i<4;i++){const free=i<nad;g+=R(80+i*115,free?60:250,100,60,free?'#2E7D8A':'#6B4FA0')+T(130+i*115,free?98:288,free?'NAD⁺':'NADH',{z:20,f:'#fff',w:700});}
  const g1=s===1||s===2||s===5;g+=L('M575 100C640 140 640 230 575 275','#C8532B',{o:g1?1:.15})+T(640,195,g1?'糖解':'',{z:26,a:'start',f:'#C8532B',w:700})
   +L('M45 280C-10 230 -10 140 45 95','#16865A',{o:s===4?1:.15})+T(300,195,s===4?'發酵：NADH → NAD⁺':'',{z:28,f:'#16865A',w:700});
  g+=R(810,55,360,250,stop?'#FBE5E3':'#E3F4EC',{r:18})+T(990,130,stop?'🛑 糖解停了':s===4?'🔄 空車回來':'✅ 可以糖解',{z:34,w:700,f:stop?'#B3261E':'#116B47'})+T(990,185,`糖解共淨得 ${atp} ATP`,{z:24})+T(990,240,s===4?'發酵不另外做 ATP':'',{z:24,f:'#B3261E',w:700});
  return {svg:g,vb:'-25 0 1220 365',msg:['NAD⁺ 像空車，來載電子。|NAD⁺ như xe trống chở electron','一個葡萄糖用 2 個 NAD⁺。|1 glucose dùng 2 NAD⁺','空車用完了。|Hết xe trống','沒有 NAD⁺，糖解就停。|Hết NAD⁺ → đường phân dừng','發酵把空車開回來。|Lên men tái tạo NAD⁺','糖解又可以做了。|Đường phân lại tiếp tục'][s]};}});

 /* W14 循環：一步一步數碳（不追蹤是哪一個碳） */
 CW.cycle=()=>({n:6,buttons:'step',draw(s){
  const P=[[300,60,'草醯乙酸',4],[520,115,'檸檬酸',6],[570,235,'α-酮戊二酸',5],[450,350,'琥珀醯CoA',4],[170,350,'琥珀酸',4],[60,225,'蘋果酸',4]];
  const at=s===6?0:s,co2=s>=3?2:s>=2?1:0,nadh=s>=6?3:s>=3?2:s>=2?1:0,gtp=s>=4?1:0,fad=s>=5?1:0;
  let g='<ellipse cx="315" cy="208" rx="245" ry="148" fill="none" stroke="#D9E7EC" stroke-width="16"/>';
  P.forEach(([x,y,n,c],i)=>{const on=i===at;g+=R(x-88,y-30,176,60,on?'#C8532B':i<s||s===6?'#CFE5E0':'#EEF4F6',{r:30})+T(x,y+1,n,{z:23,w:700,f:on?'#fff':'#1F4E5F'})+T(x,y+22,c+'C',{z:18,f:on?'#fff':'#46666F'});});
  const n=[4,6,5,4,4,4,4][s];g+=carbons(315-(n-1)*16.25,195,n)+T(315,248,`現在 ${n} 個碳`,{z:26,w:700});
  if(s===1)g+=T(640,52,'＋乙醯CoA 2C',{z:24,f:'#C8532B',w:700})+L('M600 62L572 80','#C8532B');
  const row=(y,f,l,k)=>R(770,y,400,64,k?f:'#F1F5F6',{r:14})+T(795,y+42,l,{a:'start',z:28,w:700,f:k?'#fff':'#5C767F'})+T(1145,y+44,k,{a:'end',z:36,w:700,f:k?'#fff':'#5C767F'});
  g+=T(970,66,'一圈的帳 Sổ một vòng',{z:24,w:700})+row(84,'#6B4FA0','NADH',nadh)+row(158,'#2E7D8A','FADH₂',fad)+row(232,'#9A6500','GTP',gtp)+row(306,'#C8382F','CO₂',co2);
  return {svg:g,vb:'-40 20 1225 370',msg:['草醯乙酸在等，有 4 個碳。|Oxaloacetate đang chờ: 4C','4C ＋ 2C ＝ 6C 檸檬酸。|4C + 2C = 6C citrate','放 CO₂，做 NADH，剩 5C。|Thải CO₂, tạo NADH, còn 5C','再放 CO₂、做 NADH，剩 4C。|Thải CO₂, tạo NADH, còn 4C','做 1 個 GTP。|Tạo 1 GTP','做 1 個 FADH₂。|Tạo 1 FADH₂','第 3 個 NADH。草醯乙酸回來了！|NADH thứ 3. Oxaloacetate trở lại!'][s]};}});

 /* W15 粒線體內膜 */
 const mem=o=>{const X={I:150,II:290,III:450,IV:640},act=o.act||['I','II','III','IV'];
  let g=R(-20,20,1220,150,'#FDECE6',{r:0,o:.25+.75*o.grad})+R(-20,170,1220,60,'#EBD9A8',{r:0})+R(-20,230,1220,165,'#EAF3EE',{r:0})
   +T(1185,48,'膜間隙 Khoang gian màng',{a:'end',z:22,f:'#8A3B1E',w:700})+T(1185,382,'基質 Chất nền',{a:'end',z:22,f:'#1F6B4A',w:700})+T(1185,207,'內膜 Màng trong',{a:'end',z:20,f:'#6B5310'});
  const H=Math.round(o.grad*13);for(let i=0;i<H;i++)g+=C(30+i*68,52+(i%3)*22,15,'#E0563B')+T(30+i*68,57+(i%3)*22,'H⁺',{z:15,f:'#fff',w:700});
  const box=(k,f,y=150,h=110)=>R(X[k]-42,y,84,h,f,{r:18,o:act.includes(k)?1:.25})+T(X[k],y+h/2+10,k,{z:30,f:'#fff',w:700});
  g+=box('I','#4C7FB8')+box('II','#5E9B63',198,66)+box('III','#8264AB')+box('IV',o.block?'#777':'#C4576A');
  const route=o.from==='II'?'M290 300V275M335 205H400M500 205H590M640 262V282':'M150 296V268M200 205H400M500 205H590M640 262V282';
  g+=route.split(/(?=M)/).map(d=>L(d,'#E0A000',{flow:o.e,sw:7,o:o.e?1:.2})).join('');
  ['I','III','IV'].forEach(k=>{if(act.includes(k)&&o.e)g+=L(`M${X[k]} 146V116`,'#E0563B',{sw:7});});
  g+=o.from==='II'?T(290,328,'FADH₂',{z:26,w:700,f:'#1F6B4A'}):T(150,325,'NADH',{z:26,w:700,f:'#1F6B4A'});
  g+=T(640,315,o.block?'☠ 氰化物擋住':o.o2?'O₂ → H₂O':'沒有 O₂',{z:24,w:700,f:o.block||!o.o2?'#B3261E':'#1F4E5F'});
  g+=R(908,150,44,66,'#F0B95A',{r:8})+`<g class="${o.atp?'spin':''}">${C(930,255,46,'#E39A2D')}${R(924,214,12,82,'#9A6500',{r:4})}${R(889,249,82,12,'#9A6500',{r:4})}</g>`+T(930,335,'ATP 合成酶',{z:22,w:700});
  if(o.atp)g+=L('M930 112V144','#E0563B',{sw:7})+T(1070,275,'⚡ ATP',{z:36,w:700,f:'#116B47'});else g+=T(1070,275,'✖ ATP',{z:34,w:700,f:'#B3261E'});
  if(o.leak)g+=R(772,168,36,64,'#fff',{r:4})+L('M790 112V268','#E0563B',{sw:7,flow:true})+T(790,305,'H⁺ 漏',{z:22,w:700,f:'#B3261E'})+T(790,365,'🔥 發熱',{z:28,w:700,f:'#B3261E'});
  return g;};
 CW.pump=()=>({n:2,buttons:[['NADH 進來',0],['FADH₂ 進來',1],['NADH 再看一次',2]],draw(s){
  return {svg:mem(s===1?{from:'II',act:['II','III','IV'],e:1,o2:1,grad:.6,atp:1}:{act:['I','III','IV'],e:1,o2:1,grad:1,atp:1}),vb:'-20 20 1220 375',
   msg:['NADH 走 I → III → IV：3 個幫浦。|NADH: đi qua 3 bơm','FADH₂ 走 II → III → IV：2 個幫浦。|FADH₂: đi qua 2 bơm (II không bơm)','多一個幫浦，ATP 就比較多。|Nhiều bơm hơn → nhiều ATP hơn'][s]};}});
 CW.dam=()=>({n:3,buttons:[['正常',0],['沒有氧氣',1],['氰化物',2],['解偶聯劑',3]],draw(s){
  return {svg:mem([{e:1,o2:1,grad:1,atp:1},{e:0,o2:0,grad:0,atp:0},{e:0,o2:1,grad:0,atp:0,block:1},{e:1,o2:1,grad:.15,atp:0,leak:1}][s]),vb:'-20 20 1220 375',
   msg:['電子走 → 泵 H⁺ → 做 ATP。|Electron chạy → bơm H⁺ → tạo ATP','沒人接電子，整條停下來。|Không ai nhận electron → dừng hết','有氧也沒用，IV 被擋住。|Có oxy cũng vô ích: IV bị chặn','電子照走，H⁺ 漏光，只發熱。|Electron vẫn chạy, H⁺ rò hết, chỉ sinh nhiệt'][s]};}});

 /* W16 切碳鏈：偶數碳飽和脂肪酸 */
 CW.cut=()=>{let N=16;return {n:7,max:()=>N/2-1,
  buttons:[['✂ 切一圈','+'],['C8',()=>{N=8}],['C16',()=>{N=16}],['C18',()=>{N=18}]],
  draw(s){const pairs=N/2,done=s>=pairs-1,on=done?0:pairs-s,step=N>16?128:142;let g='';
   for(let i=0;i<pairs;i++){const off=i>=on,x=55+i*step,y=off?225:125;
    g+=R(x-12,y-30,112,60,off?'#FFF1CC':'#E4EEF1',{r:30,s:off?'#E8B84B':'#9AAEB5'})+carbons(x+20,y,2,off?'#9A6500':'#37474F',18);
    if(off)g+=T(x+44,y+58,'乙醯CoA',{z:20,w:700,f:'#7A5200'});
    else if(i<on-1)g+=L(`M${x+102} ${y}h${step-116}`,'#37474F',{m:false,sw:6});}
   g+=T(600,60,`C${N}：${done?'切完了！':`鏈上還有 ${on*2} 個碳`}`,{z:30,w:700,f:'#1F4E5F'});
   const b=(x,f,l,v)=>R(x,318,275,60,f,{r:14})+T(x+137,357,`${l}：${v}`,{z:28,w:700,f:'#fff'});
   g+=b(30,'#C8532B','圈數 Vòng',s)+b(320,'#9A6500','乙醯CoA',done?pairs:s)+b(610,'#2E7D8A','FADH₂',s)+b(900,'#6B4FA0','NADH',s);
   return {svg:g,vb:'10 20 1190 370',msg:s===0?'每切一圈，少 2 個碳。|Mỗi vòng cắt 2 carbon':!done?`第 ${s} 圈：切下 1 個乙醯CoA。|Vòng ${s}: cắt ra 1 acetyl-CoA`:`最後一刀得 2 個！${s} 圈、${pairs} 個。|Nhát cuối được 2! ${s} vòng, ${pairs} acetyl-CoA`};}};};

 /* W17 吃飽、空腹、長期飢餓 */
 CW.day=()=>({n:2,buttons:[['🍚 剛吃飽',0],['⏰ 幾小時沒吃',1],['🏜 長期飢餓',2]],draw(s){
  const G='#16865A',F='#9A6500',K='#6B4FA0',ar=(d,c,l,x,y)=>L(d,c,{flow:1,sw:7})+T(x,y,l,{z:22,w:700,f:c});let g='';
  if(s===0)g+=ar('M180 205H335',G,'葡萄糖',258,190)+ar('M520 180L700 100',G,'葡萄糖',585,120)+ar('M520 205H700',G,'葡萄糖',612,195)+ar('M520 230L700 312',G,'葡萄糖',585,305);
  else g+=ar('M520 185L700 105',G,'葡萄糖',640,160)+ar('M700 325L520 230',F,'脂肪酸',585,310)+ar('M790 285V250',F,'脂肪酸',850,276);
  if(s===2)g+=ar('M470 160C520 70 610 55 700 70',K,'酮體',560,62);
  const O=[[430,205,'肝臟','Gan',1],[790,85,'🧠 腦','Não'],[790,205,'💪 肌肉','Cơ xương'],[790,325,'脂肪組織','Mô mỡ']];if(s===0)O.push([110,205,'🍚 食物','Thức ăn']);
  O.forEach(([x,y,a,b,m])=>{const w=m?180:x<200?140:170;g+=R(x-w/2,y-38,w,76,m?'#C8532B':'#fff',{s:'#1F4E5F',sw:3,r:18})+T(x,y+2,a,{z:26,w:700,f:m?'#fff':'#1F4E5F'})+T(x,y+27,b,{z:19,f:m?'#fff':'#46666F'});});
  const row=(y,l,v,f)=>R(925,y,265,78,'#F7FBFC',{s:'#D9E7EC'})+T(942,y+28,l,{a:'start',z:20,f:'#46666F'})+T(942,y+61,v,{a:'start',z:26,w:700,f});
  g+=row(32,'激素 Hormone',['胰島素 ⬆','升糖素 ⬆','升糖素 ⬆'][s],'#C8532B')+row(120,'肝臟 Gan',['存肝醣','分解肝醣','醣質新生、酮體'][s],'#1F4E5F')+row(208,'腦在用 Não dùng',['葡萄糖','葡萄糖','酮體＋葡萄糖'][s],K)+row(296,'肌肝醣 Glycogen cơ','只給肌肉自己','#116B47');
  return {svg:g,vb:'20 15 1180 370',msg:['胰島素說：「存起來！」|Insulin bảo: "Cất đi!"','升糖素說：「拿出來！」|Glucagon bảo: "Lấy ra!"','肝臟做酮體，幫忙餵腦。|Gan tạo thể ceton nuôi não'][s]};}});

 $('.cw').forEach(h=>{
  const w=CW[h.dataset.cw]();let s=0,was=0;
  const bar=el('div','bar');h.append(bar);
  const f=ev(h,w.n),max=()=>w.max?w.max():w.n;
  const btn=(t,fn)=>{const b=el('button','',t);b.type='button';tap(b,fn);bar.append(b);return b;};
  let bs=[];
  if(w.buttons==='step'){btn('◀',()=>go(s-1));btn('下一步 ▶',()=>go(s+1));}
  else bs=w.buttons.map(([t,v])=>[btn(t,()=>typeof v==='function'?(v(),go(0)):go(v==='+'?s+1:v)),v]);
  const msg=el('div','msg');msg.setAttribute('role','status');bar.append(msg);
  function go(n){s=Math.max(0,Math.min(max(),n));const d=w.draw(s),old=h.querySelector('svg');const [a,b]=d.msg.split('|');
   const t=el('div','',`<svg viewBox="${d.vb}" role="img" aria-label="${a}">${DEF}${d.svg}</svg>`).firstChild;
   if(old)old.replaceWith(t);else h.prepend(t);
   msg.innerHTML=`${a}<span class="vi">${b}</span>`;
   bs.forEach(([x,v])=>x.classList.toggle('on',v===s));}
  go(0);reg(h,()=>{const n=shown(f);if(n!==was){was=n;go(n);}});
 });

 /* 影片：離開頁面就停。點過影片後，翻頁鍵照樣翻頁（不快轉）；其他鍵留給影片 */
 const vids=$('.explainer-video-frame video');
 vids.forEach(v=>{v.addEventListener('click',e=>e.stopPropagation());v.addEventListener('keydown',e=>{if(/^(ArrowRight|ArrowLeft|PageDown|PageUp)$/.test(e.key))e.preventDefault();else e.stopPropagation();});});

 /* 計時條與老師提示：section data-seg="名稱|分鐘"，沒寫就沿用上一段；空字串＝不計時 */
 const bar=el('div'),hint=el('div');bar.id='classbar';hint.id='classhint';hint.hidden=true;
 const tb=el('button','seg'),hb=el('button','','💡 提示');tb.type=hb.type='button';tb.title='點一下：暫停／繼續。T 鍵：隱藏';hb.title='老師提示（H 鍵）';bar.append(tb,hb);document.body.append(bar,hint);
 let seg=null,left=0,run=false;const past={},secs=$('.reveal .slides>section');
 const segOf=s=>{for(let i=secs.indexOf(s);i>=0;i--)if(secs[i].dataset.seg!==undefined)return secs[i].dataset.seg;return '';};
 const paint=()=>{tb.style.display=seg?'':'none';if(!seg)return;const a=Math.abs(left);tb.textContent=`${run?'⏱':'⏸'} ${seg.split('|')[0]} ${left<0?'超過 ':''}${Math.floor(a/60)}:${String(a%60).padStart(2,'0')}`;tb.classList.toggle('late',left<0);};
 const enter=s=>{const n=segOf(s);if(n!==seg){if(seg)past[seg]=left;seg=n;if(n){left=n in past?past[n]:60*(+n.split('|')[1]||0);run=true;}}paint();
  const a=s.querySelector('aside.notes');hb.style.display=a?'':'none';hint.textContent=a?a.textContent.trim():'';if(!a)hint.hidden=true;};
 setInterval(()=>{if(seg&&run){left--;paint();}},1000);
 tb.onclick=()=>{run=!run;paint();tb.blur();};
 const toggle=()=>{if(hint.textContent)hint.hidden=!hint.hidden;};hb.onclick=()=>{toggle();hb.blur();};
 document.addEventListener('keydown',e=>{if(/^(input|textarea)$/i.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='t'||e.key==='T')bar.hidden=!bar.hidden;
  if(e.key==='h'||e.key==='H'){e.preventDefault();e.stopImmediatePropagation();toggle();}},true);

 const sync=()=>{const c=Reveal.getCurrentSlide();syncs.forEach(x=>{if(x.section===c)x.fn();});};
 const change=()=>{const c=Reveal.getCurrentSlide();vids.forEach(v=>{if(!c.contains(v))v.pause();});sync();enter(c);};
 Reveal.on('fragmentshown',sync);Reveal.on('fragmenthidden',sync);Reveal.on('slidechanged',change);Reveal.on('ready',change);
})();
