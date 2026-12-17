/* 第 7 週 · 抑制劑對決（Đối đầu chất ức chế）
   內容依據：site/vi-a2/w07.html 投影片
   - 米氏曲線：受質越多酵素越快，但有上限；Vmax 是漸近線（永遠碰不到）；Km = 速率到 ½Vmax 時的受質濃度，在 X 軸；Km 小 = 抓得緊
   - 競爭性：黏活性部位（跟受質搶）、加很多受質可救回來、Vmax 不變、Km 變大
     非競爭性：黏別的地方、救不回來、Vmax 下降、Km 不變；怎麼記：競爭性動 Km，非競爭性動 Vmax
   - 回饋抑制：最終產物太多 → 回頭抑制第一個酵素 → 整條路徑慢下來
   - 磷酸化開關：加一個磷酸 → 開(或關)；拿掉磷酸 → 切回去
   配分：關卡1 34 分、關卡2 33 分、關卡3 33 分，共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:7,gameId:'w07_game',gameName:'遊戲：抑制劑對決',
    titleZh:'第 7 週 · 抑制劑對決',titleVi:'Tuần 7 · Đối đầu chất ức chế',width:720,height:960});
  const W=720,H=960;
  const F='"Noto Sans TC","Microsoft JhengHei","PingFang TC","Be Vietnam Pro",sans-serif';
  const C={atp:0xf5c542,nadh:0xb886f7,nad:0x7dd3fc,glc:0x49c96f,c3:0x34b3c2,pyr:0xe56b3c,bad:0xf25c54,good:0x49c96f,
    panel:0x13323e,hi:0x1a4252,line:0x27586b,p:0xff9f43,bg:0x0d232c};
  const PTS={l1:0,l2:0,l3:0};
  let WRONG=0;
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
  /* 大按鈕：zh 主字 + vi 小字，點一下 cb */
  function btn(s,x,y,w,h,fill,zh,vi,cb){
    const c=s.add.container(x,y);
    const r=s.add.rectangle(0,0,w,h,fill).setStrokeStyle(4,0xffffff,.6).setInteractive({useHandCursor:true});
    c.add(r);c.add(txt(s,0,vi?-18:0,zh,26,'#10222a'));if(vi)c.add(txt(s,0,22,vi,16,'#10222a'));
    r.on('pointerdown',()=>{if(c.disabled||kit.modalOpen())return;cb(c);});
    c.r=r;return c;
  }
  function ring(s,x,y,ok){const c=s.add.circle(x,y,10).setStrokeStyle(5,ok?C.good:C.bad);s.tweens.add({targets:c,scale:3.5,alpha:0,duration:500,onComplete:()=>c.destroy()});}
  function shake(s,o){s.tweens.add({targets:o,x:o.x+10,yoyo:true,repeat:3,duration:50});}
  function floatUp(s,x,y,str,color){const t=txt(s,x,y,str,30,color||'#f5c542');s.tweens.add({targets:t,y:y-70,alpha:0,duration:900,onComplete:()=>t.destroy()});}
  function dashLine(g,x1,y1,x2,y2,color,lw){
    const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L;g.lineStyle(lw,color,1);
    for(let t=0;t<L;t+=18){const e=Math.min(t+10,L);g.beginPath();g.moveTo(x1+ux*t,y1+uy*t);g.lineTo(x1+ux*e,y1+uy*e);g.strokePath();}
  }
  function strokePts(g,pts,color,lw,dashed){
    g.lineStyle(lw,color,1);
    if(!dashed){g.beginPath();g.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)g.lineTo(pts[i].x,pts[i].y);g.strokePath();}
    else{for(let i=0;i<pts.length-1;i+=2){g.beginPath();g.moveTo(pts[i].x,pts[i].y);g.lineTo(pts[i+1].x,pts[i+1].y);g.strokePath();}}
  }
  /* 米氏曲線 v = vf·S/(km+S)；(ox,oy)=原點，w、h=繪圖區寬高（h 對應 vf=1） */
  function mmPts(ox,oy,w,h,smax,km,vf){const a=[];for(let i=0;i<=90;i++){const S=smax*i/90;a.push({x:ox+w*i/90,y:oy-h*vf*S/(km+S)});}return a;}
  function axes(g,ox,oy,w,top,lw){
    g.lineStyle(lw||5,0x9bc0cc,1);g.beginPath();g.moveTo(ox,oy);g.lineTo(ox,top);g.strokePath();g.beginPath();g.moveTo(ox,oy);g.lineTo(ox+w,oy);g.strokePath();
    g.fillStyle(0x9bc0cc,1);const a=(lw||5)*1.6;g.fillTriangle(ox-a,top+a*2,ox+a,top+a*2,ox,top-a*.4);g.fillTriangle(ox+w-a*2,oy-a,ox+w-a*2,oy+a,ox+w+a*.4,oy);
  }

  function defineScenes(){
  /* ====================== 關卡 1：讀米氏曲線 ====================== */
  const PL={ox:110,oy:700,w:540,h:420,smax:300};
  const KM1=60;
  const yV=PL.oy-PL.h,yH=PL.oy-PL.h/2,xKm=km=>PL.ox+PL.w*km/PL.smax;
  const STEPS=[
    {zh:'(a) 點出 Vmax 的高度。',vi:'(a) Chạm vào độ cao Vmax.'},
    {zh:'(b) 點出 ½Vmax 的高度。',vi:'(b) Chạm vào độ cao ½Vmax.'},
    {zh:'(c) 點出 Km 的位置。',vi:'(c) Chạm vào vị trí Km.'}];
  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      this.step=0;this.stepWrong=0;this.deco=[];this.wrongTotal=0;
      this.g=this.add.graphics();
      this.drawBase();
      this.chips=['Vmax','½Vmax','Km'].map((l,i)=>{const x=130+i*230;
        const r=this.add.rectangle(x,70,200,64,C.panel).setStrokeStyle(4,C.line);const t=txt(this,x,70,l,22);return{r,t};});
      this.setChips();
      txt(this,175,190,'V₀ 速率',20,'#9bc0cc');
      txt(this,PL.ox+PL.w-40,PL.oy+58,'[S] 受質濃度',20,'#9bc0cc');
      this.input.on('pointerdown',p=>this.tap(p.x,p.y));
      kit.hud('在曲線圖上點一點。','Chạm vào biểu đồ đường cong.');
      kit.modal({zh:'米氏曲線',vi:'Đường cong Michaelis-Menten',html:`
        <p>受質越多,酵素越快。<span class="vn">Cơ chất càng nhiều, enzyme càng nhanh.</span></p>
        <p>但有上限。<span class="vn">Nhưng có giới hạn trên.</span></p>
        <p>你要在曲線上找 Vmax 和 Km。<span class="vn">Tìm Vmax và Km trên đường cong.</span></p>
        <p><b>注意:Km 在 X 軸!</b><span class="vn">Km nằm trên trục X!</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.beginStep();}}]});
    }
    drawBase(){
      const g=this.g;g.clear();axes(g,PL.ox,PL.oy,PL.w+30,205);
      strokePts(g,mmPts(PL.ox,PL.oy,PL.w,PL.h,PL.smax,KM1,1),0x7dd3fc,7);
    }
    setChips(){this.chips.forEach((c,i)=>{const done=i<this.step,cur=i===this.step;
      c.r.setFillStyle(done?0x2a6b3f:C.panel).setStrokeStyle(4,cur?C.atp:done?C.good:C.line);});}
    beginStep(){
      this.stepWrong=0;kit.state.phase='l1-tap';kit.state.step=this.step;this.setChips();
      kit.hud(STEPS[this.step].zh,STEPS[this.step].vi);
    }
    tap(x,y){
      if(kit.state.phase!=='l1-tap'||kit.modalOpen())return;
      if(x<20||x>705||y<190||y>PL.oy+45)return;
      const TY=38,TX=44,s=this.step;
      const nearV=Math.abs(y-yV)<TY,nearH=Math.abs(y-yH)<TY,nearK=Math.abs(x-xKm(KM1))<TX;
      let ok=false,msg=null;
      if(s===0){ok=nearV;if(!ok)msg=nearH?['那是 ½Vmax,不是 Vmax。','Đó là ½Vmax, không phải Vmax.']:['Vmax 是曲線爬到頂的高度。','Vmax là độ cao đỉnh của đường cong.'];}
      else if(s===1){ok=nearH;if(!ok)msg=nearV?['那是 Vmax。要找它的一半。','Đó là Vmax. Tìm một nửa của nó.']:['½Vmax 在 Vmax 一半的高度。','½Vmax ở độ cao một nửa Vmax.'];}
      else{ok=nearK;if(!ok)msg=(x<PL.ox+25||nearH)?['高度是速率。Km 是濃度,在 X 軸。','Độ cao là tốc độ. Km là nồng độ, trên trục X.']:['從 ½Vmax 往下,找 X 軸。','Từ ½Vmax đi xuống, tìm trục X.'];}
      ring(this,x,y,ok);
      kit.log({l1:s,x:Math.round(x),y:Math.round(y),ok});
      if(ok){
        const pts=[6,4,2,0][Math.min(this.stepWrong,3)];PTS.l1+=pts;kit.addScore(pts);
        this.stepDone(pts>0?'+'+pts:'');
        return;
      }
      this.stepWrong++;WRONG++;
      kit.toast(msg[0],msg[1],'bad',1900);
      if(this.stepWrong>=3){this.stepDone('');}
    }
    stepDone(){
      kit.state.phase='l1-fx';const s=this.step;const g=this.g;
      if(s===0){
        dashLine(g,PL.ox,yV,PL.ox+PL.w+10,yV,C.atp,3);this.deco.push(txt(this,52,yV,'Vmax',17,'#f5c542'));
        kit.toast('Vmax 是最快速率。曲線永遠碰不到它。','Vmax là tốc độ tối đa. Đường cong không bao giờ chạm tới.','good',2300);
      }else if(s===1){
        dashLine(g,PL.ox,yH,PL.ox+PL.w+10,yH,C.nadh,3);this.deco.push(txt(this,55,yH,'½Vmax',17,'#b886f7'));
        kit.toast('速率一半的高度。','Độ cao bằng một nửa tốc độ tối đa.','good',1800);
      }else{
        const x=xKm(KM1);dashLine(g,x,yH,x,PL.oy,C.good,3);
        this.deco.push(this.add.circle(x,yH,10,C.good));this.deco.push(txt(this,x,PL.oy+30,'Km',18,'#49c96f'));
        kit.toast('Km 是濃度,在 X 軸上。','Km là nồng độ, nằm trên trục X.','good',2000);
      }
      this.step++;this.setChips();
      if(this.step<3)this.time.delayedCall(1300,()=>this.beginStep());
      else this.time.delayedCall(2000,()=>this.round2());
    }
    /* 第二回合：兩個酵素，誰抓得緊？ */
    round2(){
      this.g.clear();this.deco.forEach(d=>d.destroy());this.deco=[];
      this.chips.forEach(c=>{c.r.destroy();c.t.destroy();});
      axes(this.g,PL.ox,PL.oy,PL.w+30,205);
      const tightIsA=Math.random()<.5;
      this.kmA=tightIsA?35:140;this.kmB=tightIsA?140:35;this.tight=tightIsA?0:1;
      const colA=0xff9f43,colB=0x7dd3fc,ptsA=mmPts(PL.ox,PL.oy,PL.w,PL.h,PL.smax,this.kmA,1),ptsB=mmPts(PL.ox,PL.oy,PL.w,PL.h,PL.smax,this.kmB,1);
      strokePts(this.g,ptsA,colA,7);strokePts(this.g,ptsB,colB,7);
      const eA=ptsA[ptsA.length-1],eB=ptsB[ptsB.length-1];
      token(this,PL.ox+PL.w+38,eA.y,'A',colA,26);token(this,PL.ox+PL.w+38,eB.y,'B',colB,26);
      kit.state.phase='l1-compare';kit.state.tight=this.tight;
      this.btnA=btn(this,190,875,300,110,colA,'酵素 A','Enzyme A',()=>this.pick(0));
      this.btnB=btn(this,530,875,300,110,colB,'酵素 B','Enzyme B',()=>this.pick(1));
      kit.hud('哪個酵素抓得比較緊?','Enzyme nào bám chặt hơn?');
    }
    pick(i){
      if(kit.state.phase!=='l1-compare')return;kit.state.phase='l1-fx';
      const ok=i===this.tight,g=this.g;
      dashLine(g,PL.ox,yH,PL.ox+PL.w+10,yH,C.nadh,3);
      [[this.kmA,0xff9f43],[this.kmB,0x7dd3fc]].forEach(([km,col],k)=>{const x=xKm(km);dashLine(g,x,yH,x,PL.oy,col,3);
        this.deco.push(txt(this,x,PL.oy+30,'Km',18,k?'#7dd3fc':'#ff9f43'));});
      const tn=this.tight?'B':'A';
      kit.log({l1:'compare',pick:i,ok});
      if(ok){PTS.l1+=6;kit.addScore(6);kit.toast('Km 小 = 抓得緊。','Km nhỏ = bám chặt.','good',2200);}
      else{WRONG++;kit.toast(`酵素 ${tn} 的 Km 小,抓得緊。`,`Enzyme ${tn} có Km nhỏ nên bám chặt.`,'bad',2600);}
      this.time.delayedCall(2700,()=>this.quiz());
    }
    async quiz(){
      kit.state.phase='l1-quiz';
      const ok=await kit.quiz({id:'km-axis',zh:'Km 是什麼?',vi:'Km là gì?',points:10,
        options:[{zh:'½Vmax 時的受質濃度(X 軸)',vi:'Nồng độ cơ chất tại ½Vmax (trục X)',correct:true},
          {zh:'Km 是速率(Y 軸)',vi:'Km là tốc độ (trục Y)'},
          {zh:'最大速率(Y 軸)',vi:'Tốc độ tối đa (trục Y)'},
          {zh:'Vmax 一半的高度(Y 軸)',vi:'Độ cao một nửa Vmax (trục Y)'}],
        explainZh:'Km 是濃度,在 X 軸。不是速率。',explainVi:'Km là nồng độ, trên trục X. Không phải tốc độ.'});
      if(ok)PTS.l1+=10;
      this.scene.start('L2');
    }
  }

  /* ====================== 關卡 2：兩種抑制劑 ====================== */
  const EX=290,EY=270,AX=368,AY=200,OX=222,OY=338;
  const INH=[
    {k:'comp',zh:'競爭性抑制劑',vi:'Ức chế cạnh tranh',site:'active',color:0xf25c54,
      placeOk:['競爭性抑制劑搶活性部位!','Chất ức chế cạnh tranh giành vị trí hoạt động!'],
      placeBad:['競爭性要跟受質搶活性部位。','Cạnh tranh phải giành vị trí hoạt động với cơ chất.'],
      addEnd:['受質夠多,抑制劑被擠掉!','Đủ cơ chất, chất ức chế bị đẩy ra!'],
      right:'km',curveOk:['競爭性動 Km。Vmax 不變。','Cạnh tranh → đổi Km. Vmax không đổi.']},
    {k:'non',zh:'非競爭性抑制劑',vi:'Ức chế không cạnh tranh',site:'other',color:0xb886f7,
      placeOk:['非競爭性黏在別的地方。','Không cạnh tranh bám vào chỗ khác.'],
      placeBad:['非競爭性黏在別的地方。','Không cạnh tranh bám vào chỗ khác.'],
      addEnd:['受質趕不走它。上限還是低。','Cơ chất không đẩy được nó. Trần vẫn thấp.'],
      right:'vmax',curveOk:['非競爭性動 Vmax。Km 不變。','Không cạnh tranh → đổi Vmax. Km không đổi.']}];
  const CARDS={
    km:{zh:'Km 變大',vi:'Km lớn hơn',vf:1,km:1.5},
    vmax:{zh:'Vmax 下降',vi:'Vmax giảm',vf:.5,km:.3},
    both:{zh:'兩個都變',vi:'Cả hai đổi',vf:.5,km:1.5}};
  const CHIPS=[
    {zh:'搶位置',vi:'Giành vị trí',bin:0,okZh:'搶位置 = 競爭性。',okVi:'Giành vị trí = cạnh tranh.'},
    {zh:'降上限',vi:'Hạ trần',bin:1,okZh:'降上限 = 非競爭性。',okVi:'Hạ trần = không cạnh tranh.'},
    {zh:'動 Km',vi:'Đổi Km',bin:0,okZh:'競爭性動 Km。',okVi:'Cạnh tranh → đổi Km.'},
    {zh:'動 Vmax',vi:'Đổi Vmax',bin:1,okZh:'非競爭性動 Vmax。',okVi:'Không cạnh tranh → đổi Vmax.'}];
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      this.round=0;this.R=[];
      kit.hud('看抑制劑怎麼擋住酵素。','Xem chất ức chế chặn enzyme thế nào.');
      kit.modal({zh:'關卡 2:兩種抑制劑',vi:'Màn 2: Hai loại chất ức chế',html:`
        <p>很多藥物就是抑制劑。<span class="vn">Nhiều thuốc là chất ức chế.</span></p>
        <ul><li>競爭性:搶活性部位<span class="vn">Cạnh tranh: giành vị trí hoạt động</span></li>
        <li>非競爭性:黏別的地方<span class="vn">Không cạnh tranh: bám chỗ khác</span></li></ul>
        <p>你要演一遍:黏哪裡、加受質、看曲線。<span class="vn">Diễn lại: bám đâu, thêm cơ chất, xem đường cong.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.startRound();}}]});
    }
    clearRound(){this.R.forEach(o=>{if(o&&o.scene){this.tweens.killTweensOf(o);o.destroy();}});this.R=[];}
    startRound(){
      this.clearRound();const d=INH[this.round];this.pw=0;this.cw=0;this.n=0;this.level=0;
      kit.state.round=this.round;kit.state.phase='l2-place';kit.state.inh=d.k;
      this.R.push(box(this,W/2,55,680,80,C.hi));
      this.R.push(txt(this,W/2,45,d.zh,28,'#f2f8fa'),txt(this,W/2,76,d.vi,16,'#9bc0cc'));
      // 酵素
      this.add_circle(EX,EY,105,0x34b3c2,4,0xffffff,.5);
      this.sa=this.add_circle(AX,AY,46,C.bg,5,C.atp,1);
      this.ob=this.add_circle(OX,OY,34,0x1d6a78,4,0xffffff,.6);
      this.R.push(txt(this,EX+18,EY-8,'酵素',30,'#10222a'),txt(this,AX+128,AY,'活性部位',20,'#f5c542'),txt(this,110,OY+62,'別的地方',20,'#cfe6ee'));
      // 速率表
      this.R.push(this.add.rectangle(650,280,44,300,C.bg).setStrokeStyle(3,C.line));
      this.meter=this.add.rectangle(650,430,36,2,C.atp).setOrigin(.5,1);this.R.push(this.meter);
      this.R.push(txt(this,650,116,'Vmax',17,'#f5c542'),txt(this,650,455,'速率',18,'#9bc0cc'));
      this.R.push(this.add.rectangle(650,130,60,3,C.atp));
      // 抑制劑
      this.inh=token(this,110,200,'I',d.color,38,'抑制劑');this.R.push(this.inh);
      // 可點的位置
      [[AX,AY,58,'active'],[OX,OY,52,'other']].forEach(([x,y,r,w])=>{
        const pulse=this.add.circle(x,y,r+4).setStrokeStyle(4,0xffffff,.85);this.R.push(pulse);
        this.tweens.add({targets:pulse,scale:1.18,alpha:.3,yoyo:true,repeat:-1,duration:600});
        const z=this.add.circle(x,y,r,0xffffff,.01).setInteractive({useHandCursor:true});this.R.push(z);
        z.on('pointerdown',()=>this.place(w));
      });
      kit.hud('抑制劑要黏在哪裡?點那個地方。','Chất ức chế bám ở đâu? Chạm vào chỗ đó.');
    }
    add_circle(x,y,r,fill,lw,sc,sa){const c=this.add.circle(x,y,r,fill).setStrokeStyle(lw,sc,sa);this.R.push(c);return c;}
    place(which){
      if(kit.state.phase!=='l2-place'||kit.modalOpen())return;
      const d=INH[this.round],ok=which===d.site;
      kit.log({l2:'place',inh:d.k,which,ok});
      if(!ok){this.pw++;WRONG++;kit.toast(d.placeBad[0],d.placeBad[1],'bad',2200);shake(this,this.inh);return;}
      kit.state.phase='l2-placing';const pts=this.pw?2:4;PTS.l2+=pts;kit.addScore(pts);
      const tx=which==='active'?AX:OX,ty=which==='active'?AY:OY;
      this.tweens.add({targets:this.inh,x:tx,y:ty,duration:500,ease:'Cubic.easeOut'});
      kit.toast(d.placeOk[0],d.placeOk[1],'good',1800);kit.sfx('pop');
      if(d.k==='non'){ // 上限被壓低
        const ly=430-150;this.R.push(this.add.rectangle(650,ly,60,4,C.bad),txt(this,566,ly,'新上限',18,'#f25c54'));
      }
      this.time.delayedCall(1300,()=>this.startAdd());
    }
    startAdd(){
      const d=INH[this.round];kit.state.phase='l2-add';this.level=d.k==='comp'?15:10;this.setMeter();
      this.R.push(txt(this,110,515,'受質',18,'#49c96f'));
      this.addBtn=btn(this,360,660,360,110,C.glc,'加受質','Thêm cơ chất',()=>this.addSub());this.R.push(this.addBtn);
      kit.hud('點「加受質」,看速率怎麼變。','Chạm "Thêm cơ chất", xem tốc độ thay đổi.');
    }
    setMeter(){this.tweens.add({targets:this.meter,height:Math.max(2,this.level*3),duration:400});kit.state.meter={n:this.n,level:Math.round(this.level)};}
    addSub(){
      if(kit.state.phase!=='l2-add'||this.n>=8)return;
      const d=INH[this.round];
      for(let k=0;k<2;k++){
        const slot=this.n+k,t=token(this,360,660,'S',C.glc,20);this.R.push(t);
        this.tweens.add({targets:t,x:170+slot*62,y:515,duration:450,delay:k*120,ease:'Cubic.easeOut'});
      }
      this.n+=2;kit.sfx('coin');
      this.level=d.k==='comp'?Math.min(100,15+this.n*11):Math.min(50,10+this.n*7);
      this.setMeter();
      if(d.k==='comp')this.inh.setAlpha(Math.max(.25,1-this.n*.09));
      else if(!this.subTok){this.subTok=token(this,AX,AY,'S',C.glc,30);this.R.push(this.subTok);}
      if(this.n>=8){
        kit.state.phase='l2-added';this.addBtn.disabled=true;
        if(d.k==='comp'){
          this.tweens.add({targets:this.inh,x:520,y:90,alpha:0,duration:700});
          this.subTok=token(this,AX,AY,'S',C.glc,30);this.R.push(this.subTok);
        }
        kit.toast(d.addEnd[0],d.addEnd[1],d.k==='comp'?'good':'bad',2500);
        this.time.delayedCall(2700,()=>this.startCurve());
      }
    }
    startCurve(){
      const d=INH[this.round];kit.state.phase='l2-curve';this.cw=0;
      // 清掉按鈕與受質
      this.addBtn.destroy();
      this.cards=[];
      this.cardBg={};const order=kit.shuffle(['km','vmax','both']);
      order.forEach((key,i)=>this.makeCard(120+i*240,780,key));
      kit.hud('選出對的曲線。灰線是原本的。','Chọn đường đúng. Đường xám là bình thường.');
    }
    makeCard(x,y,key){
      const def=CARDS[key],c=this.add.container(x,y);this.R.push(c);
      const bg=this.add.rectangle(0,0,205,300,C.panel).setStrokeStyle(4,C.line).setInteractive({useHandCursor:true});
      const g=this.add.graphics();c.add([bg,g]);
      const ox=-75,oy=45,w=150,h=140,top=-110;
      axes(g,ox,oy,w+14,top,3);
      strokePts(g,mmPts(ox,oy,w,h,6,.3,1),0x9bc0cc,4,true);
      dashLine(g,ox,oy-h,ox+w,oy-h,0x9bc0cc,2);
      strokePts(g,mmPts(ox,oy,w,h,6,def.km,def.vf),C.bad,6);
      if(def.vf<1)dashLine(g,ox,oy-h*def.vf,ox+w,oy-h*def.vf,C.bad,2);
      c.add(txt(this,0,100,def.zh,22,'#f2f8fa'));c.add(txt(this,0,138,def.vi,16,'#9bc0cc'));
      this.cardBg=this.cardBg||{};this.cardBg[key]=bg;
      bg.on('pointerdown',()=>this.pickCard(key,bg));
    }
    pickCard(key,bg){
      if(kit.state.phase!=='l2-curve'||kit.modalOpen()||bg.dead)return;
      const d=INH[this.round],ok=key===d.right;kit.log({l2:'curve',inh:d.k,pick:key,ok});
      if(ok){
        kit.state.phase='l2-curve-ok';const pts=[6,3,0][Math.min(this.cw,2)];PTS.l2+=pts;kit.addScore(pts);
        bg.setStrokeStyle(6,C.good);kit.toast(d.curveOk[0],d.curveOk[1],'good',2400);
        this.time.delayedCall(2600,()=>this.nextRound());return;
      }
      this.cw++;WRONG++;bg.dead=true;bg.setStrokeStyle(6,C.bad).setAlpha(.5);
      kit.toast('競爭性動 Km。非競爭性動 Vmax。','Cạnh tranh → Km. Không cạnh tranh → Vmax.','bad',2600);
      if(this.cw>=2){ // 第二次錯：直接示範正確答案
        kit.state.phase='l2-curve-ok';
        this.cardBg[d.right].setStrokeStyle(6,C.good).setAlpha(1);
        this.time.delayedCall(2800,()=>this.nextRound());
      }
    }
    nextRound(){
      this.round++;
      if(this.round<2){this.subTok=null;this.startRound();}
      else this.startSort();
    }
    /* ---- 怎麼記:分類 ---- */
    startSort(){
      this.clearRound();this.subTok=null;kit.state.phase='l2-sort-intro';
      kit.hud('怎麼記,不會反。','Cách nhớ không bị ngược.');
      kit.modal({zh:'怎麼記,不會反',vi:'Cách nhớ không bị ngược',html:`
        <p><b>競爭性動 Km。</b><span class="vn">Cạnh tranh → đổi Km.</span></p>
        <p><b>非競爭性動 Vmax。</b><span class="vn">Không cạnh tranh → đổi Vmax.</span></p>
        <ul><li>競爭性:搶「位置」<span class="vn">Cạnh tranh: giành vị trí</span></li>
        <li>非競爭性:降「上限」<span class="vn">Không cạnh tranh: hạ trần</span></li></ul>
        <p>把卡片分到對的桶子。<span class="vn">Phân thẻ vào đúng thùng.</span></p>`,
        buttons:[{zh:'開始分類',vi:'Bắt đầu phân loại',primary:true,onClick:()=>{kit.sfx('tap');this.buildSort();}}]});
    }
    buildSort(){
      this.chipOrder=kit.shuffle(CHIPS);this.ci=0;this.sortWrong=0;
      this.bins=[{x:180,zh:'競爭性',vi:'Cạnh tranh',col:0x7a2f2c},{x:540,zh:'非競爭性',vi:'Không cạnh tranh',col:0x4a3a6f}].map((b,i)=>{
        const r=this.add.rectangle(b.x,770,320,230,b.col).setStrokeStyle(4,C.line).setInteractive({useHandCursor:true});
        txt(this,b.x,745,b.zh,34);txt(this,b.x,800,b.vi,18,'#cfe6ee');
        r.on('pointerdown',()=>this.sortTo(i));return {r,x:b.x};});
      this.cnt=txt(this,W/2,130,'',22,'#9bc0cc');
      this.nextChip();
    }
    nextChip(){
      if(this.ci>=4){this.sortQuiz();return;}
      const c=this.chipOrder[this.ci];kit.state.phase='l2-sort';kit.state.chip=c.zh;
      this.cnt.setText(`${this.ci+1} / 4`);
      this.chip=this.add.container(W/2,420);
      this.chip.add([this.add.rectangle(0,0,320,170,C.hi).setStrokeStyle(5,C.atp),txt(this,0,-24,c.zh,46),txt(this,0,40,c.vi,22,'#9bc0cc')]);
      this.chip.setScale(.3);this.tweens.add({targets:this.chip,scale:1,duration:300,ease:'Back.easeOut'});
      kit.hud('這張卡片屬於哪一種?點桶子。','Thẻ này thuộc loại nào? Chạm thùng.');
    }
    sortTo(i){
      if(kit.state.phase!=='l2-sort'||kit.modalOpen())return;
      const c=this.chipOrder[this.ci],ok=i===c.bin;kit.state.phase='l2-sort-fx';
      kit.log({l2:'sort',chip:c.zh,pick:i,ok});
      const bin=this.bins[c.bin];
      this.tweens.add({targets:this.chip,x:bin.x,y:760,scale:.5,duration:400,ease:'Cubic.easeIn'});
      if(ok){PTS.l2+=2;kit.addScore(2);kit.toast(c.okZh,c.okVi,'good',1500);}
      else{WRONG++;kit.toast('競爭性動 Km。非競爭性動 Vmax。','Cạnh tranh → Km. Không cạnh tranh → Vmax.','bad',2200);}
      this.time.delayedCall(ok?1000:2000,()=>{this.chip.destroy();this.ci++;this.nextChip();});
    }
    async sortQuiz(){
      kit.state.phase='l2-quiz';
      const ok=await kit.quiz({id:'comp-vmax',zh:'競爭性抑制,Vmax 會怎樣?',vi:'Ức chế cạnh tranh: Vmax thế nào?',points:5,
        options:[{zh:'不變',vi:'Không đổi',correct:true},{zh:'下降',vi:'Giảm'},{zh:'變大',vi:'Tăng'}],
        explainZh:'競爭性只動 Km。加夠受質,Vmax 還是不變。',explainVi:'Cạnh tranh chỉ đổi Km. Đủ cơ chất thì Vmax vẫn không đổi.'});
      if(ok)PTS.l2+=5;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：回饋抑制 + 磷酸開關 ====================== */
  const PY=420;
  const PATHS=[
    {dir:1,xs:[70,205,345,485,640],n:3},
    {dir:-1,xs:[650,540,425,310,195,70],n:4}];
  const STAGE_COL=[0x49c96f,0x34b3c2,0xb886f7,0xf5c542,0xe56b3c];
  const TASKS=[
    {m:0,btn:'add',zh:'目標:A 要開。',vi:'Mục tiêu: bật A.',end:'on'},
    {m:0,btn:'remove',zh:'目標:A 切回去。',vi:'Mục tiêu: A đổi lại.',end:'off'},
    {m:1,btn:'add',zh:'目標:B 要關。',vi:'Mục tiêu: tắt B.',end:'off'},
    {m:1,btn:'remove',zh:'目標:B 切回去。',vi:'Mục tiêu: B đổi lại.',end:'on'}];
  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      this.R=[];this.round=0;this.flow=false;this.toks=[];
      kit.hud('工廠做太多,就該停工。','Nhà máy làm quá nhiều thì phải dừng.');
      kit.modal({zh:'關卡 3:自己喊停',vi:'Màn 3: Tự hô dừng',html:`
        <p><b>回饋抑制</b><span class="vn">Ức chế ngược</span></p>
        <p>產物太多 → 回頭抑制第一個酵素。<span class="vn">Sản phẩm dư → ức chế ngược enzyme đầu tiên.</span></p>
        <p><b>磷酸化開關</b><span class="vn">Công tắc phosphoryl hóa</span></p>
        <p>加一個磷酸,開關切換。<span class="vn">Thêm 1 phosphate, công tắc đổi trạng thái.</span></p>
        <p>拿掉磷酸,切回去。<span class="vn">Bỏ phosphate, đổi lại.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.startPath(0);}}]});
    }
    clearR(){this.flow=false;if(this.spawn){this.spawn.remove();this.spawn=null;}
      this.toks.forEach(t=>t.o.destroy());this.toks=[];
      this.R.forEach(o=>{if(o&&o.scene){this.tweens.killTweensOf(o);o.destroy();}});this.R=[];}
    /* ---- A：回饋抑制 ---- */
    startPath(r){
      this.clearR();this.round=r;const cfg=PATHS[r];this.dir=cfg.dir;this.xs=cfg.xs;this.pw=0;this.product=0;this.inhibited=false;
      kit.state.round=r;kit.state.phase='l3-run';kit.state.product=0;kit.state.inhibited=false;
      const letters=kit.shuffle(['X','Y','Z','W']).slice(0,cfg.n);this.letters=letters;
      this.R.push(this.add.rectangle(W/2,PY,700,10,C.line));
      const g=this.add.graphics();this.R.push(g);g.fillStyle(0x9bc0cc,1);
      for(let i=0;i<this.xs.length-1;i++){const mx=(this.xs[i]+this.xs[i+1])/2,d=this.dir;
        g.fillTriangle(mx-d*12,PY-18,mx-d*12,PY+18,mx+d*14,PY);}
      this.R.push(token(this,this.xs[0],PY,'原料',C.glc,44),token(this,this.xs[this.xs.length-1],PY,'產物',C.pyr,44));
      this.enz=[];
      for(let i=0;i<cfg.n;i++){
        const x=this.xs[i+1],c=this.add.container(x,PY);
        const r0=this.add.rectangle(0,0,98,116,0x34b3c2).setStrokeStyle(4,0xffffff,.6).setInteractive({useHandCursor:true});
        c.add([r0,txt(this,0,-14,letters[i],38,'#10222a'),txt(this,0,38,'酵素',16,'#10222a')]);
        r0.on('pointerdown',()=>this.pickEnz(i));c.r=r0;this.enz.push(c);this.R.push(c);
      }
      // 產物表
      this.R.push(txt(this,70,640,'產物',20,'#e56b3c'),this.add.rectangle(400,640,520,34,C.bg).setStrokeStyle(3,C.line));
      this.bar=this.add.rectangle(140,640,2,28,C.pyr).setOrigin(0,.5);this.R.push(this.bar);
      this.R.push(txt(this,W/2,130,`第 ${r+1} 條路徑 · ${r+1}/2`,20,'#9bc0cc'));
      kit.hud('看產物慢慢變多⋯','Xem sản phẩm tăng dần...');
      this.flow=true;
      this.spawn=this.time.addEvent({delay:450,loop:true,callback:()=>this.spawnTok()});
    }
    spawnTok(){
      if(this.inhibited||!this.flow)return;
      const o=this.add.circle(this.xs[0],PY,12,STAGE_COL[0]).setStrokeStyle(2,0xffffff,.7);o.setDepth(5);
      this.toks.push({o,stage:0});
    }
    update(t,dt){
      if(!this.flow||!this.toks.length)return;
      const s=dt/1000,d=this.dir,e1=this.xs[1],xP=this.xs[this.xs.length-1];
      for(let i=this.toks.length-1;i>=0;i--){
        const k=this.toks[i],o=k.o;let nx=o.x+d*260*s;
        // 抑制後：還沒過第一個酵素的，卡在第一個酵素前
        if(this.inhibited&&(o.x-e1)*d<0){const lim=e1-d*62;if((nx-lim)*d>0)nx=lim;}
        o.x=nx;
        let passed=0;for(let j=1;j<this.xs.length-1;j++)if((o.x-this.xs[j])*d>0)passed++;
        if(passed!==k.stage){k.stage=passed;o.setFillStyle(STAGE_COL[Math.min(passed,4)]);}
        if((o.x-(xP-d*36))*d>=0){o.destroy();this.toks.splice(i,1);this.addProduct();}
      }
    }
    addProduct(){
      this.product=Math.min(10,this.product+1);kit.state.product=this.product;
      this.bar.width=Math.max(2,this.product*52-0);
      if(this.product>=6&&kit.state.phase==='l3-run'){this.shout();}
    }
    shout(){
      kit.state.phase='l3-shout';
      const xP=Phaser.Math.Clamp(this.xs[this.xs.length-1],100,620);
      this.bubble=this.add.container(xP,PY-110);this.R.push(this.bubble);
      this.bubble.add([this.add.rectangle(0,0,170,70,C.bad).setStrokeStyle(4,0xffffff,.7),txt(this,0,0,'太多了!停!',24,'#ffffff')]);
      this.tweens.add({targets:this.bubble,scale:1.12,yoyo:true,repeat:-1,duration:300});
      kit.sfx('bad');
      kit.hud('產物太多了!誰該停下來?點它。','Sản phẩm quá nhiều! Ai phải dừng? Chạm vào nó.');
    }
    pickEnz(i){
      if(kit.modalOpen())return;
      if(kit.state.phase==='l3-run'){kit.toast('先看產物變多。','Xem sản phẩm tăng trước đã.','',1200);return;}
      if(kit.state.phase!=='l3-shout')return;
      const ok=i===0;kit.log({l3:'enz',round:this.round,pick:i,ok});
      if(!ok){
        this.pw++;WRONG++;shake(this,this.enz[i]);
        kit.toast('回饋抑制擋的是第一個酵素。','Ức chế ngược chặn enzyme đầu tiên.','bad',2200);
        if(this.pw>=2)this.tweens.add({targets:this.enz[0],scale:1.12,yoyo:true,repeat:-1,duration:350});
        return;
      }
      kit.state.phase='l3-inhibit';this.inhibited=true;kit.state.inhibited=true;
      this.tweens.killTweensOf(this.enz[0]);this.enz[0].setScale(1);
      const pts=[7,4,2,1][Math.min(this.pw,3)];PTS.l3+=pts;kit.addScore(pts);
      if(this.bubble){this.tweens.killTweensOf(this.bubble);this.bubble.destroy();}
      // 回頭箭頭：產物 → 第一個酵素
      const xP=this.xs[this.xs.length-1],xE=this.xs[1],cy=PY-250,y0=PY-70,mid=(xP+xE)/2;
      const pts2=[];for(let k=0;k<=40;k++){const t=k/40,u=1-t;pts2.push({x:u*u*xP+2*u*t*mid+t*t*xE,y:u*u*y0+2*u*t*cy+t*t*y0});}
      const g=this.add.graphics();this.R.push(g);strokePts(g,pts2,C.bad,6,true);
      g.fillStyle(C.bad,1);g.fillTriangle(xE-14,y0-8,xE+14,y0-8,xE,y0+20);
      this.R.push(txt(this,mid,PY-188,'回頭抑制',22,'#f25c54'));
      this.enz[0].r.setFillStyle(C.bad);
      this.R.push(this.add.rectangle(xE,PY,86,10,0xffffff).setAngle(45),this.add.rectangle(xE,PY,86,10,0xffffff).setAngle(-45));
      kit.sfx('good');
      kit.toast('產物抑制第一個酵素。整條路徑慢下來。','Sản phẩm ức chế enzyme đầu tiên. Cả đường chậm lại.','good',3000);
      kit.hud('第一個酵素被擋住了。','Enzyme đầu tiên bị chặn.');
      this.time.delayedCall(3300,()=>{
        if(this.round===0)this.startPath(1);else this.quizA();
      });
    }
    async quizA(){
      this.clearR();kit.state.phase='l3-quizA';
      const ok=await kit.quiz({id:'feedback-who',zh:'回饋抑制:誰抑制誰?',vi:'Ức chế ngược: ai ức chế ai?',points:4,
        options:[{zh:'最終產物 → 第一個酵素',vi:'Sản phẩm cuối → enzyme đầu tiên',correct:true},
          {zh:'最終產物 → 最後一個酵素',vi:'Sản phẩm cuối → enzyme cuối cùng'},
          {zh:'第一個酵素 → 最終產物',vi:'Enzyme đầu tiên → sản phẩm cuối'}],
        explainZh:'最終產物太多,回頭抑制第一個酵素。這是細胞省成本的方式。',explainVi:'Sản phẩm cuối dư thì ức chế ngược enzyme đầu tiên. Cách tế bào tiết kiệm chi phí.'});
      if(ok)PTS.l3+=4;
      this.startSwitch();
    }
    /* ---- B：磷酸開關 ---- */
    startSwitch(){
      this.clearR();this.ti=0;this.tw=0;kit.state.phase='l3-switch';
      this.mach=[{x:190,name:'酵素 A',on:false,p:false},{x:530,name:'酵素 B',on:true,p:false}];
      this.mach.forEach(m=>{
        m.panel=this.add.rectangle(m.x,300,300,300,C.panel).setStrokeStyle(5,C.line);this.R.push(m.panel);
        this.R.push(txt(this,m.x,185,m.name,28));
        m.lamp=this.add.circle(m.x,295,62).setStrokeStyle(5,0xffffff,.6);this.R.push(m.lamp);
        m.state=txt(this,m.x,295,'',34,'#10222a');m.sub=txt(this,m.x,395,'',20,'#9bc0cc');this.R.push(m.state,m.sub);
        m.badge=token(this,m.x+105,200,'P',C.p,30);m.badge.setVisible(false);this.R.push(m.badge);
        this.drawM(m);
      });
      this.goal=box(this,W/2,520,560,76,C.hi,C.atp);this.R.push(this.goal);
      this.goalTxt=txt(this,W/2,520,'',30,'#f5c542');this.R.push(this.goalTxt);
      this.bAdd=btn(this,195,700,320,140,C.p,'加磷酸','+P Thêm phosphate',()=>this.press('add'));
      this.bRem=btn(this,525,700,320,140,C.nad,'拿掉磷酸','−P Bỏ phosphate',()=>this.press('remove'));
      this.R.push(this.bAdd,this.bRem);
      this.showTask();
    }
    drawM(m){
      m.lamp.setFillStyle(m.on?C.good:0x39505a);m.state.setText(m.on?'開':'關');
      m.sub.setText(m.on?'ON · Bật':'OFF · Tắt');m.badge.setVisible(m.p);
    }
    showTask(){
      const t=TASKS[this.ti];kit.state.phase='l3-switch-task';kit.state.task=this.ti;this.tw=0;
      this.goalTxt.setText(t.zh.replace('。',''));
      this.mach.forEach((m,i)=>m.panel.setStrokeStyle(5,i===t.m?C.atp:C.line));
      kit.hud(t.zh+'選對按鈕。',t.vi+' Chọn đúng nút.');
    }
    press(kind){
      if(kit.state.phase!=='l3-switch-task')return;
      const t=TASKS[this.ti],m=this.mach[t.m],ok=kind===t.btn;kit.log({l3:'switch',task:this.ti,kind,ok});
      if(!ok){
        this.tw++;WRONG++;
        if(kind==='remove'&&!m.p)kit.toast(`${m.name.slice(-1)} 沒有磷酸,不能拿。要先加。`,`${m.name.slice(-1)} chưa có phosphate. Phải thêm trước.`,'bad',2600);
        else kit.toast('拿掉磷酸,才會切回去。','Bỏ phosphate thì mới đổi lại.','bad',2400);
        return;
      }
      kit.state.phase='l3-switch-fx';const pts=this.tw?1:3;PTS.l3+=pts;kit.addScore(pts);
      if(kind==='add'){m.p=true;m.on=!m.on;}else{m.p=false;m.on=!m.on;}
      this.drawM(m);kit.sfx('pop');
      if(kind==='add')kit.toast('加磷酸,開關切換。','Thêm phosphate, công tắc đổi trạng thái.','good',1800);
      else kit.toast('拿掉磷酸,切回去。','Bỏ phosphate, đổi lại.','good',1800);
      this.ti++;
      this.time.delayedCall(1900,()=>{if(this.ti<TASKS.length)this.showTask();else this.quizB();});
    }
    async quizB(){
      kit.state.phase='l3-quizB';
      const ok=await kit.quiz({id:'phos-remove',zh:'拿掉磷酸,開關會怎樣?',vi:'Bỏ phosphate, công tắc thế nào?',points:3,
        options:[{zh:'切回去',vi:'Đổi lại',correct:true},{zh:'一直開著',vi:'Luôn bật'},{zh:'一直關著',vi:'Luôn tắt'}],
        explainZh:'加磷酸切換,拿掉就切回去。第 17 週的胰島素、升糖素也用這招。',explainVi:'Thêm phosphate đổi trạng thái, bỏ ra thì đổi lại. Tuần 17: insulin, glucagon cũng dùng cách này.'});
      if(ok)PTS.l3+=3;
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:WRONG,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'Km 在 X 軸:速率到 ½Vmax 時的受質濃度',vi:'Km trên trục X: nồng độ cơ chất tại ½Vmax'},
        {zh:'競爭性動 Km。非競爭性動 Vmax。',vi:'Cạnh tranh → Km. Không cạnh tranh → Vmax.'},
        {zh:'回饋抑制:最終產物抑制第一個酵素',vi:'Ức chế ngược: sản phẩm cuối ức chế enzyme đầu tiên'},
        {zh:'加磷酸,開關切換;拿掉,切回去',vi:'Thêm phosphate: đổi trạng thái; bỏ ra: đổi lại'}]});
    }
  }

  return [L1,L2,L3];
  }
  kit.start(defineScenes);
})();
