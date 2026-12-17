/* 第 4 週 · 摺疊工廠（Protein Folding Factory）
   內容依據：site/vi-a2/w04.html 投影片
   - 四級結構：一級＝胺基酸順序（胜肽鍵，共價）；二級＝局部規則形狀 α螺旋/β摺板（主鏈氫鍵）；
     三級＝一條鏈的立體形狀（疏水作用、雙硫鍵）；四級＝很多條鏈組合（血紅素 4 條）
   - 最常見的錯：一條鏈摺疊完 = 三級（不是四級）；肌紅素 1 條鏈只到三級；血紅素 4 條鏈有四級
   - α螺旋：像彈簧，氫鍵在同一條鏈裡，例角蛋白（頭髮）；β摺板：像摺紙，氫鍵在股與股之間，例絲蛋白（蠶絲）
   - 分工：二級只靠主鏈 C=O 和 N—H，跟側鏈無關；三級側鏈才出場，疏水的躲進去
   - 變性：加熱（打斷弱作用力，煎蛋、發燒）、極端 pH（改變側鏈電荷，胃酸）、尿素/有機溶劑（破壞疏水核心）；全部是弱作用力
   - 變性：二、三、四級壞；一級沒壞（胜肽鍵是共價鍵），序列還在，有些可復性
   - 兩種蛋白質：纖維狀（長條、做結構：膠原蛋白、角蛋白）；球狀（圓的、做事情：酵素、血紅素、抗體）
   配分：關卡1 34 分、關卡2 32 分、關卡3 34 分，共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:4,gameId:'w04_game',gameName:'遊戲：摺疊工廠',
    titleZh:'第 4 週 · 摺疊工廠',titleVi:'Tuần 4 · Nhà máy gấp protein',width:720,height:960});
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
  /* ====================== 關卡 1：四個層級 ====================== */
  const LV=[ // index 0 = 一級（最下面）
    {zh:'一級結構',vi:'Bậc 1',y:660},{zh:'二級結構',vi:'Bậc 2',y:560},{zh:'三級結構',vi:'Bậc 3',y:460},{zh:'四級結構',vi:'Bậc 4',y:360}];
  const LVBINS=LV.map(l=>({x:W/2,y:l.y,w:640,h:84,zh:l.zh,vi:l.vi,size:26}));
  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      txt(this,W/2,60,'像蓋房子：磚 → 牆 → 房間 → 大樓',20,'#9bc0cc');
      const cardsA=[
        {zh:'胺基酸的順序',vi:'Thứ tự axit amin',bin:0,whyZh:'一級，靠胜肽鍵（共價）。',whyVi:'Bậc 1, nhờ liên kết peptide (cộng hóa trị).'},
        {zh:'局部的規則形狀',vi:'Hình dạng đều đặn cục bộ',bin:1,whyZh:'二級：α螺旋、β摺板。',whyVi:'Bậc 2: xoắn α, gấp nếp β.'},
        {zh:'一條鏈的立體形狀',vi:'Hình 3D của một chuỗi',bin:2,whyZh:'三級，靠疏水作用、雙硫鍵。',whyVi:'Bậc 3, nhờ tương tác kỵ nước, disulfide.'},
        {zh:'很多條鏈組合',vi:'Nhiều chuỗi ghép lại',bin:3,whyZh:'四級，鏈與鏈之間。',whyVi:'Bậc 4, giữa các chuỗi với nhau.'}];
      const cardsB=[
        {zh:'肌紅素：1 條鏈',vi:'Myoglobin: 1 chuỗi',bin:2,whyZh:'1 條鏈，只到三級。',whyVi:'1 chuỗi, chỉ đến bậc 3.'},
        {zh:'血紅素：4 條鏈',vi:'Hemoglobin: 4 chuỗi',bin:3,whyZh:'4 條鏈，有四級。',whyVi:'4 chuỗi, có bậc 4.'}];
      kit.hud('這是第幾級？點正確的層級。','Đây là bậc mấy? Chạm đúng bậc.');
      kit.modal({zh:'關卡 1：四個層級',vi:'Màn 1: 4 bậc cấu trúc',html:`
        <p>上週講「零件」。這週講「零件怎麼變成機器」。<span class="vn">Tuần trước nói về linh kiện. Tuần này nói linh kiện thành máy móc thế nào.</span></p>
        <ul><li>把說明放到正確的層級<span class="vn">Đặt mô tả vào đúng bậc</span></li>
        <li>再判斷肌紅素和血紅素<span class="vn">Rồi xác định myoglobin và hemoglobin</span></li></ul>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l1-sortA';kit.sfx('tap');
          sorter(this,{cards:kit.shuffle(cardsA),bins:LVBINS,pts:4,cardY:190,cardW:580,onPts:p=>{PTS.l1+=p;},onDone:()=>{
            kit.state.phase='l1-sortB';
            kit.toast('最常見的錯在下面！','Lỗi thường gặp nhất ở bên dưới!','',1500);
            sorter(this,{cards:kit.shuffle(cardsB),bins:LVBINS,pts:5,cardY:190,cardW:580,onPts:p=>{PTS.l1+=p;},onDone:()=>this.q()});}});}}]});
    }
    async q(){
      kit.state.phase='l1-quiz';
      const ok=await kit.quiz({id:'one-chain',zh:'一條鏈摺疊完，是幾級結構？',vi:'Một chuỗi gấp xong là bậc mấy?',points:8,
        options:[{zh:'三級',vi:'Bậc 3',correct:true},{zh:'四級',vi:'Bậc 4'},{zh:'二級',vi:'Bậc 2'},{zh:'一級',vi:'Bậc 1'}],
        explainZh:'四級一定要「很多條鏈」。一條鏈摺疊完＝三級。',explainVi:'Bậc 4 phải có NHIỀU chuỗi. Một chuỗi gấp xong = bậc 3.'});
      if(ok)PTS.l1+=8;else WR.n++;
      this.scene.start('L2');
    }
  }

  /* ====================== 關卡 2：α螺旋 vs β摺板 ====================== */
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      const cardsA=[
        {zh:'像彈簧',vi:'Như lò xo',bin:0,whyZh:'α螺旋像彈簧、像樓梯。',whyVi:'Xoắn α như lò xo, như cầu thang.'},
        {zh:'像摺紙',vi:'Như gấp giấy',bin:1,whyZh:'β摺板像摺紙、像百褶裙。',whyVi:'Gấp nếp β như gấp giấy.'},
        {zh:'氫鍵在同一條鏈裡',vi:'Liên kết H trong cùng một chuỗi',bin:0,whyZh:'α螺旋的氫鍵在同一條鏈裡。',whyVi:'Liên kết H của xoắn α nằm trong một chuỗi.'},
        {zh:'氫鍵在股與股之間',vi:'Liên kết H giữa các sợi',bin:1,whyZh:'β摺板的氫鍵在股與股之間。',whyVi:'Liên kết H của gấp nếp β nằm giữa các sợi.'},
        {zh:'角蛋白（頭髮）',vi:'Keratin (tóc)',bin:0,whyZh:'角蛋白是 α螺旋的例子。',whyVi:'Keratin là ví dụ của xoắn α.'},
        {zh:'絲蛋白（蠶絲）',vi:'Protein tơ (tơ tằm)',bin:1,whyZh:'絲蛋白是 β摺板的例子。',whyVi:'Protein tơ là ví dụ của gấp nếp β.'}];
      const binsA=[
        {x:190,y:700,w:320,h:300,zh:'α螺旋',vi:'Xoắn α',size:34},
        {x:530,y:700,w:320,h:300,zh:'β摺板',vi:'Gấp nếp β',size:34}];
      const cardsB=[
        {zh:'只靠主鏈氫鍵',vi:'Chỉ nhờ liên kết H mạch chính',bin:0,whyZh:'二級只靠主鏈的 C=O 和 N—H。',whyVi:'Bậc 2 chỉ nhờ C=O và N—H của mạch chính.'},
        {zh:'跟側鏈無關',vi:'Không liên quan mạch bên',bin:0,whyZh:'二級跟側鏈是什麼無關。',whyVi:'Bậc 2 không liên quan mạch bên là gì.'},
        {zh:'側鏈才出場',vi:'Mạch bên mới xuất hiện',bin:1,whyZh:'三級側鏈才出場。',whyVi:'Bậc 3 mạch bên mới xuất hiện.'},
        {zh:'疏水的躲進去',vi:'Kỵ nước trốn vào trong',bin:1,whyZh:'三級：疏水的躲進去。',whyVi:'Bậc 3: kỵ nước trốn vào trong.'}];
      const binsB=[
        {x:190,y:700,w:320,h:300,zh:'二級結構',vi:'Bậc 2',size:30},
        {x:530,y:700,w:320,h:300,zh:'三級結構',vi:'Bậc 3',size:30}];
      kit.hud('這是 α螺旋 還是 β摺板？','Đây là xoắn α hay gấp nếp β?');
      kit.modal({zh:'關卡 2：二級結構',vi:'Màn 2: Cấu trúc bậc hai',html:`
        <p>α螺旋像彈簧；β摺板像摺紙。<span class="vn">Xoắn α như lò xo; gấp nếp β như gấp giấy.</span></p>
        <p>然後記住分工：二級靠主鏈，三級才輪到側鏈。<span class="vn">Rồi nhớ phân công: bậc 2 nhờ mạch chính, bậc 3 mới đến mạch bên.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l2-sortA';kit.sfx('tap');
          sorter(this,{cards:kit.shuffle(cardsA),bins:binsA,pts:3,cardY:250,cardW:600,onPts:p=>{PTS.l2+=p;},onDone:()=>{
            kit.state.phase='l2-sortB';kit.hud('分工：二級還是三級？','Phân công: bậc 2 hay bậc 3?');
            kit.toast('分工要記住！','Nhớ phân công!','',1300);
            sorter(this,{cards:kit.shuffle(cardsB),bins:binsB,pts:2,cardY:250,cardW:600,onPts:p=>{PTS.l2+=p;},onDone:()=>this.q()});}});}}]});
    }
    async q(){
      kit.state.phase='l2-quiz';
      const ok=await kit.quiz({id:'ss-hbond',zh:'α螺旋、β摺板靠什麼氫鍵？',vi:'Xoắn α, gấp nếp β nhờ liên kết H của gì?',points:6,
        options:[{zh:'主鏈',vi:'Mạch chính',correct:true},{zh:'側鏈',vi:'Mạch bên'},{zh:'疏水核心',vi:'Lõi kỵ nước'}],
        explainZh:'兩個都靠主鏈氫鍵，不是側鏈。所以理論上，任何序列都能形成 α螺旋。',explainVi:'Cả hai đều nhờ liên kết H mạch chính, không phải mạch bên. Nên bất kỳ trình tự nào cũng có thể tạo xoắn α.'});
      if(ok)PTS.l2+=6;else WR.n++;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：變性 ====================== */
  const AGENTS=[
    {k:'heat',zh:'加熱',vi:'Đun nóng',eff:0,tz:'加熱打斷弱作用力。例：煎蛋、發燒。',tv:'Đun nóng phá tương tác yếu. VD: chiên trứng, sốt.'},
    {k:'ph',zh:'極端 pH',vi:'pH cực đoan',eff:1,tz:'極端 pH 改變側鏈電荷。例：胃酸消化蛋白質。',tv:'pH cực đoan đổi điện tích mạch bên. VD: axit dạ dày.'},
    {k:'urea',zh:'尿素、有機溶劑',vi:'Urê, dung môi',eff:2,tz:'尿素、有機溶劑破壞疏水核心。實驗室常用。',tv:'Urê, dung môi phá lõi kỵ nước. Hay dùng ở phòng thí nghiệm.'}];
  const EFFS=[{zh:'打斷弱作用力',vi:'Phá tương tác yếu'},{zh:'改變側鏈電荷',vi:'Đổi điện tích'},{zh:'破壞疏水核心',vi:'Phá lõi kỵ nước'}];
  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      this.matched=0;this.sel=null;this.badA={};this.folded=true;
      // 蛋白質鏈：10 顆珠子（序列）
      const N=10;this.beads=[];this.lineG=this.add.graphics();
      for(let i=0;i<N;i++){
        const a=i/N*Math.PI*2,fx=W/2+Math.cos(a)*70+(i%2?8:-8),fy=190+Math.sin(a)*60;
        const ux=90+i*60,uy=190+(i%2?10:-10);
        const b=this.add.circle(fx,fy,20,Phaser.Display.Color.GetColor(60+i*18,190-i*8,200-i*10)).setStrokeStyle(3,0xffffff,.6);
        b.fx=fx;b.fy=fy;b.ux=ux;b.uy=uy;this.beads.push(b);}
      this.stateTxt=txt(this,W/2,300,'摺好了  Đã gấp',22,'#49c96f');
      this.lab1=txt(this,W/2,375,'① 選原因  Chọn nguyên nhân',18,'#9bc0cc');
      this.lab2=txt(this,W/2,630,'② 它做了什麼？ Nó làm gì?',18,'#9bc0cc');
      this.aChips=AGENTS.map((a,i)=>{
        const c=chip(this,125+i*235,470,220,130,a.zh,a.vi,0x1d5666,22);c.ag=a;c.hit.on('pointerdown',()=>this.tapAgent(c));return c;});
      const order=kit.shuffle([0,1,2]);
      this.eChips=order.map((e,j)=>{
        const c=chip(this,125+j*235,730,220,130,EFFS[e].zh,EFFS[e].vi,0x3a3f46,22);c.e=e;c.hit.on('pointerdown',()=>this.tapEff(c));return c;});
      kit.hud('先選變性的原因，再選它做了什麼。','Chọn nguyên nhân biến tính, rồi chọn nó làm gì.');
      kit.modal({zh:'關卡 3：變性',vi:'Màn 3: Biến tính',html:`
        <p>形狀壞掉＝功能沒了。最好的例子：煎蛋。<span class="vn">Hình dạng hỏng = mất chức năng. Ví dụ: chiên trứng.</span></p>
        <ul><li>配對「原因」和「做了什麼」<span class="vn">Nối nguyên nhân với tác động</span></li>
        <li>判斷哪些層級壞掉<span class="vn">Xác định bậc nào hỏng</span></li></ul>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l3-match';kit.sfx('tap');}}]});
    }
    update(){
      this.lineG.clear();this.lineG.lineStyle(6,0xffffff,.5);this.lineG.beginPath();
      this.beads.forEach((b,i)=>{if(i===0)this.lineG.moveTo(b.x,b.y);else this.lineG.lineTo(b.x,b.y);});
      this.lineG.strokePath();this.children.sendToBack(this.lineG);
    }
    unfold(){
      this.folded=false;this.stateTxt.setText('變性了  Đã biến tính').setColor('#f25c54');
      this.beads.forEach((b,i)=>this.tweens.add({targets:b,x:b.ux,y:b.uy,duration:700,delay:i*40,ease:'Cubic.easeInOut'}));
    }
    refold(){
      this.folded=true;this.stateTxt.setText('摺好了  Đã gấp').setColor('#49c96f');
      this.beads.forEach((b,i)=>this.tweens.add({targets:b,x:b.fx,y:b.fy,duration:700,delay:i*40,ease:'Cubic.easeInOut'}));
    }
    tapAgent(c){
      if(c.done||kit.modalOpen()||kit.state.phase!=='l3-match'||!this.folded)return;
      if(this.sel)this.sel.bg.setStrokeStyle(3,C.line);
      this.sel=c;c.bg.setStrokeStyle(6,0xffffff);kit.sfx('tap');kit.state.selected=c.ag.k;
    }
    tapEff(c){
      if(c.done||kit.modalOpen()||kit.state.phase!=='l3-match'||!this.folded)return;
      if(!this.sel){kit.toast('先選上面的原因。','Chọn nguyên nhân phía trên trước.','',1200);return;}
      const a=this.sel.ag;
      if(c.e===a.eff){
        const pt=this.badA[a.k]?0:6;PTS.l3+=pt;kit.addScore(pt);kit.sfx('coin');kit.log({l3:'match',agent:a.k,ok:true});
        this.sel.done=true;c.done=true;this.sel.bg.setFillStyle(0x2d7a46).setStrokeStyle(4,0xffffff);c.bg.setFillStyle(0x2d7a46).setStrokeStyle(4,0xffffff);
        this.sel=null;kit.state.selected=null;this.matched++;kit.state.matched=this.matched;
        kit.toast(a.tz,a.tv,'good',2200);
        this.unfold();
        if(this.matched<3)this.time.delayedCall(2300,()=>this.refold());
        else this.time.delayedCall(2300,()=>this.stage2());
      }else{
        this.badA[a.k]=true;WR.n++;kit.sfx('bad');kit.log({l3:'match',agent:a.k,pick:c.e,ok:false});
        kit.toast(`不對。${a.tz}`,a.tv,'bad',2400);
      }
    }
    stage2(){
      kit.state.phase='l3-sort';
      [...this.aChips,...this.eChips,this.lab1,this.lab2].forEach(o=>o.destroy());
      kit.toast('全部都是弱作用力。','Tất cả đều là tương tác yếu.','',1500);
      kit.hud('哪些層級壞了？還在的是哪個？','Bậc nào hỏng? Bậc nào còn?');
      const cards=[
        {zh:'一級結構',vi:'Bậc 1',bin:1,whyZh:'胜肽鍵是共價鍵，序列還在。',whyVi:'Liên kết peptide là cộng hóa trị, trình tự còn.'},
        {zh:'二級結構',vi:'Bậc 2',bin:0,whyZh:'弱作用力被打斷。',whyVi:'Tương tác yếu bị phá.'},
        {zh:'三級結構',vi:'Bậc 3',bin:0,whyZh:'弱作用力被打斷。',whyVi:'Tương tác yếu bị phá.'},
        {zh:'四級結構',vi:'Bậc 4',bin:0,whyZh:'弱作用力被打斷。',whyVi:'Tương tác yếu bị phá.'}];
      const bins=[
        {x:190,y:780,w:320,h:220,zh:'壞掉了',vi:'Hỏng',size:34},
        {x:530,y:780,w:320,h:220,zh:'還在',vi:'Còn',size:34}];
      sorter(this,{cards:kit.shuffle(cards),bins,pts:2,cardY:480,cardW:520,onPts:p=>{PTS.l3+=p;},onDone:()=>this.q()});
    }
    async q(){
      kit.state.phase='l3-quiz';
      const Q=async(o)=>{const ok=await kit.quiz(o);if(ok)PTS.l3+=o.points;else WR.n++;return ok;};
      await Q({id:'fry-egg',zh:'煎蛋時，胜肽鍵被打斷了嗎？',vi:'Khi chiên trứng, liên kết peptide có bị phá không?',points:4,
        options:[{zh:'沒有。序列還在',vi:'Không. Trình tự vẫn còn',correct:true},{zh:'有。胜肽鍵斷了',vi:'Có. Liên kết peptide đứt'}],
        explainZh:'一級結構沒壞。序列還在，資訊就還在。所以有些蛋白質變性後可以復性。',explainVi:'Bậc 1 không hỏng. Trình tự còn thì thông tin còn. Nên một số protein có thể hồi tính.'});
      await Q({id:'two-kinds',zh:'膠原蛋白、角蛋白是哪一種？',vi:'Collagen, keratin thuộc loại nào?',points:4,
        options:[{zh:'纖維狀蛋白：長條，做結構',vi:'Protein dạng sợi: dài, làm cấu trúc',correct:true},{zh:'球狀蛋白：圓的，做事情',vi:'Protein dạng cầu: tròn, làm chức năng'}],
        explainZh:'纖維狀＝結構（膠原蛋白、角蛋白）。球狀＝功能（酵素、血紅素、抗體）。',explainVi:'Dạng sợi = cấu trúc (collagen, keratin). Dạng cầu = chức năng (enzyme, hemoglobin, kháng thể).'});
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:WR.n,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'四級結構一定要「很多條鏈」；一條鏈摺完＝三級',vi:'Bậc 4 phải có NHIỀU chuỗi; một chuỗi gấp xong = bậc 3'},
        {zh:'二級靠主鏈氫鍵；三級側鏈才出場，疏水的躲進去',vi:'Bậc 2 nhờ liên kết H mạch chính; bậc 3 mạch bên mới xuất hiện, kỵ nước trốn vào trong'},
        {zh:'變性：加熱、極端 pH、尿素／溶劑，都是弱作用力',vi:'Biến tính: đun nóng, pH cực đoan, urê/dung môi — đều là tương tác yếu'},
        {zh:'變性時一級結構沒壞，序列還在',vi:'Khi biến tính, bậc 1 không hỏng, trình tự còn'}]});
    }
  }

  return [L1,L2,L3];
  }
  kit.start(defineScenes);
})();
