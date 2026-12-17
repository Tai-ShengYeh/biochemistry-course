/* 第 3 週 · 胺基酸組裝（Amino Acid Assembly）
   內容依據：site/vi-a2/w03.html 投影片
   - 胺基酸四部分：α碳（中心）、胺基 —NH₃⁺（鹼）、羧基 —COO⁻（酸）、側鏈 R（20 種的唯一差別）
   - 考試要畫兩性離子：—NH₃⁺ 和 —COO⁻（不是 —NH₂ 和 —COOH）；pH 7.4 體內
   - 側鏈四類：非極性（疏水，躲在裡面）、極性不帶電（親水，形成氫鍵）、帶正電（鹼性）、帶負電（酸性）
   - 非極性躲裡面：因為水把它們擠進去（不是因為喜歡彼此），跟第 2 週油和水一樣
   - 胜肽鍵三重點：脫水（一定跑出 H₂O）、平面（C—N 不能轉，六個原子同一平面）、有方向（N端 → C端）
   - 2 個二肽、3 個三肽、>10 個多肽、摺疊+有功能 蛋白質
   - pI：淨電荷為 0 的 pH；pH<pI 帶正電往負極；pH>pI 帶負電往正極
   - 雙硫鍵：兩個 Cys 的 —SH 接起來，是共價鍵（不是弱作用力）
   配分：關卡1 34 分、關卡2 32 分、關卡3 34 分，共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:3,gameId:'w03_game',gameName:'遊戲：胺基酸組裝',
    titleZh:'第 3 週 · 胺基酸組裝',titleVi:'Tuần 3 · Lắp ráp axit amin',width:720,height:960});
  const W=720,H=960;
  const F='"Noto Sans TC","Microsoft JhengHei","PingFang TC","Be Vietnam Pro",sans-serif';
  const C={atp:0xf5c542,nadh:0xb886f7,nad:0x7dd3fc,glc:0x49c96f,c3:0x34b3c2,pyr:0xe56b3c,bad:0xf25c54,good:0x49c96f,
    panel:0x13323e,hi:0x1a4252,line:0x27586b,p:0xff9f43};
  const PTS={l1:0,l2:0,l3:0};
  const WR={n:0};
  const qs=new URLSearchParams(location.search);

  function txt(s,x,y,str,size,color,extra){
    return s.add.text(x,y,str,Object.assign({fontFamily:F,fontSize:Math.round(Math.max(22,size*1.15))+'px',color:color||'#f2f8fa',fontStyle:'bold',align:'center'},extra||{})).setOrigin(.5);
  }
  function token(s,x,y,label,color,r,sub){
    r=r||30;const c=s.add.container(x,y);
    const g=s.add.circle(0,0,r,color).setStrokeStyle(3,0xffffff,.55);
    const t=txt(s,0,sub?-6:0,label,Math.round(r*.5),'#10222a');
    c.add([g,t]);if(sub){c.add(txt(s,0,r*.42,sub,Math.round(r*.3),'#10222a'));}
    c.hit=g;return c;
  }
  function box(s,x,y,w,h,fill,stroke){return s.add.rectangle(x,y,w,h,fill==null?C.panel:fill).setStrokeStyle(2,stroke==null?C.line:stroke);}
  /* 可點的長方形按鈕：zh 主標、vi 副標 */
  function chip(s,x,y,w,h,zh,vi,fill,zhSize){
    const c=s.add.container(x,y);
    const bg=s.add.rectangle(0,0,w,h,fill==null?C.hi:fill).setStrokeStyle(3,C.line);
    bg.setInteractive({useHandCursor:true});
    c.add(bg);
    c.zt=txt(s,0,vi?-h*.17:0,zh,zhSize||26,'#f2f8fa');c.add(c.zt);
    if(vi){c.vt=txt(s,0,h*.25,vi,18,'#9bc0cc');c.add(c.vt);}
    c.hit=bg;c.bg=bg;return c;
  }
  function floatUp(s,x,y,str,color){const t=txt(s,x,y,str,30,color||'#f5c542');s.tweens.add({targets:t,y:y-70,alpha:0,duration:900,onComplete:()=>t.destroy()});}

  /* 分類器：卡片依序出現，點一個桶子。o:{cards:[{zh,vi,bin,whyZh,whyVi}],bins:[{x,y,w,h,zh,vi}],pts,cardY,onPts,onDone} */
  function sorter(s,o){
    const objs=[];let i=0,busy=false,right=0;
    const bins=o.bins.map((b,k)=>{
      const c=chip(s,b.x,b.y,b.w,b.h,b.zh,b.vi,C.hi,b.size||28);
      c.hit.on('pointerdown',()=>pick(k));objs.push(c);return c;});
    const cardBox=s.add.rectangle(W/2,o.cardY,o.cardW||420,150,0x1d5666).setStrokeStyle(4,C.p);objs.push(cardBox);
    const cz=txt(s,W/2,o.cardY-18,'',40,'#ffffff');objs.push(cz);
    const cv=txt(s,W/2,o.cardY+38,'',18,'#cfe6ee');objs.push(cv);
    const cnt=txt(s,W/2,o.cardY-110,'',20,'#9bc0cc');objs.push(cnt);
    function show(){
      if(i>=o.cards.length){destroy();o.onDone(right);return;}
      const cd=o.cards[i];cz.setText(cd.zh);cv.setText(cd.vi||'');cnt.setText((i+1)+' / '+o.cards.length);
      cardBox.setScale(.7);s.tweens.add({targets:cardBox,scale:1,duration:250,ease:'Back.easeOut'});
      busy=false;kit.state.currentCard=cd.zh;
    }
    function pick(k){
      if(busy||kit.modalOpen())return;busy=true;
      const cd=o.cards[i],ok=k===cd.bin;
      kit.log({sort:cd.zh,pick:o.bins[k].zh,ok});
      if(ok){right++;kit.addScore(o.pts);o.onPts(o.pts);kit.sfx('coin');
        kit.toast(`對！${cd.zh}：${cd.whyZh}`,`Đúng! ${cd.whyVi}`,'good',1600);
        s.tweens.add({targets:bins[k].bg,alpha:.4,yoyo:true,duration:120,repeat:1});}
      else{WR.n++;kit.sfx('bad');
        kit.toast(`${cd.zh} → ${o.bins[cd.bin].zh}。${cd.whyZh}`,`${cd.whyVi}`,'bad',2200);
        s.tweens.add({targets:bins[cd.bin].bg,alpha:.3,yoyo:true,duration:150,repeat:3});}
      i++;s.time.delayedCall(ok?900:1700,show);
    }
    function destroy(){objs.forEach(x=>x.destroy());}
    show();
    return {destroy};
  }

  function defineScenes(){
  /* ====================== 關卡 1：組裝胺基酸 ====================== */
  const PARTS=[
    {k:'c',zh:'α碳',vi:'Carbon α',slot:0,form:'α碳',tz:'α碳是中心。四個東西接在上面。',tv:'Carbon α là trung tâm. 4 thứ gắn lên nó.'},
    {k:'n',zh:'胺基',vi:'Nhóm amino',slot:1,form:'—NH₃⁺',tz:'胺基是鹼，可以接 H⁺。',tv:'Nhóm amino là base, nhận H⁺.'},
    {k:'o',zh:'羧基',vi:'Nhóm carboxyl',slot:2,form:'—COO⁻',tz:'羧基是酸，可以放 H⁺。',tv:'Nhóm carboxyl là acid, nhả H⁺.'},
    {k:'r',zh:'側鏈',vi:'Mạch bên',slot:3,form:'R',tz:'側鏈是 20 種的唯一差別。',tv:'Mạch bên là điểm khác duy nhất của 20 loại.'}];
  const SLOTS=[
    {x:360,y:300,zh:'中心',vi:'Trung tâm'},
    {x:120,y:300,zh:'是鹼',vi:'Là base'},
    {x:600,y:300,zh:'是酸',vi:'Là acid'},
    {x:360,y:520,zh:'個性',vi:'Tính cách'}];
  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      this.placed=0;this.sel=null;this.bad={};kit.state.placed=0;
      // 連線
      [1,2,3].forEach(i=>this.add.rectangle((SLOTS[0].x+SLOTS[i].x)/2,(SLOTS[0].y+SLOTS[i].y)/2,
        Math.abs(SLOTS[i].x-SLOTS[0].x)||10,Math.abs(SLOTS[i].y-SLOTS[0].y)||10,0x27586b).setOrigin(.5));
      this.slotObj=SLOTS.map((sl,i)=>{
        const g=this.add.circle(sl.x,sl.y,i===0?62:68,0x0f2a34).setStrokeStyle(4,C.p);
        g.setInteractive({useHandCursor:true});g.on('pointerdown',()=>this.tapSlot(i));
        this.tweens.add({targets:g,alpha:.6,yoyo:true,repeat:-1,duration:700});
        const lab=txt(this,sl.x,sl.y+(i===3?98:98),sl.zh+'\n'+sl.vi,18,'#9bc0cc');
        return {g,lab,x:sl.x,y:sl.y};});
      // 零件托盤
      box(this,W/2,775,700,200,C.hi);
      txt(this,W/2,690,'零件  Linh kiện',18,'#9bc0cc');
      const order=kit.shuffle([0,1,2,3]);
      this.chips=order.map((pi,j)=>{
        const p=PARTS[pi];const c=chip(this,105+j*170,785,160,120,p.zh,p.vi,0x1d5666,28);
        c.part=p;c.hit.on('pointerdown',()=>this.tapPart(c));return c;});
      kit.hud('先點零件，再點它要去的位置。','Chạm linh kiện, rồi chạm vị trí của nó.');
      kit.modal({zh:'胺基酸組裝',vi:'Lắp ráp axit amin',html:`
        <p>20 種胺基酸，結構幾乎一樣。<span class="vn">20 loại axit amin có cấu trúc gần giống nhau.</span></p>
        <ul><li>先組裝四個部分<span class="vn">Lắp 4 phần</span></li>
        <li>再選正確的電荷形式<span class="vn">Rồi chọn dạng điện tích đúng</span></li></ul>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l1-build';kit.sfx('tap');}}]});
    }
    tapPart(c){
      if(c.done||kit.modalOpen()||kit.state.phase!=='l1-build')return;
      if(this.sel)this.sel.bg.setStrokeStyle(3,C.line);
      this.sel=c;c.bg.setStrokeStyle(6,0xffffff);kit.sfx('tap');kit.state.selected=c.part.k;
    }
    tapSlot(i){
      if(kit.modalOpen()||kit.state.phase!=='l1-build')return;
      if(!this.sel){kit.toast('先點下面的零件。','Chạm linh kiện bên dưới trước.','',1200);return;}
      const c=this.sel,p=c.part,so=this.slotObj[i];
      if(so.filled)return;
      if(p.slot===i){
        so.filled=true;c.done=true;this.sel=null;kit.state.selected=null;
        this.tweens.killTweensOf(so.g);so.g.setAlpha(1).setFillStyle(p.k==='r'?0x8b5e1f:p.k==='c'?0x3a3a3a:p.k==='n'?0x1f6f8b:0x8b3a1f).setStrokeStyle(4,0xffffff);
        c.destroy();
        const f=txt(this,so.x,so.y,p.form,p.k==='c'?30:21,'#ffffff');
        f.setScale(.3);this.tweens.add({targets:f,scale:1,duration:300,ease:'Back.easeOut'});
        const pt=this.bad[p.k]?0:4;PTS.l1+=pt;kit.addScore(pt);this.placed++;kit.state.placed=this.placed;
        kit.sfx('coin');kit.log({l1:'place',part:p.k,ok:true});
        kit.toast(p.tz,p.tv,'good',1700);
        if(this.placed===4)this.time.delayedCall(1500,()=>this.zwit());
      }else{
        this.bad[p.k]=true;WR.n++;kit.sfx('bad');kit.log({l1:'place',part:p.k,slot:i,ok:false});
        kit.toast(`不對。${p.tz}`,p.tv,'bad',2200);
        c.bg.setStrokeStyle(3,C.line);this.sel=null;kit.state.selected=null;
      }
    }
    zwit(){
      kit.state.phase='l1-zwit';
      kit.hud('在 pH 7.4 的體內，要畫哪一種？','Trong cơ thể pH 7,4, vẽ dạng nào?');
      box(this,W/2,775,700,200,C.hi);
      this.zt=[];
      const a=chip(this,190,775,320,150,'—NH₂ 和 —COOH','中性  Trung tính',0x3a3f46,26);
      const b=chip(this,530,775,320,150,'—NH₃⁺ 和 —COO⁻','兩性離子  Ion lưỡng cực',0x1d5666,26);
      this.zbad=false;
      a.hit.on('pointerdown',()=>{if(kit.modalOpen()||this.zdone)return;this.zbad=true;WR.n++;kit.sfx('bad');kit.log({l1:'zwit',pick:'neutral',ok:false});
        kit.toast('錯。體內胺基抓了 H⁺，羧基放了 H⁺。','Sai. Trong cơ thể: amino nhận H⁺, carboxyl nhả H⁺.','bad',2400);});
      b.hit.on('pointerdown',()=>{if(kit.modalOpen()||this.zdone)return;this.zdone=true;kit.sfx('coin');
        const pt=this.zbad?0:8;PTS.l1+=pt;kit.addScore(pt);kit.log({l1:'zwit',pick:'zwitterion',ok:true});
        kit.toast('對！同時有正電和負電。考試請畫兩性離子。','Đúng! Vừa có điện + vừa có điện −. Khi thi vẽ ion lưỡng cực.','good',2200);
        this.time.delayedCall(2300,()=>this.q());});
    }
    async q(){
      kit.state.phase='l1-quiz';
      const ok=await kit.quiz({id:'aa-diff',zh:'20 種胺基酸，差別在哪裡？',vi:'20 loại axit amin khác nhau ở đâu?',points:10,
        options:[{zh:'側鏈',vi:'Mạch bên',correct:true},{zh:'α碳',vi:'Carbon α'},{zh:'胺基',vi:'Nhóm amino'},{zh:'羧基',vi:'Nhóm carboxyl'}],
        explainZh:'α碳、胺基、羧基都一樣。只有側鏈不同，它決定個性。',explainVi:'Carbon α, amino, carboxyl đều giống nhau. Chỉ mạch bên khác, nó quyết định tính cách.'});
      if(ok)PTS.l1+=10;else WR.n++;
      this.scene.start('L2');
    }
  }

  /* ====================== 關卡 2：側鏈四類 ====================== */
  const W3=(zh,vi)=>({zh,vi});
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      const nonpolar={zh:'疏水，躲在裡面。',vi:'Kỵ nước, trốn vào trong.'};
      const cards=[
        {zh:'Leu',vi:'',bin:0,whyZh:'非極性，疏水。',whyVi:'Không phân cực, kỵ nước.'},
        {zh:'Val',vi:'',bin:0,whyZh:'非極性，疏水。',whyVi:'Không phân cực, kỵ nước.'},
        {zh:'Ser',vi:'',bin:1,whyZh:'極性不帶電，形成氫鍵。',whyVi:'Phân cực, không tích điện, tạo liên kết H.'},
        {zh:'Cys',vi:'',bin:1,whyZh:'極性不帶電，形成氫鍵。',whyVi:'Phân cực, không tích điện, tạo liên kết H.'},
        {zh:'Lys',vi:'',bin:2,whyZh:'帶正電，鹼性側鏈。',whyVi:'Tích điện dương, mạch bên base.'},
        {zh:'His',vi:'',bin:2,whyZh:'帶正電，鹼性側鏈。',whyVi:'Tích điện dương, mạch bên base.'},
        {zh:'Asp',vi:'',bin:3,whyZh:'帶負電，酸性側鏈。',whyVi:'Tích điện âm, mạch bên acid.'},
        {zh:'Glu',vi:'',bin:3,whyZh:'帶負電，酸性側鏈。',whyVi:'Tích điện âm, mạch bên acid.'}];
      const bins=[
        {x:190,y:590,w:320,h:190,zh:'非極性',vi:'Không phân cực',size:28},
        {x:530,y:590,w:320,h:190,zh:'極性不帶電',vi:'Phân cực',size:28},
        {x:190,y:810,w:320,h:190,zh:'帶正電',vi:'Tích điện dương',size:28},
        {x:530,y:810,w:320,h:190,zh:'帶負電',vi:'Tích điện âm',size:28}];
      kit.hud('這個側鏈是哪一類？點桶子。','Mạch bên này thuộc nhóm nào? Chạm thùng.');
      kit.modal({zh:'關卡 2：側鏈分類',vi:'Màn 2: Phân loại mạch bên',html:`
        <p>不要背 20 個結構。先記四類的「個性」。<span class="vn">Đừng học thuộc 20 cấu trúc. Nhớ 4 nhóm trước.</span></p>
        <ul><li>非極性：疏水，躲在裡面<span class="vn">Không phân cực: kỵ nước, trốn vào trong</span></li>
        <li>極性不帶電：親水，形成氫鍵<span class="vn">Phân cực: ưa nước, tạo liên kết H</span></li>
        <li>帶正電 / 帶負電：親水<span class="vn">Tích điện +/−: ưa nước</span></li></ul>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l2-sort';kit.sfx('tap');
          sorter(this,{cards:kit.shuffle(cards),bins,pts:3,cardY:290,onPts:p=>{PTS.l2+=p;},onDone:()=>this.q()});}}]});
    }
    async q(){
      kit.state.phase='l2-quiz';
      const ok=await kit.quiz({id:'why-inside',zh:'為什麼非極性側鏈躲在裡面？',vi:'Vì sao mạch bên không phân cực trốn vào trong?',points:8,
        options:[{zh:'因為水把它們擠進去',vi:'Vì nước đẩy chúng vào trong',correct:true},{zh:'因為它們喜歡彼此',vi:'Vì chúng thích nhau'},{zh:'因為它們帶正電',vi:'Vì chúng tích điện dương'}],
        explainZh:'跟第 2 週油和水的道理完全一樣。第 4 週摺疊、第 10 週細胞膜還會再用。',explainVi:'Giống hệt dầu và nước ở tuần 2. Tuần 4 và tuần 10 sẽ dùng lại.'});
      if(ok)PTS.l2+=8;else WR.n++;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：胜肽鍵 ====================== */
  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      this.linked=[false,false];this.water=0;
      box(this,W/2,110,560,100,C.panel);
      this.wat=txt(this,W/2,110,'脫掉的水 H₂O：0',26,'#7dd3fc');
      this.name=txt(this,W/2,470,'',34,'#f5c542');
      this.nameVi=txt(this,W/2,520,'',20,'#9bc0cc');
      const cols=[0x49c96f,0x34b3c2,0xe56b3c],nm=['Gly','Ala','Val'];
      this.beads=nm.map((n,i)=>token(this,130+i*230,300,n,cols[i],62));
      this.bonds=[];
      this.btns=[0,1].map(i=>{
        const x=245+i*230;
        const c=chip(this,x,300,100,100,'接','Nối',0xff9f43,34);
        c.zt.setColor('#10222a');c.vt.setColor('#10222a');
        this.tweens.add({targets:c,scale:1.08,yoyo:true,repeat:-1,duration:500+i*100});
        c.hit.on('pointerdown',()=>this.link(i));return c;});
      txt(this,W/2,640,'羧基 + 胺基 → 脫掉一個水',20,'#9bc0cc');
      txt(this,W/2,690,'Carboxyl + amino → mất 1 nước',18,'#9bc0cc');
      kit.hud('點「接」，把胺基酸連成鏈。','Chạm «Nối» để nối axit amin thành chuỗi.');
      kit.modal({zh:'關卡 3：胜肽鍵',vi:'Màn 3: Liên kết peptide',html:`
        <p>羧基和胺基接起來，會脫掉一個水。<span class="vn">Carboxyl nối amino sẽ mất 1 phân tử nước.</span></p>
        <p>先連鏈，再回答幾個問題。<span class="vn">Nối chuỗi, rồi trả lời vài câu hỏi.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l3-link';kit.sfx('tap');}}]});
    }
    link(i){
      if(kit.modalOpen()||kit.state.phase!=='l3-link'||this.linked[i])return;
      this.linked[i]=true;const b=this.btns[i];
      const x=b.x;b.destroy();
      const bond=this.add.rectangle(x,300,130,22,0xffffff).setStrokeStyle(3,0x10222a);this.bonds.push(bond);
      this.beads.forEach(d=>this.children.bringToTop(d));
      this.water++;this.wat.setText('脫掉的水 H₂O：'+this.water);
      floatUp(this,x,240,'H₂O','#7dd3fc');
      PTS.l3+=4;kit.addScore(4);kit.sfx('coin');kit.state.water=this.water;kit.log({l3:'link',i});
      const n=this.linked.filter(Boolean).length;
      if(n===1){kit.toast('二肽！一定跑出一個 H₂O。','Dipeptide! Luôn tạo ra 1 H₂O.','good',1500);}
      else{kit.toast('接了 2 個鍵，脫掉 2 個水。','2 liên kết, mất 2 nước.','good',1500);
        this.time.delayedCall(1700,()=>this.quizzes());}
    }
    async quizzes(){
      kit.state.phase='l3-quiz';
      this.name.setText('Gly — Ala — Val');
      const Q=async(o)=>{const ok=await kit.quiz(o);if(ok)PTS.l3+=o.points;else WR.n++;return ok;};
      await Q({id:'pep-name',zh:'3 個胺基酸接起來，叫什麼？',vi:'3 axit amin nối lại gọi là gì?',points:4,
        options:[{zh:'三肽',vi:'Tripeptide',correct:true},{zh:'二肽',vi:'Dipeptide'},{zh:'多肽',vi:'Polypeptide'},{zh:'蛋白質',vi:'Protein'}],
        explainZh:'2 個＝二肽，3 個＝三肽，超過 10 個＝多肽。摺疊並有功能才叫蛋白質。',explainVi:'2 = dipeptide, 3 = tripeptide, >10 = polypeptide. Gấp cuộn và có chức năng mới là protein.'});
      await Q({id:'pep-planar',zh:'胜肽鍵的 C—N 鍵能自由旋轉嗎？',vi:'Liên kết C—N của peptide xoay tự do được không?',points:6,
        options:[{zh:'不能。六個原子在同一平面',vi:'Không. 6 nguyên tử cùng một mặt phẳng',correct:true},{zh:'可以自由旋轉',vi:'Xoay tự do được'},{zh:'只有加熱才能轉',vi:'Chỉ khi đun nóng mới xoay'}],
        explainZh:'平面是重點。下週的 α螺旋、β摺板都因為這個平面。',explainVi:'Mặt phẳng là điểm quan trọng. Xoắn α và gấp nếp β tuần sau đều nhờ nó.'});
      await Q({id:'pep-dir',zh:'胜肽序列一律怎麼寫？',vi:'Trình tự peptide luôn viết thế nào?',points:4,
        options:[{zh:'N端 → C端',vi:'Đầu N → đầu C',correct:true},{zh:'C端 → N端',vi:'Đầu C → đầu N'},{zh:'隨便寫',vi:'Viết tùy ý'}],
        explainZh:'胜肽鍵有方向：N端 → C端。',explainVi:'Liên kết peptide có hướng: đầu N → đầu C.'});
      await Q({id:'pI',zh:'pH 大於 pI 時，蛋白質帶什麼電？',vi:'Khi pH lớn hơn pI, protein mang điện gì?',points:6,
        options:[{zh:'帶負電，往正極跑',vi:'Tích điện âm, chạy về cực dương',correct:true},{zh:'帶正電，往負極跑',vi:'Tích điện dương, chạy về cực âm'},{zh:'不帶電，不動',vi:'Không điện, đứng yên'}],
        explainZh:'pH > pI 放掉較多 H⁺，帶負電。pH = pI 淨電荷 0，不動。這就是電泳的原理。',explainVi:'pH > pI nhả nhiều H⁺ nên mang điện âm. pH = pI điện tích ròng 0, đứng yên. Đó là nguyên lý điện di.'});
      await Q({id:'disulfide',zh:'雙硫鍵是什麼？',vi:'Liên kết disulfide là gì?',points:6,
        options:[{zh:'兩個 Cys 之間的共價鍵',vi:'Liên kết cộng hóa trị giữa 2 Cys',correct:true},{zh:'兩個 Cys 之間的弱作用力',vi:'Tương tác yếu giữa 2 Cys'},{zh:'兩個 Ser 之間的氫鍵',vi:'Liên kết H giữa 2 Ser'}],
        explainZh:'半胱胺酸的 —SH 互相接起來。很強，把蛋白質「釘」住。頭髮、胰島素都靠它。',explainVi:'—SH của Cys nối nhau. Rất mạnh, ghim protein lại. Tóc, insulin đều nhờ nó.'});
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:WR.n,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'胺基酸：α碳 + 胺基 + 羧基 + 側鏈；考試畫兩性離子',vi:'Axit amin: Cα + amino + carboxyl + mạch bên; thi vẽ ion lưỡng cực'},
        {zh:'側鏈四類；非極性被水擠進裡面',vi:'4 nhóm mạch bên; không phân cực bị nước đẩy vào trong'},
        {zh:'胜肽鍵：脫水、平面、N端 → C端',vi:'Liên kết peptide: mất nước, phẳng, đầu N → đầu C'},
        {zh:'pH = pI 淨電荷 0；雙硫鍵是共價鍵',vi:'pH = pI điện tích ròng 0; disulfide là liên kết cộng hóa trị'}]});
    }
  }

  return [L1,L2,L3];
  }
  kit.start(defineScenes);
})();
