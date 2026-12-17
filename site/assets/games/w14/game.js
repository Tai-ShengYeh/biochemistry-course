/* 第 14 週 · 循環轉盤（Citric Acid Cycle Wheel）
   內容依據：site/vi-a2/w14.html 投影片
   - 入口：乙醯CoA（2C）＋草醯乙酸（4C）→ 檸檬酸（6C）；α-酮戊二酸 5C
   - 一圈產物：3 NADH + 1 FADH₂ + 1 GTP（有些組織是 ATP）+ 2 CO₂
   - 草醯乙酸最後又生回來，所以叫「循環」
   - 中間物也是原料（胺基酸）；拿走了要用回補反應補回來：丙酮酸 → 草醯乙酸；否則越轉越慢
   - 一個葡萄糖：循環轉兩圈 → 6 NADH、2 FADH₂、2 GTP、4 CO₂；全程合計 10 NADH
   - 循環沒有一步直接用 O₂；糖解才有 2 ATP
   配分：關卡1 34、關卡2 33、關卡3 33，共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:14,gameId:'w14_game',gameName:'遊戲：循環轉盤',
    titleZh:'第 14 週 · 循環轉盤',titleVi:'Tuần 14 · Vòng quay chu trình',width:720,height:960});
  const W=720,H=960;
  const F='"Noto Sans TC","Microsoft JhengHei","PingFang TC","Be Vietnam Pro",sans-serif';
  const C={atp:0xf5c542,nadh:0xb886f7,fad:0xff9f43,gtp:0xf5c542,co2:0xe0f2fe,glc:0x49c96f,c3:0x34b3c2,pyr:0xe56b3c,
    bad:0xf25c54,good:0x49c96f,panel:0x13323e,hi:0x1a4252,line:0x27586b,o2:0x7dd3fc};
  const PTS={l1:0,l2:0,l3:0};
  const WRONG={l1:0,l2:0,l3:0};
  const qs=new URLSearchParams(location.search);

  function txt(s,x,y,str,size,color,extra){
    return s.add.text(x,y,str,Object.assign({fontFamily:F,fontSize:Math.round(Math.max(22,size*1.15))+'px',color:color||'#f2f8fa',fontStyle:'bold',align:'center'},extra||{})).setOrigin(.5);
  }
  function token(s,x,y,label,color,r,sub){
    r=r||30;const c=s.add.container(x,y);
    const g=s.add.circle(0,0,r,color).setStrokeStyle(3,0xffffff,.55);
    const t=txt(s,0,sub?-6:0,label,Math.round(r*.5),'#10222a');
    c.add([g,t]);if(sub){c.add(txt(s,0,r*.46,sub,Math.round(r*.3),'#10222a'));}
    c.hit=g;return c;
  }
  function box(s,x,y,w,h,fill,stroke){return s.add.rectangle(x,y,w,h,fill==null?C.panel:fill).setStrokeStyle(2,stroke==null?C.line:stroke);}
  function button(s,x,y,w,h,fill,label,size,cb,color){
    const c=s.add.container(x,y);
    const r=s.add.rectangle(0,0,w,h,fill).setStrokeStyle(4,0xffffff,.6);
    const t=txt(s,0,0,label,size,color||'#10222a');
    c.add([r,t]);c.r=r;c.t=t;
    r.setInteractive({useHandCursor:true});
    r.on('pointerdown',()=>{if(kit.modalOpen()||!c.visible)return;cb(c);});
    return c;
  }
  function floatUp(s,x,y,str,color){const t=txt(s,x,y,str,30,color||'#f5c542');s.tweens.add({targets:t,y:y-70,alpha:0,duration:900,onComplete:()=>t.destroy()});}

  function defineScenes(){
  /* ====================== 關卡 1：碳數轉盤 ====================== */
  const CX=360,CY=400,R=215;
  const ST=[{n:'草醯乙酸',c:4},{n:'檸檬酸',c:6},{n:'α-KG',c:5},{n:'',c:4},{n:'',c:4},{n:'',c:4}];
  const CARBON_COLOR={2:0xff9f43,4:0x49c96f,5:0x34b3c2,6:0xe56b3c};
  const stPos=i=>{const a=-Math.PI/2+i*Math.PI/3;return{x:CX+R*Math.cos(a),y:CY+R*Math.sin(a),a};};
  /* 每一步：從目前站 → 下一站（to），要點的碳數、是否放出 CO₂ */
  const HINT=[
    null,
    {zh:'6C 少 1 個碳，變成 CO₂ → 5C。',vi:'6C mất 1 carbon thành CO₂ → 5C.'},
    {zh:'5C 再少 1 個碳 → 4C。',vi:'5C mất thêm 1 carbon → 4C.'},
    {zh:'這一步碳數不變，還是 4C。',vi:'Bước này số C không đổi, vẫn 4C.'},
    {zh:'這一步碳數不變，還是 4C。',vi:'Bước này số C không đổi, vẫn 4C.'},
    {zh:'回到 4C，就是草醯乙酸！',vi:'Về 4C chính là oxaloacetate!'}];
  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      this.pos=0;this.stage='feed';this.co2n=0;this.nadhn=0;this.turns=0;
      kit.state.l1={pos:0,stage:'feed'};
      // 帳本
      box(this,W/2,62,680,84);
      this.ledCo2=txt(this,130,62,'CO₂  0',22,'#e0f2fe');
      this.ledNadh=txt(this,360,62,'NADH  0',22,'#b886f7').setVisible(false); // 只在去羧步驟示範 NADH；一圈總帳（3 NADH）在第 2 關
      this.ledTurn=txt(this,590,62,'轉了 0 圈',22,'#f5c542');
      // 環
      this.add.circle(CX,CY,R).setStrokeStyle(8,C.line);
      this.sts=ST.map((d,i)=>{
        const p=stPos(i);
        const circ=this.add.circle(p.x,p.y,52,i===0?CARBON_COLOR[4]:C.panel).setStrokeStyle(4,0xffffff,.55);
        const t=txt(this,p.x,p.y,i===0?'草醯乙酸\n4C':'?',20,i===0?'#10222a':'#9bc0cc');
        return{circ,t};
      });
      this.mark=this.add.circle(stPos(0).x,stPos(0).y,62).setStrokeStyle(7,0xf5c542);
      this.tweens.add({targets:this.mark,scale:1.1,yoyo:true,repeat:-1,duration:500});
      this.mid=txt(this,CX,CY,'一個循環\nMột chu trình',20,'#9bc0cc');
      // 進料鈕 / 碳數鈕
      this.feedBtn=button(this,CX,800,380,110,CARBON_COLOR[2],'乙醯CoA  2C',30,()=>this.feed());
      this.tweens.add({targets:this.feedBtn,scale:1.05,yoyo:true,repeat:-1,duration:500});
      this.cBtns=[2,4,5,6].map((n,i)=>{
        const b=button(this,102+i*172,800,150,110,CARBON_COLOR[n],n+'C',34,()=>this.pick(n));b.setVisible(false);return b;});
      kit.hud('點乙醯CoA，送進循環。','Chạm acetyl-CoA, đưa vào chu trình.');
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      kit.modal({zh:'循環轉盤',vi:'Vòng quay chu trình',html:`
        <p>你是檸檬酸循環的操作員。<span class="vn">Bạn là người vận hành chu trình acid citric.</span></p>
        <p>乙醯CoA（2C）進來，碳數會變。<span class="vn">Acetyl-CoA (2C) vào, số carbon thay đổi.</span></p>
        <p>點對的碳數，再點 CO₂。<span class="vn">Chạm đúng số C, rồi chạm CO₂.</span></p>
        <p>約 4 分鐘。<span class="vn">Khoảng 4 phút.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l1-feed';kit.sfx('tap');}}]});
    }
    refresh(){this.ledCo2.setText('CO₂  '+this.co2n);this.ledNadh.setText('NADH  '+this.nadhn);this.ledTurn.setText('轉了 '+this.turns+' 圈');}
    feed(){
      if(this.stage!=='feed'||kit.modalOpen())return;
      this.stage='busy';kit.state.l1.stage='busy';
      const p0=stPos(0);this.tweens.killTweensOf(this.feedBtn);this.feedBtn.setVisible(false);
      const a=token(this,CX,800,'2C',CARBON_COLOR[2],40,'乙醯CoA');
      kit.sfx('coin');kit.addScore(3);PTS.l1+=3;kit.log({l1:'feed'});
      this.tweens.add({targets:a,x:p0.x,y:p0.y,duration:550,ease:'Cubic.easeIn',onComplete:()=>{
        a.destroy();kit.sfx('pop');
        floatUp(this,p0.x,p0.y-70,'2C + 4C = 6C','#f5c542');
        kit.toast('2C + 4C → 6C 檸檬酸！','2C + 4C → 6C citrate!','good',1400);
        this.moveTo(1,()=>this.askNext());
      }});
    }
    setStation(i){
      const d=ST[i],s=this.sts[i];
      s.circ.setFillStyle(CARBON_COLOR[d.c]);s.t.setColor('#10222a').setText((d.n?d.n+'\n':'')+d.c+'C');
    }
    moveTo(i,cb){
      const p=stPos(i);this.pos=i;kit.state.l1.pos=i;
      this.tweens.add({targets:this.mark,x:p.x,y:p.y,duration:500,ease:'Cubic.easeInOut',onComplete:()=>{
        this.setStation(i);cb&&cb();}});
    }
    askNext(){
      this.stage='count';kit.state.l1.stage='count';kit.state.phase='l1-count';
      this.cBtns.forEach(b=>b.setVisible(true));
      const nxt=(this.pos+1)%6;kit.state.l1.want=ST[nxt].c;
      kit.hud('下一站是幾個碳？點碳數。','Trạm tiếp theo mấy carbon? Chạm số C.');
    }
    pick(n){
      if(this.stage!=='count'||kit.modalOpen())return;
      const nxt=(this.pos+1)%6,want=ST[nxt].c,ok=n===want;
      kit.log({l1:'count',from:this.pos,pick:n,want,ok});
      if(!ok){
        WRONG.l1++;kit.sfx('bad');
        const h=HINT[this.pos];kit.toast(h.zh,h.vi,'bad',1900);return; // HINT 以「出發站」為索引
      }
      kit.sfx('coin');kit.addScore(3);PTS.l1+=3;floatUp(this,CX,CY-60,'+3');
      this.stage='busy';kit.state.l1.stage='busy';this.cBtns.forEach(b=>b.setVisible(false));
      const decarb=(nxt===2||nxt===3);
      this.moveTo(nxt,()=>{
        if(decarb)this.popCo2(nxt);
        else if(nxt===0)this.regen();
        else this.askNext();
      });
    }
    popCo2(i){
      this.stage='co2';kit.state.l1.stage='co2';kit.state.phase='l1-co2';
      const p=stPos(i);const ox=CX+(R+110)*Math.cos(p.a),oy=CY+(R+110)*Math.sin(p.a);
      const b=token(this,p.x,p.y,'CO₂',C.co2,46);b.setScale(.3);
      this.tweens.add({targets:b,x:ox,y:oy,scale:1,duration:450,ease:'Back.easeOut',onComplete:()=>{
        this.tweens.add({targets:b,y:oy-10,yoyo:true,repeat:-1,duration:600});}});
      b.hit.setInteractive({useHandCursor:true});
      kit.hud('點 CO₂，把碳放走！','Chạm CO₂ để thải carbon!');
      kit.toast(HINT[i-1].zh,HINT[i-1].vi,'',2000); // 抵達站 i，提示是從 i-1 出發的那一步
      b.hit.on('pointerdown',()=>{
        if(this.stage!=='co2'||kit.modalOpen())return;
        this.stage='busy';this.tweens.killTweensOf(b);
        kit.sfx('coin');kit.addScore(4);PTS.l1+=4;this.co2n++;
        kit.log({l1:'co2',at:i});
        this.tweens.add({targets:b,x:130,y:62,scale:.3,duration:420,ease:'Cubic.easeIn',onComplete:()=>{b.destroy();this.refresh();}});
        // NADH 同時出現
        const n=token(this,ox,oy+20,'NADH',C.nadh,40);n.setScale(.3);
        this.tweens.add({targets:n,scale:1,duration:300,ease:'Back.easeOut',onComplete:()=>{
          this.tweens.add({targets:n,x:360,y:62,scale:.3,duration:500,delay:300,ease:'Cubic.easeIn',onComplete:()=>{
            n.destroy();this.nadhn++;this.refresh();this.askNext();}});}});
      });
    }
    regen(){
      this.turns=1;this.refresh();kit.state.phase='l1-regen';kit.state.l1.stage='regen';
      const s=this.sts[0];kit.sfx('pop');
      this.tweens.add({targets:s.circ,scale:1.3,yoyo:true,repeat:3,duration:200});
      this.mid.setText('草醯乙酸\n回來了！').setColor('#f5c542');
      kit.hud('草醯乙酸又生回來了！','Oxaloacetate được tái tạo!');
      kit.toast('4C 草醯乙酸回來，可以再接乙醯CoA。','Oxaloacetate quay lại, nối acetyl-CoA mới.','good',2400);
      this.time.delayedCall(2600,()=>this.quiz());
    }
    async quiz(){
      kit.state.phase='l1-quiz';
      const ok=await kit.quiz({id:'why-cycle',zh:'為什麼叫「循環」？',vi:'Vì sao gọi là chu trình?',points:8,
        options:[{zh:'草醯乙酸會再生',vi:'Oxaloacetate được tái tạo',correct:true},{zh:'因為有 6 個碳',vi:'Vì có 6 carbon'},{zh:'因為會用掉 O₂',vi:'Vì dùng hết O₂'}],
        explainZh:'4C 草醯乙酸最後又生回來，才能再接乙醯CoA。',explainVi:'Oxaloacetate 4C được tái tạo nên nối tiếp acetyl-CoA mới.'});
      if(ok)PTS.l1+=8;else WRONG.l1++;
      this.scene.start('L2');
    }
  }

  /* ====================== 關卡 2：一圈產物帳本 ====================== */
  const NEED={NADH:3,FADH:1,GTP:1,CO2:2};
  const BUB={
    NADH:{label:'NADH',color:C.nadh},FADH:{label:'FADH₂',color:C.fad},GTP:{label:'GTP',color:C.gtp},CO2:{label:'CO₂',color:C.co2},
    O2:{label:'O₂',color:C.o2,decoy:true,
      zh:'這個循環沒有一步直接用 O₂。',vi:'Chu trình không có bước dùng trực tiếp O₂.'},
    ATPG:{label:'ATP',sub:'糖解',color:0xffe08a,decoy:true,
      zh:'糖解才做 2 ATP。這圈做 GTP。',vi:'2 ATP là của đường phân. Vòng này tạo GTP.'},
    GLC:{label:'葡萄糖',color:C.glc,decoy:true,
      zh:'葡萄糖是糖解的原料。',vi:'Glucose là nguyên liệu của đường phân.'}};
  const DECOYS=['O2','ATPG','GLC'];
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      this.got={NADH:0,FADH:0,GTP:0,CO2:0};this.bubs=[];this.running=false;this.spawnT=0;this.collectPts=0;
      kit.state.l2={got:this.got,wrong:0};
      // 帳本
      box(this,W/2,100,690,130);
      txt(this,W/2,52,'一圈帳本  Sổ 1 vòng',18,'#9bc0cc');
      this.cells={};
      [['NADH','NADH',3],['FADH','FADH₂',1],['GTP','GTP',1],['CO2','CO₂',2]].forEach(([k,lb,n],i)=>{
        const x=110+i*167;
        this.cells[k]={t:txt(this,x,108,lb+'\n0 / '+n,22,'#f2f8fa'),lb,n};
      });
      kit.hud('只收「一圈」做出的東西。','Chỉ thu sản phẩm của MỘT vòng.');
      kit.modal({zh:'關卡 2：一圈產物帳本',vi:'Màn 2: Sổ sản phẩm 1 vòng',html:`
        <p>循環轉一圈，會做出什麼？<span class="vn">Một vòng tạo ra gì?</span></p>
        <p>點對的泡泡，收進帳本。<span class="vn">Chạm đúng bong bóng để thu.</span></p>
        <p>點錯會扣 2 分。<span class="vn">Chạm sai trừ 2 điểm.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l2-play';this.running=true;kit.sfx('tap');}}]});
    }
    refresh(){Object.keys(this.cells).forEach(k=>{const c=this.cells[k];c.t.setText(c.lb+'\n'+this.got[k]+' / '+c.n);
      c.t.setColor(this.got[k]>=c.n?'#49c96f':'#f2f8fa');});}
    remaining(k){return NEED[k]-this.got[k];}
    aliveOf(k){return this.bubs.filter(b=>b.kind===k).length;}
    spawn(){
      if(this.bubs.length>=7)return;
      const need=Object.keys(NEED).filter(k=>this.remaining(k)>this.aliveOf(k));
      let kind;
      if(need.length&&Math.random()<.6)kind=Phaser.Utils.Array.GetRandom(need);
      else kind=Phaser.Utils.Array.GetRandom(DECOYS);
      // 不和最近的泡泡重疊
      let x=0,tries=0;
      do{x=Phaser.Math.Between(70,650);tries++;}while(tries<12&&this.bubs.some(b=>Math.hypot(b.x-x,b.y-930)<100));
      const d=BUB[kind];
      const c=token(this,x,930,d.label,d.color,46,d.sub);
      c.kind=kind;c.vy=-Phaser.Math.Between(70,105);c.bx=x;c.ph=Math.random()*6;
      c.hit.setInteractive({useHandCursor:true});
      c.hit.on('pointerdown',()=>{if(!this.running||c.dead||kit.modalOpen())return;this.tap(c);});
      this.bubs.push(c);
    }
    update(t,dt){
      if(!this.running)return;
      const s=dt/1000;
      this.spawnT-=dt;if(this.spawnT<=0){this.spawn();this.spawnT=620;}
      for(let i=this.bubs.length-1;i>=0;i--){
        const b=this.bubs[i];
        b.y+=b.vy*s;b.ph+=s*2;b.x=b.bx+Math.sin(b.ph)*14;
        if(b.y<205){b.destroy();this.bubs.splice(i,1);}
      }
    }
    kill(c){c.dead=true;const i=this.bubs.indexOf(c);if(i>=0)this.bubs.splice(i,1);}
    tap(c){
      const k=c.kind,d=BUB[k];
      if(d.decoy)return this.wrong(c,d.zh,d.vi);
      if(this.got[k]>=NEED[k])return this.wrong(c,`一圈只做 ${NEED[k]} 個 ${d.label}。`,`Một vòng chỉ tạo ${NEED[k]} ${d.label}.`);
      this.got[k]++;this.kill(c);kit.sfx('coin');kit.addScore(3);PTS.l2+=3;this.collectPts+=3;
      kit.log({l2:'collect',k});
      const cell=this.cells[k];
      this.tweens.add({targets:c,x:cell.t.x,y:cell.t.y,scale:.3,duration:380,ease:'Cubic.easeIn',onComplete:()=>c.destroy()});
      this.refresh();
      if(Object.keys(NEED).every(x=>this.got[x]>=NEED[x]))this.done();
    }
    wrong(c,zh,vi){
      this.kill(c);WRONG.l2++;kit.state.l2.wrong=WRONG.l2;
      const d=Math.min(2,this.collectPts);this.collectPts-=d;PTS.l2-=d;if(d)kit.addScore(-d);
      kit.log({l2:'wrong',k:c.kind});
      kit.toast(zh,vi,'bad',1800);
      this.tweens.add({targets:c,alpha:0,scale:1.5,duration:250,onComplete:()=>c.destroy()});
    }
    async done(){
      this.running=false;kit.state.phase='l2-quiz';
      this.bubs.forEach(b=>{this.tweens.add({targets:b,alpha:0,duration:300,onComplete:()=>b.destroy()});});this.bubs=[];
      kit.toast('一圈：3 NADH + 1 FADH₂ + 1 GTP + 2 CO₂','1 vòng: 3 NADH + 1 FADH₂ + 1 GTP + 2 CO₂','good',2600);
      await new Promise(r=>this.time.delayedCall(1700,r));
      const a=await kit.quiz({id:'fad-one-turn',zh:'一圈循環做出幾個 FADH₂？',vi:'Một vòng tạo mấy FADH₂?',points:6,
        options:[{zh:'1 個',vi:'1 FADH₂',correct:true},{zh:'3 個',vi:'3 FADH₂'},{zh:'2 個',vi:'2 FADH₂'}],
        explainZh:'一圈只有 1 個 FADH₂。3 個的是 NADH。',explainVi:'Một vòng chỉ có 1 FADH₂. 3 là số NADH.'});
      if(a)PTS.l2+=6;else WRONG.l2++;
      const b=await kit.quiz({id:'nadh-per-glucose',zh:'1 個葡萄糖，循環共做幾個 NADH？',vi:'1 glucose, chu trình tạo tổng mấy NADH?',points:6,
        options:[{zh:'6 個（轉兩圈）',vi:'6 NADH (2 vòng)',correct:true},{zh:'3 個',vi:'3 NADH'},{zh:'10 個',vi:'10 NADH'},{zh:'2 個',vi:'2 NADH'}],
        explainZh:'1 葡萄糖轉兩圈：3 × 2 = 6。10 個是整條路線合計。',explainVi:'1 glucose quay 2 vòng: 3 × 2 = 6. 10 là tổng cả đường đi.'});
      if(b)PTS.l2+=6;else WRONG.l2++;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：肝細胞抽用與回補 ====================== */
  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      this.oaa=3;this.OMAX=4;this.turns=0;this.ang=-Math.PI/2;this.DUR=30;this.sec=0;this.running=false;this.drains=0;this.stalledToast=false;
      kit.state.l3={oaa:3,turns:0};
      // 帳本
      box(this,W/2,62,680,84);
      this.ledTurn=txt(this,130,62,'轉了 0 圈',22,'#f5c542');
      this.ledSpeed=txt(this,360,62,'速度  快',22,'#49c96f');
      this.ledTime=txt(this,590,62,'剩 '+this.DUR+' 秒',22,'#f2f8fa');
      // 小環
      const RX=300,RY=330,RR=125;this.RX=RX;this.RY=RY;this.RR=RR;
      this.add.circle(RX,RY,RR).setStrokeStyle(8,C.line);
      for(let i=0;i<6;i++){const a=-Math.PI/2+i*Math.PI/3;this.add.circle(RX+RR*Math.cos(a),RY+RR*Math.sin(a),16,C.hi).setStrokeStyle(3,0xffffff,.4);}
      this.mark=this.add.circle(RX,RY-RR,28,C.good).setStrokeStyle(5,0xffffff,.8);
      this.mid=txt(this,RX,RY,'檸檬酸\n循環',22,'#9bc0cc');
      // 肝細胞抽用
      box(this,620,330,170,200,C.hi,C.bad);
      txt(this,620,262,'肝細胞',24,'#f2f8fa');txt(this,620,300,'Tế bào gan',14,'#9bc0cc');txt(this,620,352,'拿走做\n胺基酸',20,'#f25c54');
      // 草醯乙酸存量
      txt(this,W/2,545,'草醯乙酸  Oxaloacetate',20,'#9bc0cc');
      this.dots=[];for(let i=0;i<this.OMAX;i++)this.dots.push(this.add.circle(W/2+(i-1.5)*96,615,36).setStrokeStyle(4,0xffffff,.55));
      this.drawDots();
      // 回補鈕（位置打亂）
      const defs=[
        {k:'fix',zh:'丙酮酸\n→ 草醯乙酸',vi:'Pyruvate → OAA',fill:C.glc},
        {k:'acoa',zh:'多給\n乙醯CoA',vi:'Thêm acetyl-CoA',fill:C.atp},
        {k:'nad',zh:'多給\nNAD⁺',vi:'Thêm NAD⁺',fill:C.o2}];
      const order=kit.shuffle(defs);
      this.btns=order.map((d,i)=>{
        const b=button(this,130+i*230,830,220,150,d.fill,d.zh,22,()=>this.press(d.k),'#10222a');
        b.add(txt(this,0,52,d.vi,14,'#10222a'));b.t.y=-18;b.key=d.k;return b;});
      kit.state.l3.fixAt=order.findIndex(d=>d.k==='fix');
      kit.hud('肝細胞一直拿走中間物。','Tế bào gan liên tục lấy chất trung gian.');
      if(qs.get('level')==='3')kit.log({skip:3});
      kit.modal({zh:'關卡 3：肝細胞',vi:'Màn 3: Tế bào gan',html:`
        <p>肝細胞拿中間物做胺基酸。<span class="vn">Tế bào gan lấy chất trung gian tạo axit amin.</span></p>
        <p>草醯乙酸會一個一個變少。<span class="vn">Oxaloacetate giảm dần.</span></p>
        <p>選對的方法，把它補回來！<span class="vn">Chọn cách bổ sung đúng!</span></p>
        <p>草醯乙酸要保持 1 個以上。<span class="vn">Giữ oxaloacetate từ 1 trở lên.</span></p>`,
        buttons:[{zh:'開始 30 秒',vi:'Bắt đầu 30 giây',primary:true,onClick:()=>this.go()}]});
    }
    drawDots(){this.dots.forEach((d,i)=>d.setFillStyle(i<this.oaa?C.glc:0x23404b));kit.state.l3.oaa=this.oaa;}
    speed(){return Math.min(this.oaa,3)/3;}
    go(){
      this.running=true;kit.state.phase='l3-play';
      this.tick=this.time.addEvent({delay:1000,loop:true,callback:()=>{
        this.sec++;this.ledTime.setText('剩 '+(this.DUR-this.sec)+' 秒');if(this.sec>=this.DUR)this.end();}});
      this.drain=this.time.addEvent({delay:3000,startAt:500,loop:true,callback:()=>this.pull()});
    }
    pull(){
      if(!this.running)return;
      this.drains++;
      // 胺基酸小球飛向肝細胞
      const a=this.RX+this.RR*Math.cos(Math.PI/6),b=this.RY+this.RR*Math.sin(Math.PI/6);
      const t=txt(this,a,b,'胺基酸',16,'#f25c54');
      this.tweens.add({targets:t,x:540,y:330,alpha:0,duration:900,onComplete:()=>t.destroy()});
      if(this.oaa>0){this.oaa--;this.drawDots();
        if(this.drains<=2)kit.toast('肝細胞拿走中間物了！','Tế bào gan đã lấy chất trung gian!','bad',1500);
        kit.log({l3:'pull',oaa:this.oaa});}
    }
    press(k){
      if(!this.running||kit.modalOpen())return;
      if(k==='fix'){
        if(this.oaa>=this.OMAX){kit.toast('草醯乙酸已經夠了。','Oxaloacetate đã đủ.','',1000);return;}
        this.oaa++;this.drawDots();kit.sfx('coin');floatUp(this,360,560,'+1 草醯乙酸','#49c96f');
        kit.log({l3:'fix',oaa:this.oaa});
        if(!this.fixToast){this.fixToast=true;kit.toast('回補反應：丙酮酸 → 草醯乙酸','Phản ứng bổ sung: pyruvate → oxaloacetate','good',1800);}
      }else{
        WRONG.l3++;kit.log({l3:'wrong',k});
        if(k==='acoa')kit.toast('乙醯CoA 要接在草醯乙酸上。','Acetyl-CoA nối vào oxaloacetate.','bad',1900);
        else kit.toast('NAD⁺ 是收電子的，不是補草醯乙酸。','NAD⁺ nhận electron, không bổ sung oxaloacetate.','bad',1900);
      }
    }
    update(t,dt){
      if(!this.running)return;
      const sp=this.speed(),s=dt/1000;
      this.ang+=sp*s*Math.PI*2/2.5;
      this.turns+=sp*s/2.5;
      this.mark.x=this.RX+this.RR*Math.cos(this.ang);this.mark.y=this.RY+this.RR*Math.sin(this.ang);
      this.mark.setFillStyle(sp>=1?C.good:sp>0?C.atp:C.bad);
      this.ledTurn.setText('轉了 '+Math.floor(this.turns)+' 圈');
      this.ledSpeed.setText('速度  '+(sp>=1?'快':sp>0?'慢':'停了！')).setColor(sp>=1?'#49c96f':sp>0?'#f5c542':'#f25c54');
      if(sp===0&&!this.stalledToast){this.stalledToast=true;kit.toast('循環停了！快回補！','Chu trình dừng! Bổ sung ngay!','bad',1600);}
      if(sp>0)this.stalledToast=false;
      kit.state.l3.turns=Math.round(this.turns*100)/100;
    }
    async end(){
      this.running=false;this.tick.remove();this.drain.remove();kit.state.phase='l3-quiz';
      const pts=Math.round(Math.min(1,this.turns/10)*21);PTS.l3+=pts;kit.addScore(pts);
      kit.toast(`循環轉了 ${Math.floor(this.turns)} 圈 +${pts} 分`,`Chu trình quay ${Math.floor(this.turns)} vòng +${pts} điểm`,'good',1800);
      await new Promise(r=>this.time.delayedCall(1700,r));
      const a=await kit.quiz({id:'drain-effect',zh:'中間物一直被拿走，循環會怎樣？',vi:'Chất trung gian bị lấy mãi, chu trình sẽ ra sao?',points:6,
        options:[{zh:'越轉越慢',vi:'Càng quay càng chậm',correct:true},{zh:'照常轉',vi:'Vẫn quay bình thường'},{zh:'轉得更快',vi:'Quay nhanh hơn'}],
        explainZh:'草醯乙酸變少，乙醯CoA 沒有地方接，循環就慢下來。',explainVi:'Oxaloacetate ít đi, acetyl-CoA không có chỗ nối nên chu trình chậm lại.'});
      if(a)PTS.l3+=6;else WRONG.l3++;
      const b=await kit.quiz({id:'fix-way',zh:'怎麼補救？',vi:'Bổ sung thế nào?',points:6,
        options:[{zh:'丙酮酸 → 草醯乙酸',vi:'Pyruvate → oxaloacetate',correct:true},{zh:'多給乙醯CoA',vi:'Thêm acetyl-CoA'},{zh:'多給 NAD⁺',vi:'Thêm NAD⁺'}],
        explainZh:'這叫回補反應：把草醯乙酸補回來。',explainVi:'Đây là phản ứng bổ sung: bù lại oxaloacetate.'});
      if(b)PTS.l3+=6;else WRONG.l3++;
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:WRONG.l1+WRONG.l2+WRONG.l3,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'乙醯CoA 2C ＋ 草醯乙酸 4C → 檸檬酸 6C',vi:'Acetyl-CoA 2C + oxaloacetate 4C → citrate 6C'},
        {zh:'一圈：3 NADH ＋ 1 FADH₂ ＋ 1 GTP ＋ 2 CO₂',vi:'Một vòng: 3 NADH + 1 FADH₂ + 1 GTP + 2 CO₂'},
        {zh:'草醯乙酸會再生，所以叫循環',vi:'Oxaloacetate tái tạo nên gọi là chu trình'},
        {zh:'中間物被拿走：丙酮酸 → 草醯乙酸 補回',vi:'Bị lấy mất chất trung gian: pyruvate → oxaloacetate bù lại'}]});
    }
  }

  return [L1,L2,L3];
  }
  kit.start(defineScenes);
})();
