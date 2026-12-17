/* 第 2 週 · pH 守門員（Người gác pH）
   內容依據：site/vi-a2/w02.html 投影片
   - 陷阱：這週的「鹼」= base（酸鹼的鹼，接受 H⁺）；第 11 週的「鹼基」= base nitrogen（A、T、G、C）
   - 水是極性：氧帶負電、氫帶正電；氫鍵弱但很多（一個氫鍵 = 共價鍵的 1/20；一杯水約 10²⁵ 個；加起來很強）
   - 親水性（有電荷或極性；鹽、糖、胺基酸；水抓得住→溶解）／疏水性（沒電荷、非極性；油、脂質；水抓不住→分開）
   - 油不溶於水：不是油「討厭」水，是水分子彼此抓得太緊，把油擠出去（疏水效應）
   - pH = −log[H⁺]；pH 差 1 = 10 倍；pH 5 的 [H⁺] 是 pH 6 的 10 倍、pH 7 的 100 倍；番茄(4)是純水(7)的 1000 倍
   - 弱酸只解離一部分；pKa 越小 = 酸越強；[HA]=[A⁻] 時 pH=pKa
   - 緩衝：加酸 A⁻ 接住 H⁺ 變 HA；加鹼 HA 放出 H⁺ 和 OH⁻ 變成水；弱酸 + 共軛鹼；範圍 pKa ± 1，pH=pKa 最強；A⁻ 或 HA 用完就擋不住（容量）；pH 7 緩衝液選 pKa 6.4
   - 血液 pH 7.35–7.45；<7.35 酸中毒、>7.45 鹼中毒；主要靠 HCO₃⁻／H₂CO₃；肺和腎也幫忙
   - 糖尿病：胰島素嚴重不足→細胞用不了葡萄糖→大量分解脂肪→產生很多酮酸→血液 pH ↓；HCO₃⁻ 先接 H⁺，用完 pH 就掉
   配分：關卡1 34 分（7×3 + 油 5 + 氫鍵 4 + 陷阱 2+2）、關卡2 33 分（4 題×(3+3) + 弱酸 5 + pKa 4）、關卡3 33 分（pKa 選擇 4 + 12 滴×2 + 糖尿病 3+2），共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:2,gameId:'w02_game',gameName:'遊戲：pH 守門員',
    titleZh:'第 2 週 · pH 守門員',titleVi:'Tuần 2 · Người gác pH',width:720,height:960});
  const W=720,H=960;
  const F='"Noto Sans TC","Microsoft JhengHei","PingFang TC","Be Vietnam Pro",sans-serif';
  const C={panel:0x13323e,hi:0x1a4252,line:0x27586b,good:0x49c96f,bad:0xf25c54,water:0x2a7fa8,
    acid:0xf25c54,base:0x4aa3ff,atp:0xf5c542,oil:0xf5c542};
  const PTS={l1:0,l2:0,l3:0};
  const qs=new URLSearchParams(location.search);

  function txt(s,x,y,str,size,color,extra){
    return s.add.text(x,y,str,Object.assign({fontFamily:F,fontSize:Math.round(Math.max(22,size*1.15))+'px',color:color||'#f2f8fa',fontStyle:'bold',align:'center'},extra||{})).setOrigin(.5);
  }
  function box(s,x,y,w,h,fill,stroke){return s.add.rectangle(x,y,w,h,fill==null?C.panel:fill).setStrokeStyle(2,stroke==null?C.line:stroke);}
  function btn(s,x,y,w,h,zh,vi,fill,cb){
    const c=s.add.container(x,y);
    const r=s.add.rectangle(0,0,w,h,fill).setStrokeStyle(3,0xffffff,.45).setInteractive({useHandCursor:true});
    c.add(r);c.add(txt(s,0,vi?-16:0,zh,24,'#10222a',{wordWrap:{width:w-16}}));
    if(vi)c.add(txt(s,0,20,vi,16,'#10222a',{wordWrap:{width:w-16}}));
    r.on('pointerdown',()=>{if(kit.modalOpen()||c.disabled)return;cb(c);});
    c.r=r;return c;
  }
  function phColor(ph){ // 紅(酸) → 橘 → 綠(中性) → 藍(鹼)
    const stops=[[1,0xf25c54],[4,0xf59e0b],[7,0x49c96f],[10,0x4aa3ff]];
    let a=stops[0],b=stops[stops.length-1];
    for(let i=0;i<stops.length-1;i++){if(ph>=stops[i][0]&&ph<=stops[i+1][0]){a=stops[i];b=stops[i+1];break;}}
    const t=Math.min(1,Math.max(0,(ph-a[0])/(b[0]-a[0])));
    const ch=(c,sh)=>(c>>sh)&255,mix=sh=>Math.round(ch(a[1],sh)*(1-t)+ch(b[1],sh)*t);
    return (mix(16)<<16)|(mix(8)<<8)|mix(0);
  }

  function defineScenes(){
  /* ====================== 關卡 1：溶得了嗎？ ====================== */
  const ITEMS=[
    {zh:'鹽',vi:'Muối',dis:true},
    {zh:'糖',vi:'Đường',dis:true},
    {zh:'胺基酸',vi:'Amino acid',dis:true},
    {zh:'有電荷或極性',vi:'Có điện tích hoặc phân cực',dis:true},
    {zh:'油',vi:'Dầu',dis:false},
    {zh:'脂質',vi:'Lipid',dis:false},
    {zh:'沒電荷、非極性',vi:'Không điện tích, không phân cực',dis:false}];
  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      this.order=kit.shuffle(ITEMS);this.idx=0;this.correct=0;this.cur=null;this.busy=false;this.oilN=0;
      txt(this,W/2,50,'水杯  Cốc nước',20,'#9bc0cc');
      this.cnt=txt(this,W/2,92,'',20,'#9bc0cc');
      // 燒杯
      this.add.rectangle(W/2,640,440,300,C.water,.55).setStrokeStyle(5,0xffffff,.8);
      this.add.rectangle(W/2,498,440,6,0xffffff,.5);
      this.drawWater(160,700);
      txt(this,W/2+120,690,'H₂O',18,'#d9f0fa');
      this.timer=this.add.graphics();
      this.bDis=btn(this,190,830,320,110,'溶解','Tan',0x8be28b,()=>this.answer(true));
      this.bSep=btn(this,530,830,320,110,'分開','Tách ra',0xffcf70,()=>this.answer(false));
      kit.hud('水能溶解它嗎？','Nước có hòa tan được nó không?');
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      kit.modal({zh:'pH 守門員',vi:'Người gác pH',html:`
        <ul><li>關卡 1：水溶得了嗎？<span class="vn">Màn 1: Nước hòa tan được không?</span></li>
        <li>關卡 2：pH 差 1 = 10 倍<span class="vn">Màn 2: Lệch 1 pH = 10 lần</span></li>
        <li>關卡 3：用緩衝液守住血液 pH<span class="vn">Màn 3: Dùng dung dịch đệm giữ pH máu</span></li></ul>
        <p>約 4 分鐘。<span class="vn">Khoảng 4 phút.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.trap();}}]});
    }
    drawWater(x,y){ // 水分子：O 帶負電、H 帶正電
      this.add.circle(x+30,y,24,0xf25c54).setStrokeStyle(2,0xffffff,.7);txt(this,x+30,y,'O',14,'#ffffff');
      txt(this,x+30,y+34,'−',16,'#ffb4ae');
      [[x-12,y-30],[x-12,y+30]].forEach(p=>{this.add.circle(p[0],p[1],14,0xf2f8fa).setStrokeStyle(2,0xffffff,.7);});
      txt(this,x-38,y-30,'+',16,'#ffffff');txt(this,x-38,y+30,'+',16,'#ffffff');
    }
    async trap(){
      kit.state.phase='l1-trap';
      kit.modal({zh:'先講一個陷阱',vi:'Một cái bẫy',html:`
        <p>這週：<b>鹼</b> = base（酸鹼的鹼），接受 H⁺。<span class="vn">Tuần này = base (acid-base), nhận H⁺.</span></p>
        <p>第 11 週：<b>鹼基</b> = base nitrogen，A、T、G、C。<span class="vn">Tuần 11 = base nitrogen: A, T, G, C.</span></p>
        <p>越南語的 base 有 2 個意思。中文用 2 個詞。<span class="vn">Base tiếng Việt có 2 nghĩa. Tiếng Trung dùng 2 từ.</span></p>`,
        buttons:[{zh:'知道了',vi:'Đã hiểu',primary:true,onClick:()=>this.trapQuiz()}]});
    }
    async trapQuiz(){
      const a=await kit.quiz({id:'trap-base',titleZh:'先講一個陷阱',titleVi:'Một cái bẫy',zh:'接受 H⁺ 的是什麼？',vi:'Cái nào nhận H⁺?',points:2,
        options:[{zh:'鹼（酸鹼的鹼）',vi:'Base (acid-base)',correct:true},{zh:'鹼基（A、T、G、C）',vi:'Base nitrogen (A, T, G, C)'}],
        explainZh:'接受 H⁺ 的是「鹼」。鹼基是第 11 週。',explainVi:'Nhận H⁺ là "base" (acid-base). Base nitrogen học ở tuần 11.'});
      if(a)PTS.l1+=2;
      const b=await kit.quiz({id:'trap-atgc',titleZh:'先講一個陷阱',titleVi:'Một cái bẫy',zh:'A、T、G、C 是什麼？',vi:'A, T, G, C là gì?',points:2,
        options:[{zh:'鹼基（第 11 週）',vi:'Base nitrogen (tuần 11)',correct:true},{zh:'鹼（接受 H⁺）',vi:'Base (nhận H⁺)'}],
        explainZh:'A、T、G、C 是含氮鹼基，不是這週的鹼。',explainVi:'A, T, G, C là base nitrogen, không phải base của tuần này.'});
      if(b)PTS.l1+=2;
      kit.state.phase='l1-play';this.next();
    }
    next(){
      if(this.idx>=this.order.length){this.end();return;}
      const it=this.order[this.idx];
      const c=this.add.container(W/2,230);c.setScale(.5).setAlpha(0);
      c.add(this.add.rectangle(0,0,440,150,0xf2f8fa).setStrokeStyle(5,0xf5c542));
      c.add(txt(this,0,-22,it.zh,30,'#10222a',{wordWrap:{width:420}}));
      c.add(txt(this,0,34,it.vi,17,'#355b6b',{wordWrap:{width:420}}));
      this.cur=c;this.busy=false;
      kit.state.current={idx:this.idx,item:it.zh,answer:it.dis?'dissolve':'separate'};
      this.cnt.setText(`第 ${this.idx+1} / ${this.order.length}`);
      this.tweens.add({targets:c,scale:1,alpha:1,duration:350,ease:'Cubic.easeOut'});
      this.limitDur=8000;this.limit=this.time.now+this.limitDur;
      this.timeout=this.time.delayedCall(this.limitDur,()=>{if(this.cur===c&&!this.busy)this.answer(null);});
    }
    update(){
      this.timer.clear();
      if(this.cur&&!this.busy){
        const f=Phaser.Math.Clamp((this.limit-this.time.now)/this.limitDur,0,1);
        this.timer.fillStyle(f>.35?0x49c96f:0xf25c54,1);this.timer.fillRect(W/2-220,320,440*f,10);
      }
    }
    answer(dis){
      if(!this.cur||this.busy||kit.modalOpen())return;
      this.busy=true;this.timeout&&this.timeout.remove();
      const c=this.cur,it=this.order[this.idx],ok=dis===it.dis;
      const msg=it.dis?['親水性：水抓得住 → 溶解','Ưa nước: nước bám được → tan']:['疏水性：水抓不住 → 分開','Kỵ nước: nước không bám được → tách ra'];
      this.tweens.add({targets:c,y:560,scale:.35,duration:400,ease:'Cubic.easeIn',onComplete:()=>{
        c.destroy();this.splash(it);
        if(ok){this.correct++;PTS.l1+=3;kit.addScore(3);kit.sfx('coin');kit.toast(msg[0],msg[1],'good',1500);}
        else{kit.sfx('buzz');kit.toast(msg[0],msg[1]+(dis===null?' — chậm quá':' — chưa đúng'),'bad',2200);}
        kit.log({l1:this.idx,item:it.zh,pick:dis,ok});
        this.idx++;this.cur=null;this.time.delayedCall(ok?700:1800,()=>this.next());
      }});
    }
    splash(it){ // 親水：散開在水中；疏水：浮成一層，不溶
      if(it.dis){
        for(let i=0;i<8;i++){const d=this.add.circle(W/2+Phaser.Math.Between(-30,30),560,8,0xffffff,.85);
          this.tweens.add({targets:d,x:W/2+Phaser.Math.Between(-190,190),y:Phaser.Math.Between(540,770),alpha:.35,duration:900,ease:'Cubic.easeOut'});}
      }else{
        const n=this.oilN++;const e=this.add.ellipse(W/2-150+(n%4)*100,508+Math.floor(n/4)*16,86,24,C.oil).setStrokeStyle(2,0xffffff,.7).setScale(.3);
        this.tweens.add({targets:e,scale:1,duration:500,ease:'Back.easeOut'});
      }
    }
    async end(){
      kit.state.phase='l1-quiz';this.cur=null;this.timer.clear();
      kit.hud('想一想。','Suy nghĩ nào.');
      const a=await kit.quiz({id:'oil',zh:'油為什麼不溶於水？',vi:'Vì sao dầu không tan trong nước?',points:5,
        options:[{zh:'水分子彼此抓得太緊',vi:'Nước bám nhau quá chặt',correct:true},{zh:'因為油「討厭」水',vi:'Vì dầu "ghét" nước'},{zh:'因為油太小',vi:'Vì dầu quá nhỏ'}],
        explainZh:'錯：油討厭水。對：水分子彼此抓得太緊，把油擠出去。這叫疏水效應。',explainVi:'Sai: dầu ghét nước. Đúng: nước bám nhau quá chặt → đẩy dầu ra. Gọi là hiệu ứng kỵ nước.'});
      if(a)PTS.l1+=5;
      const b=await kit.quiz({id:'hbond',zh:'一個氫鍵有多強？',vi:'Một liên kết hydrogen mạnh cỡ nào?',points:4,
        options:[{zh:'約共價鍵的 1/20',vi:'Khoảng 1/20 liên kết cộng hóa trị',correct:true},{zh:'比共價鍵強',vi:'Mạnh hơn liên kết cộng hóa trị'},{zh:'和共價鍵一樣強',vi:'Mạnh bằng liên kết cộng hóa trị'}],
        explainZh:'一個很弱，但一杯水約有 10²⁵ 個，加起來很強。',explainVi:'Một cái rất yếu, nhưng một cốc nước có khoảng 10²⁵ cái → cộng lại rất mạnh.'});
      if(b)PTS.l1+=4;
      this.scene.start('L2');
    }
  }

  /* ====================== 關卡 2：pH 差 1 = 10 倍 ====================== */
  const ROUNDS=[
    {a:{n:'番茄',ph:4},b:{n:'純水',ph:7}},
    {a:{n:'溶液 A',ph:5},b:{n:'溶液 B',ph:6}},
    {a:{n:'溶液 A',ph:5},b:{n:'溶液 B',ph:7}},
    {a:{n:'溶液 A',ph:4},b:{n:'溶液 B',ph:6}}];
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      this.rounds=ROUNDS.map(r=>Math.random()<.5?{a:r.b,b:r.a}:r);this.i=0;this.taps=0;this.step=0;this.firstTry=true;this.objs=[];this.correct=0;
      this.prog=txt(this,W/2,50,'',20,'#9bc0cc');
      kit.hud('先看一看。','Xem trước nào.');
      kit.modal({zh:'關卡 2：pH 差 1 = 10 倍',vi:'Màn 2: Lệch 1 pH = 10 lần',html:`
        <p>pH 越小，[H⁺] 越多，越酸。<span class="vn">pH càng nhỏ, [H⁺] càng nhiều, càng acid.</span></p>
        <p>pH 差 1 = 10 倍。<span class="vn">Lệch 1 pH = 10 lần.</span></p>
        <p>1. 點比較酸的那杯。<span class="vn">Chạm cốc acid hơn.</span></p>
        <p>2. 按 ×10，做出倍數，再按「確定」。<span class="vn">Bấm ×10 để tạo số lần, rồi bấm "Xác nhận".</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l2-play';this.next();}}]});
    }
    clear(){this.objs.forEach(o=>o.destroy());this.objs=[];}
    next(){
      this.clear();
      if(this.i>=this.rounds.length){this.end();return;}
      const r=this.rounds[this.i];this.step=0;this.taps=0;this.firstTry=true;this.f1=true;this.f2=true;
      this.prog.setText(`第 ${this.i+1} / ${this.rounds.length} 題`);
      this.acidSide=r.a.ph<r.b.ph?0:1;this.diff=Math.abs(r.a.ph-r.b.ph);
      kit.state.current={i:this.i,a:r.a.ph,b:r.b.ph,acid:this.acidSide,diff:this.diff};
      [r.a,r.b].forEach((s,k)=>{
        const x=190+k*340;
        const g=this.add.rectangle(x,300,260,300,phColor(s.ph),.85).setStrokeStyle(6,0xffffff,.8).setInteractive({useHandCursor:true});
        g.on('pointerdown',()=>this.pickSide(k,g));
        this.objs.push(g,txt(this,x,190,s.n,26,'#10222a'),txt(this,x,300,'pH '+s.ph,34,'#10222a'));
      });
      kit.hud('點比較酸的那杯。','Chạm cốc acid hơn.');
      this.objs.push(txt(this,W/2,560,'哪一杯 [H⁺] 比較多？',20,'#9bc0cc'));
    }
    pickSide(k,g){
      if(this.step!==0||kit.modalOpen())return;
      const ok=k===this.acidSide;kit.log({l2:this.i,pickAcid:k,ok});
      if(!ok){this.f1=false;kit.sfx('buzz');kit.toast('pH 越小，[H⁺] 越多，越酸。','pH càng nhỏ, [H⁺] càng nhiều, càng acid.','bad',2200);return;}
      kit.sfx('coin');if(this.f1){PTS.l2+=3;kit.addScore(3);}
      this.step=1;g.setStrokeStyle(10,0xf5c542,1);
      kit.hud('酸的那杯 [H⁺] 是另一杯的幾倍？','[H⁺] cốc acid gấp mấy lần cốc kia?');
      this.objs.forEach(o=>{if(o.type==='Text'&&o.y===560)o.destroy();});
      this.chain=txt(this,W/2,540,'—',34,'#f5c542');this.res=txt(this,W/2,620,'1 倍',34,'#f2f8fa');
      this.objs.push(this.chain,this.res);
      const b1=btn(this,130,760,200,110,'×10','nhân 10',0xf5c542,()=>this.add10());
      const b2=btn(this,360,760,160,110,'清除','Xóa',0xcfd8dc,()=>this.reset());
      const b3=btn(this,590,760,200,110,'確定','Xác nhận',0x8be28b,()=>this.confirm());
      this.objs.push(b1,b2,b3);
    }
    show(){
      const n=this.taps;this.chain.setText(n?Array(n).fill('×10').join(' '):'—');
      this.res.setText(Math.pow(10,n).toLocaleString('en-US')+' 倍');
    }
    add10(){if(this.step!==1||this.taps>=4)return;this.taps++;kit.sfx('tap');this.show();}
    reset(){if(this.step!==1)return;this.taps=0;this.show();}
    confirm(){
      if(this.step!==1)return;
      const d=this.diff,ok=this.taps===d,val=Math.pow(10,d).toLocaleString('en-US');
      kit.log({l2:this.i,taps:this.taps,diff:d,ok});
      if(!ok){this.f2=false;kit.sfx('buzz');kit.toast(`pH 差 ${d} = ${val} 倍`,`Lệch ${d} pH = 10^${d} = ${val} lần`,'bad',2400);this.taps=0;this.show();return;}
      this.step=2;kit.sfx('coin');this.correct++;
      if(this.f2){PTS.l2+=3;kit.addScore(3);}
      kit.toast(`對！pH 差 ${d} = ${val} 倍`,`Đúng! Lệch ${d} pH = ${val} lần`,'good',1800);
      this.i++;this.time.delayedCall(2000,()=>this.next());
    }
    async end(){
      kit.state.phase='l2-quiz';this.clear();this.prog.setText('');
      kit.hud('想一想。','Suy nghĩ nào.');
      const a=await kit.quiz({id:'weak-acid',zh:'弱酸怎麼解離？',vi:'Acid yếu phân li thế nào?',points:5,
        options:[{zh:'只解離一部分',vi:'Chỉ phân li một phần',correct:true},{zh:'全部解離',vi:'Phân li hoàn toàn'},{zh:'完全不解離',vi:'Hoàn toàn không phân li'}],
        explainZh:'強酸全部解離，弱酸只解離一部分。生化裡幾乎都是弱酸。',explainVi:'Acid mạnh phân li hoàn toàn, acid yếu chỉ một phần. Trong Hóa sinh hầu hết là acid yếu.'});
      if(a)PTS.l2+=5;
      const b=await kit.quiz({id:'pka',zh:'pKa 越小，酸怎樣？',vi:'pKa càng nhỏ, acid thế nào?',points:4,
        options:[{zh:'酸越強',vi:'Acid càng mạnh',correct:true},{zh:'酸越弱',vi:'Acid càng yếu'},{zh:'沒有關係',vi:'Không liên quan'}],
        explainZh:'pKa 越小 = 酸越強。',explainVi:'pKa càng nhỏ = acid càng mạnh.'});
      if(b)PTS.l2+=4;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：緩衝防線 + 糖尿病 ====================== */
  const SEQ=['A','B','A','A','B','B','A','B','A','A','B','B']; // A=加酸(H⁺)  B=加鹼(OH⁻)
  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      this.ph=7.40;this.A=3;this.HA=3;this.idx=0;this.handled=0;this.cur=null;this.busy=false;this.objs=[];
      kit.hud('先選對緩衝液。','Chọn đúng dung dịch đệm trước.');
      kit.modal({zh:'關卡 3：緩衝防線',vi:'Màn 3: Tuyến phòng thủ đệm',html:`
        <p>血液 pH 要守在 7.35–7.45。<span class="vn">pH máu phải giữ 7,35–7,45.</span></p>
        <ul><li>加酸（H⁺）→ A⁻ 接住，變 HA<span class="vn">Thêm acid → A⁻ nhận H⁺ → HA</span></li>
        <li>加鹼（OH⁻）→ HA 放出 H⁺，變成水<span class="vn">Thêm base → HA nhả H⁺, tạo nước</span></li></ul>
        <p>A⁻ 或 HA 用完，就擋不住。<span class="vn">A⁻ hay HA hết thì không chặn được.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>this.pickBuffer()}]});
    }
    async pickBuffer(){
      kit.state.phase='l3-pka';
      const ok=await kit.quiz({id:'pka-pick',zh:'要做 pH 7 的緩衝液，選哪個 pKa？',vi:'Muốn đệm pH 7, chọn pKa nào?',points:4,keepOrder:true,
        options:[{zh:'4.8',vi:''},{zh:'6.4',vi:'',correct:true},{zh:'9.2',vi:''}],
        explainZh:'緩衝範圍 = pKa ± 1。最強在 pH = pKa。6.4 最接近 7。',explainVi:'Phạm vi đệm = pKa ± 1. Mạnh nhất khi pH = pKa. 6,4 gần 7 nhất.'});
      if(ok)PTS.l3+=4;
      this.setupDefense();
    }
    setupDefense(){
      kit.state.phase='l3-defense';
      kit.hud('紅 H⁺ 按 A⁻；藍 OH⁻ 按 HA。','H⁺ đỏ bấm A⁻; OH⁻ xanh bấm HA.');
      // 庫存
      this.lbls=[txt(this,70,70,'A⁻',22,'#8ec9ff'),txt(this,70,124,'HA',22,'#ff9f8f')];
      this.aDots=[];this.hDots=[];
      for(let i=0;i<8;i++){
        this.aDots.push(this.add.circle(140+i*46,70,17,0x23404b).setStrokeStyle(2,0xffffff,.4));
        this.hDots.push(this.add.circle(140+i*46,124,17,0x23404b).setStrokeStyle(2,0xffffff,.4));
      }
      // pH 表 7.0–7.8
      this.gx0=90;this.gx1=630;
      const xOf=v=>this.gx0+(v-7.0)/0.8*(this.gx1-this.gx0);this.xOf=xOf;
      this.add.rectangle((this.gx0+this.gx1)/2,200,this.gx1-this.gx0,22,0x0d232c).setStrokeStyle(2,C.line);
      this.add.rectangle((xOf(7.35)+xOf(7.45))/2,200,xOf(7.45)-xOf(7.35),22,C.good);
      txt(this,xOf(7.0),170,'7.0',16,'#9bc0cc');txt(this,xOf(7.8),170,'7.8',16,'#9bc0cc');
      txt(this,xOf(7.4),240,'血液 7.35–7.45',16,'#49c96f');
      this.marker=this.add.triangle(xOf(7.4),178,0,0,26,0,13,22,0xf5c542).setStrokeStyle(2,0xffffff);
      this.phTxt=txt(this,W/2,280,'pH 7.40',24,'#f5c542');
      // 水杯
      this.water=this.add.rectangle(W/2,660,340,220,C.water,.6).setStrokeStyle(5,0xffffff,.8);
      this.lbls.push(txt(this,W/2,600,'緩衝液 Dung dịch đệm',17,'#d9f0fa'));
      this.bAcid=btn(this,190,860,320,110,'A⁻ 接住','nhận H⁺（紅）',0xff9f8f,()=>this.defend('A'));
      this.bBase=btn(this,530,860,320,110,'HA 放出','nhả H⁺（藍）',0x8ec9ff,()=>this.defend('B'));
      this.drawStock();this.setPh(this.ph);
      this.cnt=txt(this,W/2,326,'',20,'#9bc0cc');
      this.next();
    }
    drawStock(){this.aDots.forEach((d,i)=>d.setFillStyle(i<this.A?0x8ec9ff:0x23404b));this.hDots.forEach((d,i)=>d.setFillStyle(i<this.HA?0xff9f8f:0x23404b));kit.state.A=this.A;kit.state.HA=this.HA;}
    setPh(v){
      this.ph=Phaser.Math.Clamp(v,7.0,7.8);
      this.tweens.add({targets:this.marker,x:this.xOf(this.ph),duration:300});
      const inr=this.ph>=7.35&&this.ph<=7.45;
      this.phTxt.setText('pH '+this.ph.toFixed(2)+(inr?'  ✔':'  ✖')).setColor(inr?'#49c96f':'#f25c54');
      kit.state.ph=+this.ph.toFixed(2);
    }
    next(){
      if(this.idx>=SEQ.length){this.endDefense();return;}
      const k=SEQ[this.idx];
      this.cnt.setText(`第 ${this.idx+1} / ${SEQ.length} 滴`);
      const d=this.add.container(W/2+Phaser.Math.Between(-60,60),380);
      d.add(this.add.circle(0,0,40,k==='A'?C.acid:C.base).setStrokeStyle(4,0xffffff,.8));
      d.add(txt(this,0,0,k==='A'?'H⁺':'OH⁻',22,'#ffffff'));
      this.cur=d;this.curK=k;this.busy=false;
      kit.state.current={idx:this.idx,drop:k,answer:k};
      const dur=Math.max(2400,3800-this.idx*110);
      this.tween=this.tweens.add({targets:d,y:585,duration:dur,ease:'Sine.easeIn'});
      this.timeout=this.time.delayedCall(dur,()=>{if(this.cur===d&&!this.busy)this.resolve(null);});
    }
    defend(pick){ if(!this.cur||this.busy||kit.modalOpen())return; this.resolve(pick); }
    resolve(pick){
      this.busy=true;this.timeout&&this.timeout.remove();this.tween&&this.tween.stop();
      const k=this.curK,d=this.cur;
      const stockOk=k==='A'?this.A>0:this.HA>0;
      const ok=pick===k&&stockOk;
      if(ok){
        if(k==='A'){this.A--;this.HA++;}else{this.HA--;this.A++;}
        this.handled++;PTS.l3+=2;kit.addScore(2);kit.sfx('coin');
        this.tweens.add({targets:d,scale:0,alpha:0,duration:300,onComplete:()=>d.destroy()});
        this.setPh(this.ph+(k==='A'?-0.01:0.01));
        kit.toast(k==='A'?'A⁻ 接住 H⁺ → HA':'HA 放出 H⁺ → 水',k==='A'?'A⁻ nhận H⁺ → HA':'HA nhả H⁺ → nước','good',1100);
      }else{
        kit.sfx('buzz');
        this.tweens.add({targets:d,y:700,alpha:0,duration:350,onComplete:()=>d.destroy()});
        this.setPh(this.ph+(k==='A'?-0.2:0.2));
        let zh,vi;
        if(pick===null){zh='太慢了！pH 動了。';vi='Chậm quá! pH đã lệch.';}
        else if(pick!==k){zh=k==='A'?'加酸：要 A⁻ 接住 H⁺':'加鹼：要 HA 放出 H⁺';vi=k==='A'?'Thêm acid: dùng A⁻ nhận H⁺':'Thêm base: dùng HA nhả H⁺';}
        else{zh='用完了，擋不住！';vi='Hết rồi, không chặn được!';}
        kit.toast(zh,vi,'bad',2000);
      }
      kit.log({l3:this.idx,drop:k,pick,ok});
      this.drawStock();
      this.idx++;this.cur=null;this.time.delayedCall(ok?650:1500,()=>this.next());
    }
    async endDefense(){
      kit.state.phase='l3-diabetes';this.cnt.setText('');
      this.bAcid.destroy();this.bBase.destroy();
      kit.toast(`守住了 ${this.handled} / ${SEQ.length} 滴`,`Giữ được ${this.handled} / ${SEQ.length} giọt`,'good',1800);
      await new Promise(r=>this.time.delayedCall(1900,r));
      this.diabetes();
    }
    diabetes(){
      kit.hud('點一下，看下一步。','Chạm để xem bước tiếp theo.');
      const steps=[['胰島素嚴重不足','Thiếu insulin nặng'],['細胞用不了葡萄糖','Tế bào không dùng được glucose'],['大量分解脂肪','Phân giải mỡ'],['產生很多酮酸','Tạo nhiều thể ceton (acid)'],['血液 pH ↓','pH máu giảm']];
      this.step=0;this.stepObjs=[];
      this.water.setVisible(false);this.lbls.forEach(l=>l.destroy());
      txt(this,W/2,326,'糖尿病酮酸中毒',24,'#f5c542');
      // 重用 pH 表；HCO₃⁻ 用 A⁻ 欄位代表（接 H⁺ 的鹼）
      this.aDots.forEach(d=>d.destroy());this.hDots.forEach(d=>d.destroy());
      this.bic=[];for(let i=0;i<8;i++)this.bic.push(this.add.circle(140+i*46,97,17,0x8ec9ff).setStrokeStyle(2,0xffffff,.5));
      txt(this,70,97,'HCO₃⁻',17,'#8ec9ff');
      this.setPh(7.40);
      this.revealing=true;
      this.input.on('pointerdown',()=>{if(this.revealing&&!kit.modalOpen())this.reveal(steps);});
      this.reveal(steps);
    }
    reveal(steps){
      if(this.step>=steps.length)return;
      const i=this.step++;const y=400+i*100;
      const c=this.add.container(W/2,y);c.setAlpha(0);
      c.add(this.add.rectangle(0,0,540,78,i===4?0x6b2b2b:C.hi).setStrokeStyle(3,i===4?C.bad:C.line));
      c.add(txt(this,0,-12,steps[i][0],24,'#f2f8fa'));c.add(txt(this,0,20,steps[i][1],14,'#9bc0cc'));
      this.tweens.add({targets:c,alpha:1,duration:300});kit.sfx('tap');
      if(i>=3){ // 酮酸進來：HCO₃⁻ 被用掉，pH 下掉
        const n=i===3?4:4;
        for(let k=0;k<n;k++)this.time.delayedCall(k*220,()=>{const idx=this.bic.filter(b=>b.visible).length-1;if(idx>=0)this.bic[idx].setVisible(false);});
        this.setPh(i===3?7.25:7.02);
      }
      if(this.step>=steps.length){this.revealing=false;this.time.delayedCall(1500,()=>this.finalQuiz());}
    }
    async finalQuiz(){
      kit.state.phase='l3-quiz';
      kit.toast('HCO₃⁻ 用完了，pH 往下掉。','HCO₃⁻ hết, pH tụt xuống.','bad',2000);
      await new Promise(r=>this.time.delayedCall(2000,r));
      const a=await kit.quiz({id:'dka-ph',zh:'糖尿病酮酸中毒時，血液 pH 會怎樣？',vi:'Khi nhiễm toan ceton do tiểu đường, pH máu thế nào?',points:3,
        options:[{zh:'下降（變酸）',vi:'Giảm (thành acid)',correct:true},{zh:'上升（變鹼）',vi:'Tăng (thành base)'},{zh:'不變',vi:'Không đổi'}],
        explainZh:'酮酸太多，血液 pH 就往下掉。不治療，會有生命危險。',explainVi:'Quá nhiều acid ceton → pH máu giảm. Không điều trị thì nguy hiểm tính mạng.'});
      if(a)PTS.l3+=3;
      const b=await kit.quiz({id:'dka-bic',zh:'HCO₃⁻ 用完以後會怎樣？',vi:'Khi HCO₃⁻ hết thì sao?',points:2,
        options:[{zh:'擋不住 H⁺，pH 下掉',vi:'Không chặn được H⁺, pH tụt',correct:true},{zh:'緩衝更強',vi:'Đệm mạnh hơn'},{zh:'沒有影響',vi:'Không ảnh hưởng'}],
        explainZh:'HCO₃⁻ 先接住 H⁺。用完（容量），血液 pH 就往下掉。',explainVi:'HCO₃⁻ nhận H⁺ trước. Hết (dung lượng) thì pH máu giảm.'});
      if(b)PTS.l3+=2;
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:SEQ.length-this.handled,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'水抓得住 → 溶解；油被擠出去',vi:'Nước bám được → tan; dầu bị đẩy ra'},
        {zh:'pH 差 1 = 10 倍',vi:'Lệch 1 pH = 10 lần'},
        {zh:'緩衝：A⁻ 接住 H⁺，HA 放出 H⁺',vi:'Đệm: A⁻ nhận H⁺, HA nhả H⁺'},
        {zh:'緩衝用完，pH 就掉（糖尿病酮酸）',vi:'Đệm hết thì pH tụt (nhiễm toan ceton)'}]});
    }
  }

  return [L1,L2,L3];
  }
  kit.start(defineScenes);
})();
