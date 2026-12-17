/* 第 13 週 · 糖解生產線（Glycolysis Factory）
   內容依據：site/vi-a2/w13.html 投影片
   - 投資期（前 5 步）花 2 ATP；六碳裂成兩個三碳 → 收穫期每步 ×2；收穫期做 4 ATP + 2 NADH；淨 2 ATP + 2 NADH
   - 三個調控點：己糖激酶(第1步)、PFK-1(第3步，最重要的閥門，ATP 多就抑制)、丙酮酸激酶(第10步)
   - 丙酮酸三條去路：有氧→乙醯CoA；缺氧(動物)→乳酸；缺氧(酵母)→乙醇+CO₂
   - 發酵的目的是再生 NAD⁺，不是為了產能；乳酸發酵不產 CO₂
   配分：關卡1 34 分、關卡2 32 分、關卡3 34 分，共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:13,gameId:'w13_game',gameName:'遊戲：糖解生產線',
    titleZh:'第 13 週 · 糖解生產線',titleVi:'Tuần 13 · Dây chuyền đường phân',width:720,height:960});
  const W=720,H=960;
  const F='"Noto Sans TC","Microsoft JhengHei","PingFang TC","Be Vietnam Pro",sans-serif';
  const C={atp:0xf5c542,nadh:0xb886f7,nad:0x7dd3fc,glc:0x49c96f,c3:0x34b3c2,pyr:0xe56b3c,bad:0xf25c54,good:0x49c96f,
    panel:0x13323e,hi:0x1a4252,line:0x27586b,p:0xff9f43};
  const PTS={l1:0,l2:0,l3:0};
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
  function hexagon(s,x,y,r,fill,label,sub){
    const c=s.add.container(x,y);const g=s.add.graphics();
    const pts=[];for(let i=0;i<6;i++){const a=Math.PI/3*i+Math.PI/6;pts.push({x:Math.cos(a)*r,y:Math.sin(a)*r});}
    g.fillStyle(fill,1);g.fillPoints(pts,true);g.lineStyle(4,0xffffff,.6);g.strokePoints(pts,true);
    c.add(g);c.add(txt(s,0,-10,label,Math.round(r*.32),'#10222a'));if(sub)c.add(txt(s,0,r*.32,sub,Math.round(r*.2),'#10222a'));
    return c;
  }
  /* 拖曳 + 點一下 都可以：onDrop(pointer, movedDistance) */
  function grabbable(s,cont,onDrop){
    cont.hit.setInteractive({useHandCursor:true});
    cont.hit.on('pointerdown',p=>{if(cont.locked||kit.modalOpen())return;s._held={cont,x0:cont.x,y0:cont.y,px:p.x,py:p.y};cont.setDepth(50);});
    if(!s._grabInit){
      s._grabInit=true;
      s.input.on('pointermove',p=>{const h=s._held;if(h){h.cont.x=h.x0+(p.x-h.px);h.cont.y=h.y0+(p.y-h.py);}});
      s.input.on('pointerup',p=>{const h=s._held;if(!h)return;s._held=null;
        const moved=Math.hypot(p.x-h.px,p.y-h.py);h.cont.drop(p,moved,h);});
    }
    cont.drop=(p,moved,h)=>onDrop(p,moved,h);
  }
  function floatUp(s,x,y,str,color){const t=txt(s,x,y,str,30,color||'#f5c542');s.tweens.add({targets:t,y:y-70,alpha:0,duration:900,onComplete:()=>t.destroy()});}

  function defineScenes(){
  /* ====================== 關卡 1：投資期與收穫期 ====================== */
  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      this.spent=0;this.made=0;this.nadh=0;this.collected=0;
      // 帳本
      box(this,W/2,80,680,120);
      txt(this,W/2,36,'能量帳本  Sổ năng lượng',20,'#9bc0cc');
      this.ledSpent=txt(this,130,92,'花掉 ATP\n0',24,'#f25c54');
      this.ledMade=txt(this,360,92,'做出 ATP\n0',24,'#f5c542');
      this.ledNadh=txt(this,590,92,'做出 NADH\n0',24,'#b886f7');
      // 生產線
      this.add.rectangle(W/2,560,700,14,0x27586b);
      txt(this,120,600,'投資期  GĐ đầu tư',18,'#9bc0cc');txt(this,600,600,'收穫期  GĐ thu hồi',18,'#9bc0cc');
      this.glc=hexagon(this,W/2,330,105,C.glc,'葡萄糖','Glucose · 6C');
      this.slots=[this.add.circle(W/2-95,240,22).setStrokeStyle(3,0xff9f43),this.add.circle(W/2+95,240,22).setStrokeStyle(3,0xff9f43)];
      this.slots.forEach(sl=>this.tweens.add({targets:sl,alpha:.3,yoyo:true,repeat:-1,duration:600}));
      // 錢包
      box(this,W/2,830,680,170,C.hi);
      txt(this,W/2,768,'你的 ATP 錢包  Ví ATP',18,'#9bc0cc');
      this.coins=[];
      [W/2-110,W/2+110].forEach((x,i)=>{
        const c=token(this,x,845,'ATP',C.atp,42);this.coins.push(c);
        this.tweens.add({targets:c,scale:1.08,yoyo:true,repeat:-1,duration:500+i*80});
        grabbable(this,c,(p,moved,h)=>{
          const near=Math.hypot(c.x-this.glc.x,c.y-this.glc.y)<170;
          if(moved<12||near)this.invest(c);else this.tweens.add({targets:c,x:h.x0,y:h.y0,duration:200});
        });
      });
      kit.hud('拖曳（或點）ATP 到葡萄糖上。','Kéo (hoặc chạm) ATP lên glucose.');
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      kit.modal({zh:'糖解生產線',vi:'Dây chuyền đường phân',html:`
        <p>你是細胞工廠的廠長。<span class="vn">Bạn là quản đốc nhà máy tế bào.</span></p>
        <ul><li>關卡 1：花 ATP、賺 ATP<span class="vn">Màn 1: Tiêu ATP, thu ATP</span></li>
        <li>關卡 2：控制 PFK-1 閥門<span class="vn">Màn 2: Điều khiển van PFK-1</span></li>
        <li>關卡 3：丙酮酸去哪裡？<span class="vn">Màn 3: Pyruvate đi đâu?</span></li></ul>
        <p>約 4 分鐘。<span class="vn">Khoảng 4 phút.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l1-invest';kit.sfx('tap');}}]});
    }
    refresh(){this.ledSpent.setText('花掉 ATP\n'+this.spent);this.ledMade.setText('做出 ATP\n'+this.made);this.ledNadh.setText('做出 NADH\n'+this.nadh);}
    invest(c){
      if(c.locked)return;c.locked=true;this.tweens.killTweensOf(c);
      const slot=this.slots[this.spent];this.spent++;
      this.tweens.add({targets:c,x:slot.x,y:slot.y,scale:.55,duration:350,ease:'Cubic.easeOut',onComplete:()=>{
        c.destroy();this.tweens.killTweensOf(slot);slot.setAlpha(1).setFillStyle(C.p);
        this.glc.add(txt(this,slot.x-this.glc.x,slot.y-this.glc.y,'P',22,'#10222a'));
        this.children.bringToTop(this.glc);
      }});
      kit.sfx('coin');kit.addScore(3);PTS.l1+=3;this.refresh();
      kit.log({l1:'invest',n:this.spent});
      if(this.spent===2)this.time.delayedCall(700,()=>this.split());
      else kit.toast('花掉 1 個 ATP！','Tốn 1 ATP!','good',1000);
    }
    split(){
      kit.state.phase='l1-split';
      kit.hud('六碳裂成兩個三碳！之後每步 ×2。','6C tách thành hai 3C! Mỗi bước sau ×2.');
      this.slots.forEach(sl=>sl.destroy());
      this.tweens.add({targets:this.glc,angle:{from:-6,to:6},yoyo:true,repeat:4,duration:70,onComplete:()=>{
        this.glc.destroy();
        const x2=txt(this,W/2,330,'×2',90,'#f5c542');this.tweens.add({targets:x2,scale:1.5,alpha:0,duration:1300,onComplete:()=>x2.destroy()});
        kit.sfx('pop');
        this.c3=[0,1].map(i=>{const h=hexagon(this,W/2,330,64,C.c3,'3C','三碳');
          this.tweens.add({targets:h,x:i?520:200,y:420,duration:600,ease:'Back.easeOut'});return h;});
        this.time.delayedCall(900,()=>this.payoff());
      }});
    }
    payoff(){
      kit.state.phase='l1-payoff';
      kit.hud('收穫期：點泡泡，收產物！','GĐ thu hồi: chạm bong bóng để thu sản phẩm!');
      const kinds=['ATP','ATP','NADH'];
      this.bubbles=[];
      this.c3.forEach((h,i)=>{
        kinds.forEach((k,j)=>{
          const bx=h.x+(j-1)*82,by=h.y-150-(j%2)*40;
          const b=token(this,h.x,h.y,k,k==='ATP'?C.atp:C.nadh,36);b.setScale(.2);this.bubbles.push(b);
          this.tweens.add({targets:b,x:bx,y:by,scale:1,duration:450,delay:j*150+i*300,ease:'Back.easeOut',onComplete:()=>{
            this.tweens.add({targets:b,y:by-10,yoyo:true,repeat:-1,duration:700+j*90});}});
          b.hit.setInteractive({useHandCursor:true});
          b.hit.on('pointerdown',()=>{if(b.locked||kit.modalOpen())return;b.locked=true;this.collect(b,k);});
        });
      });
    }
    collect(b,k){
      this.tweens.killTweensOf(b);
      const tx=k==='ATP'?360:590;
      this.tweens.add({targets:b,x:tx,y:92,scale:.3,duration:420,ease:'Cubic.easeIn',onComplete:()=>b.destroy()});
      if(k==='ATP')this.made++;else this.nadh++;
      kit.sfx('coin');kit.addScore(3);PTS.l1+=3;this.collected++;this.refresh();
      if(this.collected===6){
        this.c3.forEach(h=>{this.tweens.add({targets:h,alpha:0,duration:300});
          const p=token(this,h.x,h.y,'丙酮酸',C.pyr,52,'Pyruvate 3C');p.setScale(.3);
          this.tweens.add({targets:p,scale:1,duration:400,delay:300,ease:'Back.easeOut'});});
        kit.hud('做出 4 ATP + 2 NADH，得到 2 個丙酮酸。','Tạo 4 ATP + 2 NADH, được 2 pyruvate.');
        this.time.delayedCall(1300,()=>this.netQuiz());
      }
    }
    async netQuiz(){
      kit.state.phase='l1-quiz';
      const ok=await kit.quiz({id:'net-atp',zh:'花 2 個，做 4 個。淨產幾個 ATP？',vi:'Tốn 2, tạo 4. Ròng mấy ATP?',points:10,
        options:[{zh:'2 個',vi:'2 ATP',correct:true},{zh:'4 個',vi:'4 ATP'},{zh:'1 個（忘了 ×2）',vi:'1 ATP (quên ×2)'},{zh:'6 個',vi:'6 ATP'}],
        explainZh:'淨：產 4 − 花 2 = 2 ATP + 2 NADH。',explainVi:'Ròng: 4 − 2 = 2 ATP + 2 NADH.'});
      if(ok)PTS.l1+=10;
      this.scene.start('L2');
    }
  }

  /* ====================== 關卡 2：PFK-1 閥門 ====================== */
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      this.atp=62;this.open=true;this.goodSec=0;this.sec=0;this.running=false;this.mode=0;this.balls=[];
      this.DUR=30;
      // 管線
      this.add.rectangle(W/2,520,90,760,0x0f2a34).setStrokeStyle(3,C.line);
      txt(this,W/2,150,'葡萄糖 ↓  Glucose',18,'#9bc0cc');
      txt(this,W/2,905,'→ ATP',22,'#f5c542');
      // 閥門
      this.valve=this.add.rectangle(W/2,500,200,84,C.good).setStrokeStyle(4,0xffffff,.7).setInteractive({useHandCursor:true});
      this.valveTxt=txt(this,W/2,500,'PFK-1 開\nMở',22,'#10222a').setDepth(11);this.valve.setDepth(10);
      txt(this,W/2+170,500,'第 3 步\nBước 3',16,'#9bc0cc');
      this.valve.on('pointerdown',()=>{if(!this.running||kit.modalOpen())return;this.open=!this.open;kit.sfx('tap');this.drawValve();kit.log({l2:'valve',open:this.open,atp:Math.round(this.atp)});});
      this.inhib=txt(this,W/2,420,'ATP 多 → 抑制！',20,'#f25c54').setAlpha(0);
      // ATP 表
      box(this,95,520,110,640,C.panel);
      txt(this,95,180,'ATP\n能量表',18,'#f5c542');
      this.meterBg=this.add.rectangle(95,540,56,560,0x0d232c).setStrokeStyle(2,C.line);
      this.add.rectangle(95,540-280+560*0.3,56,2,0xf25c54);// 70 線
      this.add.rectangle(95,540-280+560*0.6,56,2,0x49c96f);// 40 線
      this.meter=this.add.rectangle(95,820,56,10,C.atp).setOrigin(.5,1);
      this.meterTxt=txt(this,95,845,'50',20,'#f5c542');
      txt(this,95,540-280+560*0.3-14,'多',14,'#f25c54');txt(this,95,540-280+560*0.6+14,'少',14,'#49c96f');
      // 需求卡
      box(this,625,330,150,190,C.hi);
      this.demandIcon=txt(this,625,290,'🏃',52);
      this.demandTxt=txt(this,625,375,'',18);
      this.timerTxt=txt(this,625,650,'',26,'#f2f8fa');
      txt(this,625,610,'剩下 Còn',16,'#9bc0cc');
      this.okTxt=txt(this,625,760,'',18,'#49c96f');
      this.drawValve();this.setDemand(0);
      kit.hud('ATP 多就關閥門，ATP 少就打開。','ATP nhiều thì đóng van, ATP ít thì mở.');
      kit.modal({zh:'關卡 2：PFK-1 閥門',vi:'Màn 2: Van PFK-1',html:`
        <p>PFK-1 是糖解最重要的閥門。<span class="vn">PFK-1 là van quan trọng nhất.</span></p>
        <p>ATP 多就抑制它。<span class="vn">Nhiều ATP thì ức chế nó.</span></p>
        <p>你是 ATP 訊號：<b>點閥門</b>開或關。<span class="vn">Bạn là tín hiệu ATP: chạm van để mở/đóng.</span></p>
        <p>跑步用很多 ATP；休息用很少。<span class="vn">Chạy bộ dùng nhiều ATP; nghỉ dùng ít.</span></p>`,
        buttons:[{zh:'開始 30 秒',vi:'Bắt đầu 30 giây',primary:true,onClick:()=>this.go()}]});
    }
    setDemand(i){
      this.mode=i;
      this.demandIcon.setText(i?'😴':'🏃');
      this.demandTxt.setText(i?'休息\nNghỉ ngơi\n用很少 ATP':'跑步\nChạy bộ\n用很多 ATP');
    }
    drawValve(){
      this.valve.setFillStyle(this.open?C.good:C.bad);
      this.valveTxt.setText(this.open?'PFK-1 開\nMở':'PFK-1 關\nĐóng');
    }
    go(){
      this.running=true;kit.state.phase='l2-play';
      this.spawnEv=this.time.addEvent({delay:350,loop:true,callback:()=>{
        if(!this.open)return;
        const b=this.add.circle(W/2+Phaser.Math.Between(-18,18),170,14,C.glc).setStrokeStyle(2,0xffffff,.6);this.balls.push(b);
      }});
      this.tick=this.time.addEvent({delay:1000,loop:true,callback:()=>this.second()});
      // 需求順序：跑步→休息→跑步→休息→跑步（每 6 秒）
      this.second(true);
    }
    second(first){
      if(!first)this.sec++;
      const left=this.DUR-this.sec;this.timerTxt.setText(left+' 秒');
      this.setDemand(Math.floor(this.sec/6)%2);
      if(!first){
        const a=this.atp,ok=(a>70&&!this.open)||(a<40&&this.open)||(a>=40&&a<=70);
        if(ok)this.goodSec++;
        this.okTxt.setText('做對 '+this.goodSec+' 秒\nĐúng '+this.goodSec+' s');
        if(a>80&&this.open)kit.toast('ATP 太多了！關掉 PFK-1','Quá nhiều ATP! Đóng PFK-1','bad',1200);
        else if(a<25&&!this.open)kit.toast('ATP 不夠！打開 PFK-1','Thiếu ATP! Mở PFK-1','bad',1200);
      }
      if(left<=0)this.end();
    }
    update(t,dt){
      if(!this.running)return;
      const s=dt/1000;
      this.atp-=(this.mode?3:13)*s;
      for(let i=this.balls.length-1;i>=0;i--){
        const b=this.balls[i];
        const stop=!this.open&&b.y<458&&b.y>440;
        if(!stop)b.y+=260*s;
        if(b.y>880){b.destroy();this.balls.splice(i,1);this.atp+=5.5;}
      }
      this.atp=Phaser.Math.Clamp(this.atp,0,100);
      this.meter.height=5.6*this.atp;this.meterTxt.setText(Math.round(this.atp));
      this.meter.setFillStyle(this.atp>70?C.bad:this.atp<40?C.good:C.atp);
      this.inhib.setAlpha(this.atp>70?1:0);
      kit.state.atp=Math.round(this.atp);kit.state.valveOpen=this.open;
    }
    async end(){
      this.running=false;this.spawnEv.remove();this.tick.remove();kit.state.phase='l2-quiz';
      const pts=Math.round(this.goodSec/this.DUR*22);PTS.l2+=pts;kit.addScore(pts);
      kit.toast(`閥門控制 +${pts} 分`,`Điều khiển van +${pts} điểm`,'good',1500);
      const a=await kit.quiz({id:'pfk-atp',zh:'ATP 很多時，PFK-1 會怎樣？',vi:'Khi nhiều ATP, PFK-1 thế nào?',points:5,
        options:[{zh:'被抑制',vi:'Bị ức chế',correct:true},{zh:'被活化',vi:'Được hoạt hóa'},{zh:'沒有改變',vi:'Không đổi'}],
        explainZh:'能量夠了，不用再燒糖。這是回饋抑制。',explainVi:'Đủ năng lượng thì không đốt đường nữa. Ức chế ngược.'});
      if(a)PTS.l2+=5;
      const b=await kit.quiz({id:'pfk-main',zh:'糖解最重要的閥門是哪一個？',vi:'Van quan trọng nhất của đường phân?',points:5,
        options:[{zh:'PFK-1（第 3 步）',vi:'PFK-1 (bước 3)',correct:true},{zh:'己糖激酶（第 1 步）',vi:'Hexokinase (bước 1)'},{zh:'丙酮酸激酶（第 10 步）',vi:'Pyruvate kinase (bước 10)'}],
        explainZh:'三個調控點裡，PFK-1 最重要。',explainVi:'Trong 3 điểm điều hòa, PFK-1 quan trọng nhất.'});
      if(b)PTS.l2+=5;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：丙酮酸分流 + NAD⁺ ====================== */
  const CONDS=[
    {k:'aer',zh:'有氧',vi:'Có O₂',icon:'🫁',color:0x1f6f8b,bin:0},
    {k:'mus',zh:'缺氧・肌肉',vi:'Thiếu O₂ · cơ (động vật)',icon:'💪',color:0x8b3a1f,bin:1},
    {k:'yst',zh:'缺氧・酵母',vi:'Thiếu O₂ · nấm men',icon:'🍞',color:0x6b4f8b,bin:2}];
  const BINS=[{zh:'乙醯CoA',vi:'Acetyl-CoA',sub:'進循環 vào chu trình'},{zh:'乳酸',vi:'Lactate',sub:''},{zh:'乙醇 + CO₂',vi:'Ethanol + CO₂',sub:''}];
  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      this.N=12;this.idx=0;this.correct=0;this.nad=4;this.NADMAX=6;this.cur=null;this.busy=false;
      // 條件順序：每 4 顆換一次，三種都出現
      const order=kit.shuffle([0,1,2]);this.condSeq=[];order.forEach(o=>{for(let i=0;i<4;i++)this.condSeq.push(o);});
      // 條件看板
      this.condBox=this.add.rectangle(W/2-50,70,560,110,0x1f6f8b).setStrokeStyle(3,0xffffff,.5);
      this.condIcon=txt(this,W/2-280,70,'',50);
      this.condTxt=txt(this,W/2-30,70,'',30);
      // NAD+ 表
      box(this,660,330,90,420,C.panel);
      txt(this,660,145,'NAD⁺',22,'#7dd3fc');
      this.nadDots=[];for(let i=0;i<this.NADMAX;i++)this.nadDots.push(this.add.circle(660,500-i*58,22,C.nad).setStrokeStyle(2,0xffffff,.5));
      txt(this,660,560,'糖解\n需要它',14,'#9bc0cc');
      // 糖解入口與閘門
      txt(this,300,165,'葡萄糖 → 糖解 →',18,'#9bc0cc');
      this.gate=this.add.circle(300,520,62).setStrokeStyle(4,0xf5c542,.8);
      this.gateTimer=this.add.graphics();
      // 收集桶
      this.bins=BINS.map((b,i)=>{
        const x=130+i*230,y=790;
        const r=this.add.rectangle(x,y,210,190,C.hi).setStrokeStyle(4,C.line).setInteractive({useHandCursor:true});
        txt(this,x,y-40,b.zh,30);txt(this,x,y+5,b.vi,18,'#9bc0cc');if(b.sub)txt(this,x,y+40,b.sub,14,'#9bc0cc');
        r.on('pointerdown',()=>this.route(i));return r;
      });
      this.score=txt(this,300,660,'',20,'#9bc0cc');
      kit.hud('看條件，點正確的桶子。','Xem điều kiện, chạm đúng thùng.');
      kit.modal({zh:'關卡 3：丙酮酸去哪裡？',vi:'Màn 3: Pyruvate đi đâu?',html:`
        <ul><li>有氧 → 乙醯CoA<span class="vn">Có O₂ → acetyl-CoA</span></li>
        <li>缺氧（動物）→ 乳酸<span class="vn">Thiếu O₂ (động vật) → lactate</span></li>
        <li>缺氧（酵母）→ 乙醇 + CO₂<span class="vn">Thiếu O₂ (nấm men) → ethanol + CO₂</span></li></ul>
        <p>每做一個丙酮酸，用掉 1 個 NAD⁺。<span class="vn">Mỗi pyruvate tốn 1 NAD⁺.</span></p>
        <p>送對桶子，NAD⁺ 才會回來！<span class="vn">Đúng thùng thì NAD⁺ mới quay lại!</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l3-play';this.next();}}]});
    }
    drawNad(){this.nadDots.forEach((d,i)=>d.setFillStyle(i<this.nad?C.nad:0x23404b));kit.state.nad=this.nad;}
    setCond(c){const d=CONDS[c];this.cond=c;this.condBox.setFillStyle(d.color);this.condIcon.setText(d.icon);this.condTxt.setText(d.zh+'\n'+d.vi);this.condTxt.setFontSize(d.vi.length>14?24:28);}
    next(){
      this.drawNad();
      if(this.idx>=this.N){this.end();return;}
      const c=this.condSeq[this.idx];
      if(c!==this.cond){this.setCond(c);kit.toast('條件改變！','Điều kiện thay đổi!','',1100);this.tweens.add({targets:this.condBox,scaleX:1.05,scaleY:1.1,yoyo:true,duration:150,repeat:1});}
      if(this.nad<=0){
        kit.state.phase='l3-stall';
        kit.toast('NAD⁺ 用完，糖解停止！','Hết NAD⁺, đường phân dừng!','bad',1800);
        this.time.delayedCall(1900,()=>{this.nad=2;kit.state.phase='l3-play';this.next();});return;
      }
      this.nad--;this.drawNad();
      const p=token(this,300,190,'丙酮酸',C.pyr,46,'Pyruvate');p.setScale(.4);this.cur=p;this.busy=false;
      kit.state.current={idx:this.idx,cond:CONDS[c].k,answer:CONDS[c].bin};
      const fall=Math.max(2600,4200-this.idx*130);
      this.tweens.add({targets:p,y:520,scale:1,duration:700,ease:'Cubic.easeOut'});
      this.limit=this.time.now+700+fall;this.limitDur=fall;
      this.timeout=this.time.delayedCall(700+fall,()=>{if(this.cur===p&&!this.busy)this.miss();});
    }
    update(){
      this.gateTimer.clear();
      if(this.cur&&!this.busy&&this.limit){
        const f=Phaser.Math.Clamp((this.limit-this.time.now)/this.limitDur,0,1);
        this.gateTimer.lineStyle(8,f>.35?0x49c96f:0xf25c54,1);
        this.gateTimer.beginPath();this.gateTimer.arc(300,520,74,-Math.PI/2,-Math.PI/2+Math.PI*2*f,false);this.gateTimer.strokePath();
      }
    }
    route(i){
      if(!this.cur||this.busy||kit.modalOpen())return;
      this.busy=true;this.timeout&&this.timeout.remove();
      const p=this.cur,want=CONDS[this.cond].bin,ok=i===want,bin=this.bins[i];
      this.tweens.add({targets:p,x:bin.x,y:bin.y-20,scale:.5,duration:380,ease:'Cubic.easeIn',onComplete:()=>{
        p.destroy();
        if(ok){
          this.correct++;PTS.l3+=2;kit.addScore(2);
          this.nad=Math.min(this.NADMAX,this.nad+1);floatUp(this,660,140,'+NAD⁺','#7dd3fc');
          if(i===2)this.co2(bin.x,bin.y);
          if(i===0)kit.toast('對！NADH 交給粒線體。','Đúng! NADH vào ty thể.','good',1100);
          else if(i===1)kit.toast('對！乳酸發酵不產 CO₂。','Đúng! Lên men lactate không tạo CO₂.','good',1100);
          else kit.toast('對！CO₂ 讓麵包膨脹。','Đúng! CO₂ làm bánh mì nở.','good',1100);
        }else{
          const d=CONDS[this.cond];
          kit.toast(`${d.zh} → ${BINS[want].zh}`,`${d.vi} → ${BINS[want].vi}`,'bad',1700);
          this.tweens.add({targets:this.bins[want],alpha:.3,yoyo:true,repeat:2,duration:150});
        }
        kit.log({l3:this.idx,cond:CONDS[this.cond].k,pick:i,ok});
        this.score.setText(`答對 ${this.correct} / ${this.idx+1}`);
        this.idx++;this.cur=null;this.time.delayedCall(ok?450:1100,()=>this.next());
      }});
    }
    miss(){
      this.busy=true;const p=this.cur;
      kit.toast('太慢了！丙酮酸堆積。','Chậm quá! Pyruvate ứ đọng.','bad',1300);
      kit.log({l3:this.idx,miss:true});
      this.tweens.add({targets:p,alpha:0,duration:300,onComplete:()=>p.destroy()});
      this.idx++;this.cur=null;this.score.setText(`答對 ${this.correct} / ${this.idx}`);
      this.time.delayedCall(900,()=>this.next());
    }
    co2(x,y){for(let i=0;i<5;i++){const b=txt(this,x+Phaser.Math.Between(-60,60),y,'CO₂',16,'#e0f2fe');
      this.tweens.add({targets:b,y:y-160-Math.random()*60,alpha:0,duration:1100+i*120,delay:i*90,onComplete:()=>b.destroy()});}}
    async end(){
      kit.state.phase='l3-quiz';this.cur=null;
      const ok=await kit.quiz({id:'ferment-goal',zh:'發酵的目的是什麼？',vi:'Mục đích của lên men là gì?',points:10,
        options:[{zh:'再生 NAD⁺',vi:'Tái tạo NAD⁺',correct:true},{zh:'做出很多 ATP',vi:'Tạo nhiều ATP'},{zh:'製造乳酸',vi:'Tạo lactate'}],
        explainZh:'把 NADH 變回 NAD⁺，糖解才能繼續。乳酸、酒只是副產物。',explainVi:'Đổi NADH thành NAD⁺ để đường phân tiếp tục. Lactate/rượu chỉ là phụ.'});
      if(ok)PTS.l3+=10;
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:this.N-this.correct,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'淨產：2 ATP + 2 NADH（別忘記 ×2）',vi:'Ròng: 2 ATP + 2 NADH (nhớ ×2)'},
        {zh:'PFK-1：ATP 多就被抑制',vi:'PFK-1: nhiều ATP thì bị ức chế'},
        {zh:'有氧→乙醯CoA；缺氧→乳酸或乙醇',vi:'Có O₂ → acetyl-CoA; thiếu O₂ → lactate/ethanol'},
        {zh:'發酵是為了再生 NAD⁺',vi:'Lên men để tái tạo NAD⁺'}]});
    }
  }

  return [L1,L2,L3];
  }
  kit.start(defineScenes);
})();
