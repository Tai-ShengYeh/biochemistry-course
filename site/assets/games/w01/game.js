/* 第 1 週 · 分子分類機（Máy phân loại phân tử）
   內容依據：site/vi-a2/w01.html 投影片
   - 細胞五構造：細胞核(大部分 DNA)、粒線體(做大部分 ATP)、內質網(上面的核糖體做蛋白質)、高基氏體(包裝、送出蛋白質)、細胞膜(細胞的邊界，管進出)
   - 原核細胞沒有細胞核（細菌）；真核細胞有細胞核（人、植物）
   - 四大類：蛋白質(酵素、運送；單體胺基酸)、碳水化合物(能量、儲存；單醣)、脂質(做膜、儲存能量；不是聚合物，例：甘油＋脂肪酸)、核酸(放資訊 DNA/RNA；核苷酸)
   - 官能基：羧基 —COOH 放出 H⁺ 是酸；胺基 —NH₂ 接住 H⁺ 是鹼；顏色只幫你找到 O 和 N，連接方式決定性質；醛基、酮基、羧基都有 C=O，接的東西不一樣，性質就不一樣；胺基酸 = 胺基 + 羧基
   配分：關卡1 34 分（5×6 + 測驗 4）、關卡2 33 分（10×3 + 測驗 3）、關卡3 33 分（6×4 + 測驗 5+4），共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:1,gameId:'w01_game',gameName:'遊戲：分子分類機',
    titleZh:'第 1 週 · 分子分類機',titleVi:'Tuần 1 · Máy phân loại phân tử',width:720,height:960});
  const W=720,H=960;
  const F='"Noto Sans TC","Microsoft JhengHei","PingFang TC","Be Vietnam Pro",sans-serif';
  const C={panel:0x13323e,hi:0x1a4252,line:0x27586b,good:0x49c96f,bad:0xf25c54,atp:0xf5c542,
    nuc:0x9a6bd1,mito:0xf59e0b,er:0x4aa3ff,golgi:0xff7a45,mem:0x7dd3fc,
    pro:0x49c96f,carb:0xf5c542,lip:0xff9f43,nuA:0xb886f7};
  const PTS={l1:0,l2:0,l3:0};
  const qs=new URLSearchParams(location.search);

  function txt(s,x,y,str,size,color,extra){
    return s.add.text(x,y,str,Object.assign({fontFamily:F,fontSize:Math.round(Math.max(22,size*1.15))+'px',color:color||'#f2f8fa',fontStyle:'bold',align:'center'},extra||{})).setOrigin(.5);
  }
  function box(s,x,y,w,h,fill,stroke){return s.add.rectangle(x,y,w,h,fill==null?C.panel:fill).setStrokeStyle(2,stroke==null?C.line:stroke);}
  function btn(s,x,y,w,h,zh,vi,fill,cb){
    const c=s.add.container(x,y);
    const r=s.add.rectangle(0,0,w,h,fill).setStrokeStyle(3,0xffffff,.45).setInteractive({useHandCursor:true});
    c.add(r);c.add(txt(s,0,vi?-16:0,zh,24,'#10222a'));
    if(vi)c.add(txt(s,0,20,vi,16,'#10222a',{wordWrap:{width:w-20}}));
    r.on('pointerdown',()=>{if(kit.modalOpen()||c.disabled)return;cb(c);});
    c.r=r;return c;
  }

  function defineScenes(){
  /* ====================== 關卡 1：點對細胞構造 ====================== */
  const CX=360,CY=520;
  const FACT={
    nuc:{zh:'細胞核',vi:'Nhân tế bào',fz:'細胞核：大部分 DNA',fv:'Nhân: phần lớn DNA'},
    mito:{zh:'粒線體',vi:'Ty thể',fz:'粒線體：做大部分 ATP',fv:'Ty thể: tạo phần lớn ATP'},
    er:{zh:'內質網',vi:'Lưới nội chất',fz:'內質網：核糖體做蛋白質',fv:'Lưới nội chất: ribosome tạo protein'},
    golgi:{zh:'高基氏體',vi:'Bộ máy Golgi',fz:'高基氏體：包裝、送出',fv:'Golgi: đóng gói, gửi protein đi'},
    mem:{zh:'細胞膜',vi:'Màng tế bào',fz:'細胞膜：邊界，管進出',fv:'Màng tế bào: ranh giới, kiểm soát ra vào'}};
  const PROMPTS=[
    {k:'nuc',zh:'大部分 DNA 在這裡',vi:'Phần lớn DNA ở đây'},
    {k:'mito',zh:'做大部分 ATP',vi:'Tạo phần lớn ATP'},
    {k:'er',zh:'上面的核糖體做蛋白質',vi:'Ribosome trên nó tạo protein'},
    {k:'golgi',zh:'包裝、送出蛋白質',vi:'Đóng gói, gửi protein đi'},
    {k:'mem',zh:'細胞的邊界，管進出',vi:'Ranh giới tế bào, kiểm soát ra vào'}];
  const dist=(x,y,a,b)=>Math.hypot(x-a,y-b);
  const MITOS=[[470,650],[260,680]];
  function hitPart(x,y){
    if(dist(x,y,290,480)<=88)return 'nuc';
    if(Math.abs(x-500)<=68&&Math.abs(y-400)<=62)return 'golgi';
    for(const m of MITOS){if(Math.abs(x-m[0])<=85&&Math.abs(y-m[1])<=55)return 'mito';}
    const dn=dist(x,y,290,480);if(dn>88&&dn<=138)return 'er';
    const dc=dist(x,y,CX,CY);if(dc>=262&&dc<=345)return 'mem';
    return null;
  }
  const PARTPOS={nuc:[290,480],mito:[470,650],er:[290,372],golgi:[500,400],mem:[360,222]};

  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      this.qi=0;this.wrongNow=0;this.accept=false;this.order=kit.shuffle(PROMPTS);
      this.drawCell();
      this.prog=txt(this,W/2,52,'第 1 / 5 題',20,'#9bc0cc');
      this.input.on('pointerdown',p=>this.tap(p.x,p.y));
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      kit.hud('先看圖，等一下找構造。','Xem hình trước, lát nữa tìm cấu trúc.');
      kit.modal({zh:'分子分類機',vi:'Máy phân loại phân tử',html:`
        <p>你是細胞工廠的分類員。<span class="vn">Bạn là nhân viên phân loại của nhà máy tế bào.</span></p>
        <ul><li>關卡 1：點對細胞構造<span class="vn">Màn 1: Chạm đúng cấu trúc tế bào</span></li>
        <li>關卡 2：小零件分到四大類<span class="vn">Màn 2: Phân đơn phân vào 4 nhóm</span></li>
        <li>關卡 3：看連接，認官能基<span class="vn">Màn 3: Nhìn cách nối, nhận nhóm chức</span></li></ul>
        <p>約 4 分鐘。<span class="vn">Khoảng 4 phút.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.ask();}}]});
    }
    drawCell(){
      this.add.circle(CX,CY,320,C.hi).setStrokeStyle(22,C.mem,.9);
      // 內質網（包著細胞核）+ 核糖體小點
      this.add.circle(290,480,112,0x000000,0).setStrokeStyle(28,C.er,1);
      for(let i=0;i<14;i++){const a=i/14*Math.PI*2;this.add.circle(290+Math.cos(a)*126,480+Math.sin(a)*126,5,0xffffff,.9);}
      // 細胞核
      this.add.circle(290,480,80,C.nuc).setStrokeStyle(4,0xffffff,.5);
      this.add.circle(275,470,24,0x6e44a3);
      // 高基氏體：一疊
      for(let i=0;i<4;i++)this.add.rectangle(500,372+i*19,110-Math.abs(i-1.5)*10,12,C.golgi).setStrokeStyle(2,0xffffff,.4);
      // 粒線體：豆子
      MITOS.forEach(m=>{
        this.add.ellipse(m[0],m[1],150,88,C.mito).setStrokeStyle(4,0xffffff,.5);
        const g=this.add.graphics();g.lineStyle(4,0xb45309,1);g.beginPath();g.moveTo(m[0]-45,m[1]);
        for(let i=0;i<5;i++){g.lineTo(m[0]-45+i*22,m[1]+(i%2?-14:14));}g.strokePath();
      });
    }
    ask(){
      kit.state.phase='l1-ask';this.accept=true;this.wrongNow=0;
      const q=this.order[this.qi];kit.state.current={q:q.k};
      this.prog.setText(`第 ${this.qi+1} / 5 題`);
      kit.hud('點：'+q.zh,'Chạm: '+q.vi);
    }
    tap(x,y){
      if(!this.accept||kit.modalOpen())return;
      const hit=hitPart(x,y);if(!hit)return;
      const q=this.order[this.qi],ok=hit===q.k,f=FACT[hit];
      kit.log({l1:q.k,pick:hit,ok});
      if(!ok){
        this.wrongNow++;kit.sfx('buzz');
        kit.toast(f.fz,f.fv+' — chưa phải đáp án','bad',1900);
        if(this.wrongNow>=2)this.pulse(q.k);
        return;
      }
      this.accept=false;kit.sfx('coin');
      const pts=this.wrongNow===0?6:0;if(pts){PTS.l1+=pts;kit.addScore(pts);}
      kit.toast(f.fz+(pts?'':'（記住）'),f.fv,'good',1600);
      const p=PARTPOS[q.k];const t=txt(this,p[0],p[1]-6,f.zh,22,'#ffffff',{stroke:'#10222a',strokeThickness:5});
      this.tweens.add({targets:t,y:p[1]-40,duration:1200,hold:400});
      this.qi++;
      this.time.delayedCall(1100,()=>{if(this.qi>=5)this.quiz();else this.ask();});
    }
    pulse(k){const p=PARTPOS[k];const c=this.add.circle(p[0],p[1],60,0xffffff,.0).setStrokeStyle(6,0xf5c542);
      this.tweens.add({targets:c,scale:1.6,alpha:0,duration:700,repeat:2,onComplete:()=>c.destroy()});}
    async quiz(){
      kit.state.phase='l1-quiz';kit.hud('想一想。','Suy nghĩ nào.');
      const ok=await kit.quiz({id:'prokaryote',zh:'細菌有細胞核嗎？',vi:'Vi khuẩn có nhân tế bào không?',points:4,
        options:[{zh:'沒有（原核細胞）',vi:'Không (tế bào nhân sơ)',correct:true},{zh:'有（真核細胞）',vi:'Có (tế bào nhân thực)'},{zh:'只有一點點',vi:'Chỉ một chút'}],
        explainZh:'原核細胞沒有細胞核。真核細胞有（人、植物）。',explainVi:'Nhân sơ không có nhân. Nhân thực có (người, thực vật).'});
      if(ok)PTS.l1+=4;
      this.scene.start('L2');
    }
  }

  /* ====================== 關卡 2：輸送帶分類 ====================== */
  const BINS=[
    {zh:'蛋白質',vi:'Protein',color:C.pro,poly:true},
    {zh:'碳水化合物',vi:'Carbohydrate',color:C.carb,poly:true},
    {zh:'脂質',vi:'Lipid',color:C.lip,poly:false,sub:'不是聚合物'},
    {zh:'核酸',vi:'Nucleic acid',color:C.nuA,poly:true}];
  const TAGS={mono:['單體','Đơn phân'],fn:['做什麼','Chức năng'],ex:['例子','Ví dụ']};
  const ITEMS=[
    {zh:'胺基酸',vi:'Amino acid',cls:0,tag:'mono',wz:'胺基酸接起來 → 蛋白質',wv:'Amino acid nối lại → protein'},
    {zh:'單醣',vi:'Monosaccharide',cls:1,tag:'mono',wz:'單醣接起來 → 碳水化合物',wv:'Monosaccharide nối lại → carbohydrate'},
    {zh:'核苷酸',vi:'Nucleotide',cls:3,tag:'mono',wz:'核苷酸接起來 → 核酸',wv:'Nucleotide nối lại → nucleic acid'},
    {zh:'甘油＋脂肪酸',vi:'Glycerol + acid béo',cls:2,tag:'ex',wz:'脂質：甘油＋脂肪酸',wv:'Lipid: glycerol + acid béo'},
    {zh:'酵素',vi:'Enzyme',cls:0,tag:'fn',wz:'蛋白質做事情：酵素',wv:'Protein làm việc: enzyme'},
    {zh:'運送',vi:'Vận chuyển',cls:0,tag:'fn',wz:'蛋白質做事情：運送',wv:'Protein làm việc: vận chuyển'},
    {zh:'DNA',vi:'DNA',cls:3,tag:'ex',wz:'核酸放資訊：DNA、RNA',wv:'Nucleic acid chứa thông tin: DNA, RNA'},
    {zh:'RNA',vi:'RNA',cls:3,tag:'ex',wz:'核酸放資訊：DNA、RNA',wv:'Nucleic acid chứa thông tin: DNA, RNA'},
    {zh:'做膜',vi:'Làm màng',cls:2,tag:'fn',wz:'脂質：做膜',wv:'Lipid: làm màng'},
    {zh:'放資訊',vi:'Chứa thông tin',cls:3,tag:'fn',wz:'核酸：放資訊',wv:'Nucleic acid: chứa thông tin'}];
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      this.order=kit.shuffle(ITEMS);this.idx=0;this.correct=0;this.cur=null;this.busy=false;this.counts=[0,0,0,0];
      this.add.rectangle(W/2,330,700,16,C.line);
      txt(this,W/2,60,'輸送帶  Băng chuyền',20,'#9bc0cc');
      this.cnt=txt(this,W/2,110,'',22,'#9bc0cc');
      this.timer=this.add.graphics();
      this.bins=BINS.map((b,i)=>{
        const x=90+i*180,y=800;
        const r=this.add.rectangle(x,y,168,230,C.hi).setStrokeStyle(4,b.color).setInteractive({useHandCursor:true});
        txt(this,x,y-92,b.zh,26,'#f2f8fa',{wordWrap:{width:160}});txt(this,x,y-56,b.vi,17,'#9bc0cc',{wordWrap:{width:160}});
        if(b.sub)txt(this,x,y+96,b.sub,15,'#ff9f43');
        r.on('pointerdown',()=>this.route(i));r.bx=x;r.by=y;return r;
      });
      kit.hud('看零件，點對的桶子。','Xem mảnh, chạm đúng thùng.');
      kit.modal({zh:'關卡 2：小零件 → 大分子',vi:'Màn 2: Đơn phân → đại phân tử',html:`
        <ul><li>胺基酸 → 蛋白質<span class="vn">Amino acid → protein</span></li>
        <li>單醣 → 碳水化合物<span class="vn">Monosaccharide → carbohydrate</span></li>
        <li>核苷酸 → 核酸<span class="vn">Nucleotide → nucleic acid</span></li>
        <li>脂質：不是聚合物<span class="vn">Lipid: không phải polymer</span></li></ul>
        <p>點下面的桶子分類。共 10 個。<span class="vn">Chạm thùng bên dưới để phân loại. Tổng 10 mảnh.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l2-play';this.next();}}]});
    }
    next(){
      if(this.idx>=this.order.length){this.end();return;}
      const it=this.order[this.idx];
      const c=this.add.container(W/2,230);c.setScale(.5).setAlpha(0);
      c.add(this.add.rectangle(0,0,360,150,0xf2f8fa).setStrokeStyle(5,0xf5c542));
      c.add(txt(this,0,-30,it.zh,30,'#10222a',{wordWrap:{width:340}}));
      c.add(txt(this,0,16,it.vi,17,'#355b6b',{wordWrap:{width:340}}));
      c.add(txt(this,0,54,TAGS[it.tag][0]+' '+TAGS[it.tag][1],14,'#8a5a00'));
      this.cur=c;this.busy=false;
      kit.state.current={idx:this.idx,item:it.zh,answer:it.cls};
      this.cnt.setText(`第 ${this.idx+1} / ${this.order.length}`);
      this.tweens.add({targets:c,scale:1,alpha:1,y:420,duration:450,ease:'Cubic.easeOut'});
      this.limitDur=7000;this.limit=this.time.now+this.limitDur;
      this.timeout=this.time.delayedCall(this.limitDur,()=>{if(this.cur===c&&!this.busy)this.miss();});
    }
    update(){
      this.timer.clear();
      if(this.cur&&!this.busy){
        const f=Phaser.Math.Clamp((this.limit-this.time.now)/this.limitDur,0,1);
        this.timer.fillStyle(f>.35?0x49c96f:0xf25c54,1);this.timer.fillRect(W/2-180,510,360*f,10);
      }
    }
    addBead(i){
      const b=BINS[i],n=this.counts[i]++;
      const col=n%4,row=Math.floor(n/4);
      const bx=this.bins[i].bx-54+col*36,by=this.bins[i].by-14+row*34;
      if(b.poly){
        if(col>0)this.add.rectangle(bx-18,by,18,5,0xffffff,.8);
        this.add.circle(bx,by,12,b.color).setStrokeStyle(2,0xffffff,.8);
      }else{
        this.add.circle(bx+(row%2?9:-6),by+(col%2?8:-4),12,b.color).setStrokeStyle(2,0xffffff,.8);
      }
    }
    route(i){
      if(!this.cur||this.busy||kit.modalOpen())return;
      this.busy=true;this.timeout&&this.timeout.remove();
      const c=this.cur,it=this.order[this.idx],ok=i===it.cls,bin=this.bins[i];
      this.tweens.add({targets:c,x:bin.bx,y:bin.by-60,scale:.3,duration:380,ease:'Cubic.easeIn',onComplete:()=>{
        c.destroy();
        if(ok){
          this.correct++;PTS.l2+=3;kit.addScore(3);kit.sfx('coin');this.addBead(i);
          kit.toast(it.wz,it.wv,'good',1300);
        }else{
          kit.sfx('buzz');
          kit.toast(it.wz,it.wv+' — chưa đúng','bad',2000);
          this.tweens.add({targets:this.bins[it.cls],alpha:.3,yoyo:true,repeat:2,duration:150});
        }
        kit.log({l2:this.idx,item:it.zh,pick:i,ok});
        this.idx++;this.cur=null;this.time.delayedCall(ok?500:1700,()=>this.next());
      }});
    }
    miss(){
      this.busy=true;const c=this.cur,it=this.order[this.idx];
      kit.toast('太慢了！'+it.wz,'Chậm quá! '+it.wv,'bad',1900);
      kit.log({l2:this.idx,item:it.zh,miss:true});
      this.tweens.add({targets:c,alpha:0,duration:300,onComplete:()=>c.destroy()});
      this.idx++;this.cur=null;this.time.delayedCall(1700,()=>this.next());
    }
    async end(){
      kit.state.phase='l2-quiz';this.cur=null;this.timer.clear();
      const ok=await kit.quiz({id:'lipid-poly',zh:'脂質是聚合物嗎？',vi:'Lipid có phải polymer không?',points:3,
        options:[{zh:'不是（例：甘油＋脂肪酸）',vi:'Không (vd: glycerol + acid béo)',correct:true},{zh:'是，單體是胺基酸',vi:'Có, đơn phân là amino acid'},{zh:'是，單體是單醣',vi:'Có, đơn phân là monosaccharide'}],
        explainZh:'脂質不是聚合物。其他三類都是小零件接起來。',explainVi:'Lipid không phải polymer. Ba nhóm còn lại là đơn phân nối lại.'});
      if(ok)PTS.l2+=3;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：看連接，認官能基 ====================== */
  const AC={C:0xa7b3bb,O:0xf25c54,N:0x4aa3ff,H:0xf2f8fa,R:0x49c96f,Q:0x27586b};
  const ROUNDS=[
    {t:'carb',flip:1},{t:'carb',flip:-1},{t:'amino',flip:1},{t:'amino',flip:-1},{t:'unk',flip:1},{t:'unk',flip:-1}];
  const ANS={carb:'acid',amino:'base',unk:'link'};
  const OPTS=[
    {k:'acid',zh:'放出 H⁺ → 酸',vi:'Cho ra H⁺ → acid',fill:0xff9f8f},
    {k:'base',zh:'接住 H⁺ → 鹼',vi:'Nhận H⁺ → base',fill:0x8ec9ff},
    {k:'link',zh:'要看連接',vi:'Phải xem cách nối',fill:0xf5c542}];
  const RES={
    carb:{name:'羧基 —COOH',good:['羧基 —COOH：放出 H⁺','Carboxyl: cho ra H⁺ → acid'],bad:['C 上有 =O 和 —OH → 羧基，酸','C có =O và —OH → carboxyl, acid']},
    amino:{name:'胺基 —NH₂',good:['胺基 —NH₂：接住 H⁺','Amino: nhận H⁺ → base'],bad:['N 接 H → 胺基，接住 H⁺ 是鹼','N nối H → amino, nhận H⁺ là base']},
    unk:{name:'C=O ？',good:['光看 C=O 不夠，看連接','Chỉ C=O chưa đủ, phải xem cách nối'],bad:['要有 =O 和 —OH 才是羧基','Phải có =O và —OH mới là carboxyl']}};
  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      this.rounds=kit.shuffle(ROUNDS);this.i=0;this.correct=0;this.objs=[];this.locked=true;
      this.prog=txt(this,W/2,52,'',20,'#9bc0cc');
      kit.hud('看連接，不只看顏色。','Nhìn cách nối, không chỉ nhìn màu.');
      kit.modal({zh:'關卡 3：看連接',vi:'Màn 3: Nhìn cách nối',html:`
        <ul><li>羧基 —COOH：放出 H⁺，是酸<span class="vn">Carboxyl: cho ra H⁺ → acid</span></li>
        <li>胺基 —NH₂：接住 H⁺，是鹼<span class="vn">Amino: nhận H⁺ → base</span></li>
        <li>顏色只幫你找到 O 和 N<span class="vn">Màu chỉ giúp tìm O và N</span></li></ul>
        <p>連接方式才決定性質。<span class="vn">Cách nối mới quyết định tính chất.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l3-play';this.next();}}]});
    }
    atom(c,x,y,k,label){
      const e=this.add.circle(x,y,38,AC[k]).setStrokeStyle(3,0xffffff,.6);
      if(k==='Q')e.setStrokeStyle(4,0xf5c542,1);
      c.push(e,txt(this,x,y,label||k,22,k==='H'||k==='C'||k==='R'?'#10222a':'#ffffff'));
    }
    bond(c,x1,y1,x2,y2,dbl,dash){
      const g=this.add.graphics();g.lineStyle(5,0xffffff,dash?.6:.9);
      const dx=y2-y1,dy=x1-x2,l=Math.hypot(dx,dy)||1,ox=dx/l*(dbl?9:0),oy=dy/l*(dbl?9:0);
      const seg=(a,b,cc,d)=>{if(dash){const n=8;for(let i=0;i<n;i+=2){g.beginPath();g.moveTo(a+(cc-a)*i/n,b+(d-b)*i/n);g.lineTo(a+(cc-a)*(i+1)/n,b+(d-b)*(i+1)/n);g.strokePath();}}else{g.beginPath();g.moveTo(a,b);g.lineTo(cc,d);g.strokePath();}};
      if(dbl){seg(x1+ox,y1+oy,x2+ox,y2+oy);seg(x1-ox,y1-oy,x2-ox,y2-oy);}else seg(x1,y1,x2,y2);
      c.push(g);this.children.sendToBack(g);
    }
    draw(type,f){
      const o=[];const X=CX,Y=320;
      if(type==='carb'){
        this.bond(o,X-f*160,Y+90,X,Y+40);this.bond(o,X,Y+40,X,Y-100,true);this.bond(o,X,Y+40,X+f*130,Y+120);this.bond(o,X+f*130,Y+120,X+f*250,Y+120);
        this.atom(o,X-f*160,Y+90,'R');this.atom(o,X,Y+40,'C');this.atom(o,X,Y-100,'O');this.atom(o,X+f*130,Y+120,'O');this.atom(o,X+f*250,Y+120,'H');
      }else if(type==='amino'){
        this.bond(o,X-f*170,Y+40,X,Y+40);this.bond(o,X,Y+40,X+f*110,Y-60);this.bond(o,X,Y+40,X+f*110,Y+140);
        this.atom(o,X-f*170,Y+40,'R');this.atom(o,X,Y+40,'N');this.atom(o,X+f*110,Y-60,'H');this.atom(o,X+f*110,Y+140,'H');
      }else{
        this.bond(o,X-f*160,Y+90,X,Y+40);this.bond(o,X,Y+40,X,Y-100,true);this.bond(o,X,Y+40,X+f*160,Y+110,false,true);
        this.atom(o,X-f*160,Y+90,'R');this.atom(o,X,Y+40,'C');this.atom(o,X,Y-100,'O');this.atom(o,X+f*160,Y+110,'Q','?');
      }
      return o;
    }
    next(){
      this.objs.forEach(o=>o.destroy());this.objs=[];
      if(this.i>=this.rounds.length){this.end();return;}
      const r=this.rounds[this.i];
      this.prog.setText(`第 ${this.i+1} / 6 題`);
      this.objs=this.draw(r.t,r.flip);
      kit.hud('這個部分有什麼性質？','Phần này có tính chất gì?');
      kit.state.current={i:this.i,type:r.t,answer:ANS[r.t]};
      const ys=[640,736,832];
      kit.shuffle(OPTS).forEach((op,n)=>{
        const b=btn(this,W/2,ys[n],640,86,op.zh,op.vi,op.fill,()=>this.pick(op.k));
        this.objs.push(b);
      });
      this.locked=false;
    }
    pick(k){
      if(this.locked)return;this.locked=true;
      const r=this.rounds[this.i],ok=k===ANS[r.t],R=RES[r.t];
      const nm=txt(this,W/2,520,R.name,28,'#f5c542');this.objs.push(nm);
      if(ok){this.correct++;PTS.l3+=4;kit.addScore(4);kit.sfx('coin');kit.toast(R.good[0],R.good[1],'good',1700);}
      else{kit.sfx('buzz');kit.toast(R.bad[0],R.bad[1],'bad',2400);}
      kit.log({l3:this.i,type:r.t,pick:k,ok});
      this.i++;this.time.delayedCall(ok?1500:2500,()=>this.next());
    }
    async end(){
      kit.state.phase='l3-quiz';kit.hud('最後兩題。','Hai câu cuối.');
      const a=await kit.quiz({id:'what-decides',zh:'什麼決定官能基的性質？',vi:'Điều gì quyết định tính chất nhóm chức?',points:5,
        options:[{zh:'原子怎麼連接',vi:'Các nguyên tử nối thế nào',correct:true},{zh:'圖上的顏色',vi:'Màu trên hình'},{zh:'分子有多大',vi:'Phân tử lớn cỡ nào'}],
        explainZh:'顏色只幫你找 O 和 N。醛基、酮基、羧基都有 C=O，接的東西不同，性質就不同。',explainVi:'Màu chỉ giúp tìm O và N. Cùng có C=O nhưng nối khác thì tính chất khác.'});
      if(a)PTS.l3+=5;
      const b=await kit.quiz({id:'amino-acid',zh:'胺基酸 = ？',vi:'Amino acid = ?',points:4,
        options:[{zh:'胺基 + 羧基',vi:'Nhóm amino + carboxyl',correct:true},{zh:'兩個胺基',vi:'Hai nhóm amino'},{zh:'兩個羧基',vi:'Hai nhóm carboxyl'}],
        explainZh:'胺基酸 = 胺基 + 羧基。第 3 週會學。',explainVi:'Amino acid = amino + carboxyl. Tuần 3 sẽ học.'});
      if(b)PTS.l3+=4;
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:6-this.correct,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'細胞核放 DNA；粒線體做 ATP',vi:'Nhân chứa DNA; ty thể tạo ATP'},
        {zh:'小零件接起來 → 大分子',vi:'Đơn phân nối lại → đại phân tử'},
        {zh:'脂質不是聚合物',vi:'Lipid không phải polymer'},
        {zh:'羧基是酸，胺基是鹼；看連接',vi:'Carboxyl là acid, amino là base; nhìn cách nối'}]});
    }
  }

  return [L1,L2,L3];
  }
  kit.start(defineScenes);
})();
