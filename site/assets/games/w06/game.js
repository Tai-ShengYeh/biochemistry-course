/* 第 6 週 · 爬山捷徑（Đường tắt qua núi）
   內容依據：site/vi-a2/w06.html 投影片
   - 「酵素」與「酶」同一個東西：單獨講用「酵素」；接在名字後面用「酶」（己糖激酶、丙酮酸激酶）
   - 山有多高 = 活化能（越高越慢）；山頂 = 過渡態（最不穩定的一刻）；酵素挖隧道 → 山變矮 → 反應變快
   - 山的兩邊高度沒有變 → 酵素不改變 ΔG；改變「多快」，不改變「會不會發生」
   - 活性部位：酵素上一個小凹槽，只用到幾個胺基酸；專一性：形狀、電荷、氫鍵都要對得上
   - 鎖與鑰匙（酵素是硬的，舊想法）vs 誘導契合（酵素變形，包住受質）
   - 輔因子（總稱）：金屬離子（Zn²⁺ Mg²⁺ Fe²⁺，無機）、輔酶（NADH、CoA，有機會跑）、輔基（血基質，有機黏很緊）
   - 沒有維生素 → 沒有輔酶 → 酵素不能工作 → 生病；身體做不出維生素，只能吃
   - 酶原：胃蛋白酶原 → 送到胃裡 → 胃酸切一刀 → 胃蛋白酶啟動；有些酵素太危險，先不啟動
   配分：關卡1 34、關卡2 32、關卡3 34，共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:6,gameId:'w06_game',gameName:'遊戲：爬山捷徑',
    titleZh:'第 6 週 · 爬山捷徑',titleVi:'Tuần 6 · Đường tắt qua núi',width:720,height:960});
  const W=720,H=960;
  const F='"Noto Sans TC","Microsoft JhengHei","PingFang TC","Be Vietnam Pro",sans-serif';
  const C={good:0x49c96f,bad:0xf25c54,atp:0xf5c542,org:0xff9f43,sub:0x34b3c2,enz:0x5aa9ff,
    panel:0x13323e,hi:0x1a4252,line:0x27586b,dark:0x23404b};
  const PTS={l1:0,l2:0,l3:0};
  let WRONG=0;
  const qs=new URLSearchParams(location.search);

  function txt(s,x,y,str,size,color,extra){
    return s.add.text(x,y,str,Object.assign({fontFamily:F,fontSize:Math.round(Math.max(22,size*1.15))+'px',color:color||'#f2f8fa',fontStyle:'bold',align:'center'},extra||{})).setOrigin(.5);
  }
  function box(s,x,y,w,h,fill,stroke){return s.add.rectangle(x,y,w,h,fill==null?C.panel:fill).setStrokeStyle(2,stroke==null?C.line:stroke);}
  function btn(s,x,y,w,h,fill,label,sub,cb){
    const r=s.add.rectangle(x,y,w,h,fill).setStrokeStyle(4,0xffffff,.55).setInteractive({useHandCursor:true});
    const t=txt(s,x,y-(sub?16:0),label,Math.round(h*.26),'#10222a');
    const t2=sub?txt(s,x,y+h*.24,sub,16,'#10222a'):null;
    r.on('pointerdown',()=>{if(kit.modalOpen())return;cb();});
    return {r,t,t2};
  }
  function dot(s,x,y,r,fill,label){
    const c=s.add.container(x,y);
    const g=s.add.circle(0,0,r,fill).setStrokeStyle(3,0xffffff,.6);
    c.add(g);if(label)c.add(txt(s,0,0,label,Math.round(r*.7),'#10222a'));
    c.g=g;return c;
  }
  function arrowV(g,x,y0,y1,col){ // 雙向箭頭（垂直）
    g.lineStyle(5,col,1);g.beginPath();g.moveTo(x,y0);g.lineTo(x,y1);g.strokePath();
    g.fillStyle(col,1);
    g.fillTriangle(x,y0,x-11,y0+20,x+11,y0+20);g.fillTriangle(x,y1,x-11,y1-20,x+11,y1-20);
  }
  /* 依序點擊（順序題）：items 依「正確順序」給；畫面上洗牌；回傳 Promise<第一次就對的得分> */
  function orderChips(s,items,y0,gap,w,fill,ptsEach,onStep){
    return new Promise(resolve=>{
      const order=kit.shuffle(items.map((_,i)=>i));let next=0,pts=0,bad=false;
      order.forEach((idx,k)=>{
        const it=items[idx],y=y0+k*gap,h=gap-14;
        const r=s.add.rectangle(W/2,y,w,h,fill).setStrokeStyle(3,0xffffff,.5).setInteractive({useHandCursor:true});
        txt(s,W/2+16,y-(it.vi?10:0),it.zh,26,'#10222a');
        if(it.vi)txt(s,W/2+16,y+h*.27,it.vi,16,'#10222a');
        r.on('pointerdown',()=>{
          if(kit.modalOpen()||r.done)return;
          if(idx===next){
            r.done=true;r.setFillStyle(C.good);kit.sfx('coin');
            const b=txt(s,W/2-w/2+34,y,String(next+1),28,'#10222a');b.setScale(.2);s.tweens.add({targets:b,scale:1,duration:200});
            if(!bad&&ptsEach){pts+=ptsEach;kit.addScore(ptsEach);}
            bad=false;kit.log({order:it.zh,ok:true});
            onStep&&onStep(next);next++;
            if(next>=items.length)s.time.delayedCall(700,()=>resolve(pts));
          }else{
            bad=true;WRONG++;kit.log({order:it.zh,ok:false});
            s.tweens.add({targets:r,x:W/2+8,yoyo:true,repeat:2,duration:50,onComplete:()=>r.x=W/2});
            const n=items[next];
            kit.toast(`不對。這一步先：${n.zh}`,`Chưa đúng. Bước này trước: ${n.vi||''}`,'bad',1700);
          }
        });
      });
    });
  }

  /* 能量圖 */
  const YR=470,YP=640,X0=90,X1=630;
  const sig=t=>1/(1+Math.exp(-t));
  const curveY=(x,amp)=>YR+(YP-YR)*sig((x-360)/60)-amp*Math.exp(-Math.pow((x-330)/85,2));
  const AMP1=335,AMP2=150;
  function peakOf(amp){let bx=330,by=1e9;for(let x=250;x<=420;x+=2){const y=curveY(x,amp);if(y<by){by=y;bx=x;}}return {x:bx,y:by};}
  function drawCurve(g,amp,col,alpha){
    g.clear();g.lineStyle(8,col,alpha==null?1:alpha);g.beginPath();
    for(let x=X0;x<=X1;x+=4){const y=curveY(x,amp);x===X0?g.moveTo(x,y):g.lineTo(x,y);}
    g.strokePath();
  }

  function defineScenes(){
  /* ====================== 關卡 1：活化能之山 ====================== */
  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      this.enzyme=false;this.p=0;this.taps=0;this.busy=false;
      box(this,W/2,410,690,640);
      txt(this,W/2,125,'反應 要翻過一座山',22,'#9bc0cc');
      this.gO=this.add.graphics();this.gE=this.add.graphics();this.gX=this.add.graphics();
      drawCurve(this.gO,AMP1,C.org,1);
      // 反應物 / 產物 水平線
      this.gX.lineStyle(2,0x9bc0cc,.6);this.gX.beginPath();this.gX.moveTo(X0,YR);this.gX.lineTo(300,YR);this.gX.moveTo(X0,YP);this.gX.lineTo(X1,YP);this.gX.strokePath();
      txt(this,150,YR-30,'起點',18,'#9bc0cc');txt(this,590,YP+34,'終點',18,'#9bc0cc');
      this.legO=this.add.rectangle(450,165,34,8,C.org);this.legOt=txt(this,565,165,'沒酵素',18,'#ff9f43');
      this.legE=this.add.rectangle(450,205,34,8,C.good).setAlpha(0);this.legEt=txt(this,565,205,'有酵素',18,'#49c96f').setAlpha(0);
      this.ball=dot(this,120,curveY(120,AMP1)-26,24,C.atp,'反應');
      this.cnt=txt(this,W/2,740,'推 0 下',22,'#9bc0cc');
      this.bPush=btn(this,W/2,845,520,120,C.good,'推一下','Đẩy một cái',()=>this.push());
      kit.hud('反應要翻過山，才會變產物。','Phản ứng phải trèo qua núi mới thành sản phẩm.');
      kit.modal({zh:'爬山捷徑',vi:'Đường tắt qua núi',html:`
        <p>反應像一顆球，要翻過一座山。<span class="vn">Phản ứng như quả bóng phải trèo qua núi.</span></p>
        <p>山有多高 = 活化能。<span class="vn">Núi cao bao nhiêu = năng lượng hoạt hóa.</span></p>
        <p>酵素會幫你挖隧道。<span class="vn">Enzyme sẽ đào hầm giúp bạn.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');kit.state.phase='l1-push';}}]});
    }
    amp(){return this.enzyme?AMP2:AMP1;}
    place(p){const x=120+480*p;this.ball.x=x;this.ball.y=curveY(x,this.amp())-26;}
    push(){
      if(this.busy||kit.state.phase!=='l1-push')return;
      const need=this.enzyme?3:8;this.taps++;kit.sfx('tap');
      this.p=Math.min(1,this.p+1/need);
      this.cnt.setText('推 '+this.taps+' 下');
      const tx=120+480*this.p;
      this.busy=true;
      this.tweens.add({targets:this.ball,x:tx,duration:250,onUpdate:()=>{this.ball.y=curveY(this.ball.x,this.amp())-26;},
        onComplete:()=>{this.place(this.p);this.busy=false;if(this.p>=1)this.arrived();}});
    }
    arrived(){
      kit.state.phase='l1-wait';kit.log({l1:'run',enzyme:this.enzyme,taps:this.taps});
      PTS.l1+=3;kit.addScore(3);kit.sfx('good');
      if(!this.enzyme){
        kit.toast(`翻過來了，但好慢：推了 ${this.taps} 下。`,`Qua rồi, nhưng chậm: đẩy ${this.taps} cái.`,'',2200);
        this.time.delayedCall(2300,()=>{
          kit.hud('請酵素幫忙：挖一條隧道。','Nhờ enzyme: đào một đường hầm.');
          this.bPush.r.destroy();this.bPush.t.destroy();
          this.bEnz=btn(this,W/2,845,520,120,C.enz,'加酵素：挖隧道','Thêm enzyme: đào hầm',()=>this.addEnzyme());
        });
      }else{
        kit.toast(`快多了！只推 ${this.taps} 下。山變矮了。`,`Nhanh hơn! Chỉ ${this.taps} cái. Núi thấp đi.`,'good',2200);
        this.time.delayedCall(2400,()=>this.partB());
      }
    }
    addEnzyme(){
      if(this.enzyme)return;this.enzyme=true;kit.sfx('pop');
      this.bEnz.r.destroy();this.bEnz.t.destroy();this.bEnz.t2&&this.bEnz.t2.destroy();
      drawCurve(this.gO,AMP1,C.org,.35);
      drawCurve(this.gE,AMP2,C.good,1);
      this.legE.setAlpha(1);this.legEt.setAlpha(1);
      this.gE.setAlpha(0);this.tweens.add({targets:this.gE,alpha:1,duration:600});
      this.p=0;this.taps=0;this.cnt.setText('推 0 下');this.place(0);
      this.bPush=btn(this,W/2,845,520,120,C.good,'推一下','Đẩy một cái',()=>this.push());
      kit.state.phase='l1-push';
      kit.hud('山變矮了。再推一次。','Núi thấp rồi. Đẩy lại lần nữa.');
    }
    /* B：在圖上指出（對應投影片「練習：看圖」） */
    partB(){
      this.tweens.killAll();
      this.ball.destroy();this.bPush.r.destroy();this.bPush.t.destroy();this.bPush.t2&&this.bPush.t2.destroy();this.cnt.destroy();
      kit.state.phase='l1-label';this.step=0;
      const p1=peakOf(AMP1),p2=peakOf(AMP2);this.p1=p1;this.p2=p2;
      drawCurve(this.gO,AMP1,C.org,.9);
      const g=this.gX;
      g.lineStyle(2,0x9bc0cc,.5);g.beginPath();g.moveTo(X0,p1.y);g.lineTo(p1.x,p1.y);g.strokePath(); // 虛擬高度線
      arrowV(g,250,p1.y+2,YR-2,C.org);       // 無酵素活化能
      arrowV(g,430,p2.y+2,YR-2,C.good);      // 有酵素活化能
      arrowV(g,600,YR+2,YP-2,C.atp);         // ΔG
      g.lineStyle(2,0x9bc0cc,.6);g.beginPath();g.moveTo(300,YR);g.lineTo(X1,YR);g.strokePath();
      g.fillStyle(0xffffff,1);g.fillCircle(p1.x,p1.y,9);g.fillCircle(p2.x,p2.y,8);
      const spot=(key,x,y,w,h)=>{const r=this.add.rectangle(x,y,w,h,0xffffff,.001).setInteractive({useHandCursor:true});r.on('pointerdown',()=>this.pickPart(key));return r;};
      this.spots=[spot('peak',p1.x,p1.y,80,70),spot('peak',p2.x,p2.y,60,50),
        spot('o',250,(p1.y+YR)/2,70,YR-p1.y),spot('e',430,(p2.y+YR)/2,70,YR-p2.y),spot('dg',600,(YP+YR)/2,70,YP-YR)];
      this.bg=this.add.rectangle(W/2,410,690,640,0xffffff,.001).setInteractive();
      this.bg.on('pointerdown',()=>{if(!kit.modalOpen())kit.toast('點圖上的點、線或箭頭。','Chạm điểm, đường hoặc mũi tên trên hình.','',1200);});
      this.bg.setDepth(-1);
      this.goals=[
        {k:'peak',zh:'過渡態（山頂）',vi:'Trạng thái chuyển tiếp (đỉnh núi)'},
        {k:'o',zh:'無酵素的活化能',vi:'Năng lượng hoạt hóa không có enzyme'},
        {k:'e',zh:'有酵素的活化能',vi:'Năng lượng hoạt hóa có enzyme'},
        {k:'dg',zh:'ΔG（兩邊的高度差）',vi:'ΔG (chênh lệch hai bên)'}];
      this.names={peak:['山頂 = 過渡態','Đỉnh = trạng thái chuyển tiếp'],o:['橘線的高度 = 無酵素的活化能','Độ cao đường cam = năng lượng hoạt hóa (không enzyme)'],
        e:['綠線的高度 = 有酵素的活化能','Độ cao đường xanh = năng lượng hoạt hóa (có enzyme)'],dg:['兩邊的高度差 = ΔG','Chênh lệch hai bên = ΔG']};
      this.tries=0;this.nextGoal();
    }
    nextGoal(){
      const t=this.goals[this.step];this.tries=0;this.busy=false;
      kit.hud(`在圖上點出：${t.zh}`,`Chỉ ra trên hình: ${t.vi}`);
    }
    pickPart(key){
      if(kit.modalOpen()||kit.state.phase!=='l1-label'||this.busy)return;
      const t=this.goals[this.step];if(!t)return;
      if(key!==t.k){
        this.tries++;WRONG++;kit.log({l1label:t.k,pick:key,ok:false});
        kit.toast(`你點的是：${this.names[key][0]}`,`Bạn chạm: ${this.names[key][1]}`,'bad',1900);return;
      }
      this.busy=true;
      if(this.tries===0){PTS.l1+=3;kit.addScore(3);}
      kit.sfx('coin');kit.log({l1label:t.k,ok:true});
      kit.toast(this.names[key][0],this.names[key][1],'good',1100);
      this.step++;
      if(this.step>=this.goals.length){kit.state.phase='l1-quiz';this.time.delayedCall(1200,()=>this.quizzes());}
      else this.time.delayedCall(900,()=>this.nextGoal());
    }
    async quizzes(){
      kit.toast('注意：山的兩邊高度，沒有變。','Chú ý: độ cao hai bên núi KHÔNG đổi.','',1800);
      await new Promise(r=>this.time.delayedCall(1900,r));
      const a=await kit.quiz({id:'core-rule',zh:'酵素改變什麼？',vi:'Enzyme thay đổi điều gì?',points:10,
        options:[{zh:'改變「多快」，不改變「會不會發生」',vi:'Đổi NHANH bao nhiêu, KHÔNG đổi có xảy ra hay không',correct:true},
          {zh:'讓不可能的反應變可能',vi:'Biến phản ứng không thể thành có thể'},
          {zh:'改變 ΔG（山兩邊的高度）',vi:'Đổi ΔG (độ cao hai bên núi)'}],
        explainZh:'酵素挖隧道，不是把山搬走。兩邊高度沒變，ΔG 沒變。',explainVi:'Enzyme đào hầm, không dời núi. Hai bên không đổi nên ΔG không đổi.'});
      if(a)PTS.l1+=10;else WRONG++;
      kit.toast('中文陷阱：酵素＝酶。','Bẫy tiếng Trung: 酵素 = 酶.','',1700);
      await new Promise(r=>this.time.delayedCall(1800,r));
      const b=await kit.quiz({id:'term1',titleZh:'中文陷阱',titleVi:'Bẫy tiếng Trung',zh:'單獨講 enzyme，用哪個詞？',vi:'Nói riêng "enzyme" dùng từ nào?',points:3,
        options:[{zh:'酵素',vi:'酵素',correct:true},{zh:'酶',vi:'酶'}],
        explainZh:'單獨講用「酵素」。',explainVi:'Nói riêng thì dùng 酵素.'});
      if(b)PTS.l1+=3;else WRONG++;
      const c=await kit.quiz({id:'term2',titleZh:'中文陷阱',titleVi:'Bẫy tiếng Trung',zh:'己糖激＿＿，空格要寫哪個？',vi:'己糖激＿＿ — điền từ nào?',points:3,
        options:[{zh:'酶',vi:'酶',correct:true},{zh:'酵素',vi:'酵素'}],
        explainZh:'接在名字後面用「酶」。看到「◯◯酶」= 那是一個酵素。',explainVi:'Trong tên dùng 酶. Thấy "◯◯酶" = đó là một enzyme.'});
      if(c)PTS.l1+=3;else WRONG++;
      this.scene.start('L2');
    }
  }

  /* ====================== 關卡 2：活性部位與誘導契合 ====================== */
  const ROUNDS=[{shape:'tri',charge:'＋'},{shape:'sq',charge:'－'},{shape:'cir',charge:'＋'}];
  function drawShape(g,shape,x,y,r,fill,alpha){
    g.fillStyle(fill,alpha==null?1:alpha);
    if(shape==='tri')g.fillTriangle(x,y-r,x-r,y+r*.8,x+r,y+r*.8);
    else if(shape==='sq')g.fillRect(x-r*.85,y-r*.85,r*1.7,r*1.7);
    else g.fillCircle(x,y,r);
  }
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      kit.hud('酵素只認一種受質。','Enzyme thường chỉ nhận một loại cơ chất.');
      kit.modal({zh:'關卡 2：活性部位',vi:'Màn 2: Trung tâm hoạt động',html:`
        <p>活性部位是酵素上的小凹槽。<span class="vn">Trung tâm hoạt động là rãnh nhỏ trên enzyme.</span></p>
        <p>受質的形狀、電荷、氫鍵都要對得上。<span class="vn">Hình dạng, điện tích, liên kết hydro đều phải khớp.</span></p>
        <p>然後看酵素怎麼包住受質。<span class="vn">Rồi xem enzyme bao lấy cơ chất thế nào.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.round=0;this.partA();}}]});
    }
    partA(){
      this.tweens.killAll();this.children.removeAll(true);kit.state.phase='l2-fit';
      const R=ROUNDS[this.round];this.tries=0;this.locked=false;
      kit.hud(`第 ${this.round+1}/3 題：哪個受質放得進去？`,`Câu ${this.round+1}/3: cơ chất nào lọt vừa?`);
      // 酵素
      this.add.ellipse(W/2,260,600,330,C.enz,.9).setStrokeStyle(4,0xffffff,.5);
      txt(this,W/2,130,'酵素 Enzyme',22,'#10222a');
      const g=this.add.graphics();drawShape(g,R.shape,W/2,260,70,0x0d232c);
      this.gv=txt(this,W/2,255,R.charge+' H',34,'#f5c542');
      txt(this,W/2,370,'活性部位 · Trung tâm hoạt động',18,'#10222a');
      // 候選
      const other=s=>['tri','sq','cir'].filter(x=>x!==s);
      const flip=c=>c==='＋'?'－':'＋';
      let cands=[
        {shape:R.shape,charge:R.charge,h:true,ok:true},
        {shape:other(R.shape)[0],charge:R.charge,h:true,why:'形狀不對。',whyVi:'Hình dạng không khớp.'},
        {shape:R.shape,charge:flip(R.charge),h:true,why:'電荷不對。',whyVi:'Điện tích không khớp.'},
        {shape:R.shape,charge:R.charge,h:false,why:'沒有氫鍵 H。',whyVi:'Không có liên kết hydro H.'}];
      cands=kit.shuffle(cands);
      txt(this,W/2,520,'受質 Cơ chất',20,'#9bc0cc');
      cands.forEach((c,i)=>{
        const x=100+i*173,y=655;
        const bg=this.add.rectangle(x,y,155,200,C.hi).setStrokeStyle(3,C.line).setInteractive({useHandCursor:true});
        const gg=this.add.graphics();drawShape(gg,c.shape,x,y-40,42,C.sub);
        const t=txt(this,x,y+60,c.charge+(c.h?' H':''),30,'#f5c542');
        bg.on('pointerdown',()=>this.choose(c,bg,gg,t));
      });
    }
    choose(c,bg,gg,t){
      if(this.locked||kit.modalOpen())return;
      if(!c.ok){
        this.tries++;WRONG++;kit.log({l2:this.round,ok:false,why:c.why});
        kit.toast(c.why+'要全部對得上。','Phải khớp hết. '+c.whyVi,'bad',1900);
        bg.setFillStyle(0x5a2a2a);return;
      }
      this.locked=true;
      if(this.tries===0){PTS.l2+=4;kit.addScore(4);}
      kit.log({l2:this.round,ok:true});kit.sfx('coin');
      bg.setFillStyle(C.good);
      kit.toast('形狀、電荷、氫鍵都對！','Hình dạng, điện tích, liên kết hydro đều khớp!','good',1500);
      this.time.delayedCall(1700,()=>{this.round++;if(this.round<3)this.partA();else this.afterA();});
    }
    async afterA(){
      kit.state.phase='l2-quiz1';
      const ok=await kit.quiz({id:'active-small',zh:'活性部位有多大？',vi:'Trung tâm hoạt động lớn cỡ nào?',points:5,
        options:[{zh:'很小，只用到幾個胺基酸',vi:'Rất nhỏ, chỉ dùng vài amino acid',correct:true},
          {zh:'幾乎是整個酵素',vi:'Gần như cả enzyme'},{zh:'一半的酵素',vi:'Một nửa enzyme'}],
        explainZh:'整個酵素有幾百個胺基酸，活性部位只用到幾個。',explainVi:'Cả enzyme có vài trăm amino acid, trung tâm hoạt động chỉ dùng vài cái.'});
      if(ok)PTS.l2+=5;else WRONG++;
      this.partB();
    }
    /* B：誘導契合 */
    partB(){
      this.tweens.killAll();this.children.removeAll(true);kit.state.phase='l2-induced';
      kit.hud('點受質，看酵素的形狀。','Chạm cơ chất, xem hình dạng enzyme.');
      txt(this,W/2,80,'誘導契合 Khớp cảm ứng',22,'#9bc0cc');
      this.jL=this.add.rectangle(215,340,170,300,C.enz).setStrokeStyle(4,0xffffff,.5);
      this.jR=this.add.rectangle(505,340,170,300,C.enz).setStrokeStyle(4,0xffffff,.5);
      this.jt=txt(this,W/2,530,'酵素 Enzyme',22,'#5aa9ff');
      this.sub=this.add.container(W/2,620);
      const sg=this.add.graphics();sg.fillStyle(C.sub,1);sg.fillCircle(0,0,40);sg.lineStyle(3,0xffffff,.7);sg.strokeCircle(0,0,40);
      this.sub.add([sg,txt(this,0,0,'受質',22,'#10222a')]);
      this.sub.setSize(100,100).setInteractive({useHandCursor:true});
      this.sub.on('pointerdown',()=>this.bind());
      this.cap=txt(this,W/2,740,'點受質 ↑  Chạm cơ chất',20,'#f5c542');
    }
    bind(){
      if(this.bound||kit.modalOpen())return;this.bound=true;
      this.tweens.add({targets:this.sub,y:340,duration:600,ease:'Cubic.easeOut',onComplete:()=>{
        kit.sfx('pop');
        this.tweens.add({targets:this.jL,x:237,displayHeight:240,duration:500,ease:'Back.easeOut'});
        this.tweens.add({targets:this.jR,x:483,displayHeight:240,duration:500,ease:'Back.easeOut',onComplete:()=>{
          PTS.l2+=4;kit.addScore(4);kit.sfx('good');kit.log({l2:'induced'});
          this.cap.setText('酵素變形，包住受質！');
          kit.toast('酵素變形，包住受質！','Enzyme đổi hình, bao lấy cơ chất!','good',1800);
          this.time.delayedCall(1900,()=>this.sortModels());
        }});
      }});
    }
    sortModels(){
      this.tweens.killAll();this.children.removeAll(true);kit.state.phase='l2-models';
      this.items=kit.shuffle([{zh:'酵素是硬的，不會變',vi:'Enzyme cứng, không đổi',a:'lock'},{zh:'酵素變形，包住受質',vi:'Enzyme đổi hình, bao lấy cơ chất',a:'fit'}]);
      this.mi=0;this.tries=0;
      this.hL=btn(this,190,160,320,130,0x9bc0cc,'鎖與鑰匙','Ổ khóa & chìa · cũ',()=>this.model('lock'));
      this.hF=btn(this,530,160,320,130,C.good,'誘導契合','Khớp cảm ứng',()=>this.model('fit'));
      box(this,W/2,470,600,240,C.hi);
      this.ct=txt(this,W/2,445,'',32,'#f2f8fa',{wordWrap:{width:540}});this.cv=txt(this,W/2,540,'',20,'#9bc0cc',{wordWrap:{width:540}});
      this.showModel();
    }
    showModel(){const it=this.items[this.mi];this.tries=0;this.ct.setText(it.zh);this.cv.setText(it.vi);kit.hud('這句話是哪個模型？','Câu này thuộc mô hình nào?');}
    model(who){
      if(this.mlock||kit.modalOpen())return;const it=this.items[this.mi];
      if(who!==it.a){
        this.tries++;WRONG++;
        if(it.a==='lock')kit.toast('酵素是硬的 = 舊想法（鎖與鑰匙）。','Enzyme cứng = ý tưởng cũ (ổ khóa & chìa).','bad',1900);
        else kit.toast('酵素變形 = 誘導契合。','Enzyme đổi hình = khớp cảm ứng.','bad',1900);
        return;
      }
      this.mlock=true;
      if(this.tries===0){PTS.l2+=3;kit.addScore(3);}
      kit.sfx('coin');this.mi++;
      this.time.delayedCall(500,()=>{this.mlock=false;if(this.mi>=2)this.final();else this.showModel();});
    }
    async final(){
      kit.state.phase='l2-quiz2';
      const ok=await kit.quiz({id:'specific',zh:'一個酵素通常認幾種受質？',vi:'Một enzyme thường nhận mấy loại cơ chất?',points:5,
        options:[{zh:'通常只認一種，像鑰匙只開一個鎖',vi:'Thường chỉ một loại, như chìa chỉ mở một ổ khóa',correct:true},
          {zh:'什麼受質都可以',vi:'Loại nào cũng được'},{zh:'一定認兩種',vi:'Chắc chắn hai loại'}],
        explainZh:'形狀、電荷、氫鍵都要對得上。那是第 3、4 週的側鏈在工作。',explainVi:'Hình dạng, điện tích, liên kết hydro đều phải khớp. Đó là mạch bên (tuần 3, 4) đang làm việc.'});
      if(ok)PTS.l2+=5;else WRONG++;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：幫手與酶原 ====================== */
  const HELP=[
    {zh:'Zn²⁺',vi:'Kẽm',a:0},{zh:'Mg²⁺',vi:'Magie',a:0},{zh:'Fe²⁺',vi:'Sắt',a:0},
    {zh:'NADH',vi:'',a:1},{zh:'CoA',vi:'',a:1},{zh:'血基質',vi:'Heme',a:2}];
  const HBINS=[{zh:'金屬離子',vi:'Ion kim loại',d:'無機的',dv:'Vô cơ',col:0xb0c4cc},
    {zh:'輔酶',vi:'Coenzyme',d:'有機・會跑來跑去',dv:'Hữu cơ, di chuyển',col:0xb886f7},
    {zh:'輔基',vi:'Nhóm ngoại',d:'有機・黏很緊',dv:'Hữu cơ, bám chặt',col:0xff9f43}];
  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      kit.hud('酵素有幫手，也有「沒啟動」的版本。','Enzyme có trợ thủ, và có bản "chưa kích hoạt".');
      kit.modal({zh:'關卡 3：幫手與酶原',vi:'Màn 3: Trợ thủ và tiền enzyme',html:`
        <p>先把酵素的幫手分類。<span class="vn">Trước hết phân loại trợ thủ của enzyme.</span></p>
        <p>再看為什麼要吃維生素。<span class="vn">Rồi xem vì sao phải ăn vitamin.</span></p>
        <p>最後看酶原怎麼啟動。<span class="vn">Cuối cùng xem tiền enzyme được kích hoạt thế nào.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.partA();}}]});
    }
    partA(){
      kit.state.phase='l3-sort';this.cards=kit.shuffle(HELP);this.idx=0;this.tries=0;
      box(this,W/2,300,600,260,C.hi);
      txt(this,W/2,125,'輔因子 Cofactor',22,'#9bc0cc');
      this.cz=txt(this,W/2,290,'',56);this.cv=txt(this,W/2,370,'',22,'#9bc0cc');
      this.prog=txt(this,W/2,455,'',20,'#9bc0cc');
      this.bins=HBINS.map((b,i)=>{
        const x=125+i*235;
        const bt=btn(this,x,760,215,150,b.col,b.zh,b.vi,()=>this.sort(i));
        txt(this,x,625,b.d,16,'#9bc0cc');txt(this,x,658,b.dv,13,'#9bc0cc');
        return bt;});
      this.show();
    }
    show(){
      const c=this.cards[this.idx];this.tries=0;
      this.cz.setText(c.zh);this.cv.setText(c.vi);this.prog.setText(`${this.idx+1} / 6`);
      kit.hud('這個幫手是哪一類？','Trợ thủ này thuộc loại nào?');
    }
    sort(i){
      if(this.lock||kit.modalOpen())return;const c=this.cards[this.idx];if(!c)return;
      if(i!==c.a){
        this.tries++;WRONG++;kit.log({l3:c.zh,pick:i,ok:false});
        const b=HBINS[c.a];
        kit.toast(`${c.zh} 是${b.zh}（${b.d}）。`,`${c.zh} là ${b.vi} (${b.dv}).`,'bad',1900);return;
      }
      this.lock=true;
      if(this.tries===0){PTS.l3+=2;kit.addScore(2);}
      kit.sfx('coin');kit.log({l3:c.zh,ok:true});
      this.idx++;
      this.time.delayedCall(450,()=>{this.lock=false;if(this.idx>=6)this.vitamin();else this.show();});
    }
    async vitamin(){
      this.tweens.killAll();this.children.removeAll(true);kit.state.phase='l3-vit';
      txt(this,W/2,80,'為什麼要吃維生素？',24,'#9bc0cc');
      txt(this,W/2,125,'Vì sao phải ăn vitamin?',18,'#9bc0cc');
      kit.hud('照順序點：沒有維生素會怎樣？','Chạm theo thứ tự: thiếu vitamin thì sao?');
      const p=await orderChips(this,[{zh:'沒有維生素',vi:'Không có vitamin'},{zh:'沒有輔酶',vi:'Không có coenzyme'},
        {zh:'酵素不能工作',vi:'Enzyme không làm việc'},{zh:'生病',vi:'Bệnh'}],200,125,540,0xdff3fa,2);
      PTS.l3+=p;
      kit.toast('維生素 B₃ → NAD⁺；B₁ → 丙酮酸去氫酶。','Vitamin B₃ → NAD⁺; B₁ → pyruvate dehydrogenase.','',2500);
      await new Promise(r=>this.time.delayedCall(2600,r));
      const ok=await kit.quiz({id:'vit-make',zh:'身體自己能做維生素嗎？',vi:'Cơ thể tự tạo được vitamin không?',points:4,
        options:[{zh:'不能，只能吃',vi:'Không, chỉ có thể ăn',correct:true},{zh:'能，不用吃',vi:'Được, không cần ăn'},{zh:'只在晚上能',vi:'Chỉ ban đêm'}],
        explainZh:'身體做不出維生素，只能從食物來。',explainVi:'Cơ thể không tự tạo được vitamin, phải lấy từ thức ăn.'});
      if(ok)PTS.l3+=4;else WRONG++;
      this.zymogen();
    }
    async zymogen(){
      this.tweens.killAll();this.children.removeAll(true);kit.state.phase='l3-zymo';
      txt(this,W/2,80,'酶原：先做好，不啟動',24,'#9bc0cc');
      txt(this,W/2,125,'Tiền enzyme: làm sẵn, chưa kích hoạt',18,'#9bc0cc');
      kit.hud('照順序點：胃蛋白酶原怎麼啟動？','Chạm theo thứ tự: pepsinogen được kích hoạt thế nào?');
      const p=await orderChips(this,[{zh:'胃蛋白酶原',vi:'Pepsinogen'},{zh:'送到胃裡',vi:'Đến dạ dày'},
        {zh:'胃酸切一刀',vi:'Acid dạ dày cắt một nhát'},{zh:'胃蛋白酶啟動',vi:'Pepsin hoạt động'}],200,125,540,0xdff3fa,1);
      PTS.l3+=p;
      const ok=await kit.quiz({id:'why-zymogen',zh:'為什麼先做成「還沒啟動」的酶原？',vi:'Vì sao làm bản "chưa kích hoạt" trước?',points:6,
        options:[{zh:'有些酵素太危險，會吃掉自己的細胞',vi:'Có enzyme quá nguy hiểm, sẽ ăn chính tế bào mình',correct:true},
          {zh:'這樣酵素反應會更快',vi:'Như vậy phản ứng nhanh hơn'},
          {zh:'因為酶原是維生素',vi:'Vì tiền enzyme là vitamin'}],
        explainZh:'先做成沒啟動的版本，送到該去的地方，再切一刀啟動。',explainVi:'Làm bản chưa kích hoạt, gửi đến đúng nơi, rồi cắt một nhát để kích hoạt.'});
      if(ok)PTS.l3+=6;else WRONG++;
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:WRONG,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'酵素挖隧道：山變矮，反應變快；山的兩邊（ΔG）沒變',vi:'Enzyme đào hầm: núi thấp, phản ứng nhanh; hai bên (ΔG) không đổi'},
        {zh:'活性部位很小；形狀、電荷、氫鍵都要對；誘導契合',vi:'Trung tâm hoạt động nhỏ; hình, điện tích, liên kết hydro phải khớp; khớp cảm ứng'},
        {zh:'維生素 → 輔酶 → 酵素才能工作；維生素只能吃',vi:'Vitamin → coenzyme → enzyme mới làm việc; vitamin chỉ có thể ăn'},
        {zh:'單獨講「酵素」，名字後面用「酶」',vi:'Nói riêng dùng 酵素, trong tên dùng 酶'}]});
    }
  }

  return [L1,L2,L3];
  }
  kit.start(defineScenes);
})();
