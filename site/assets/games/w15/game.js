/* 第 15 週 · 質子水壩（Proton Dam）
   內容依據：site/vi-a2/w15.html 投影片
   - 電子接力：I/II → Q → III → cyt c → IV → O₂（變成水）
   - 只有 I、III、IV 泵質子；複合體 II 不泵 → FADH₂（從 II 進來）少經過一個泵 → ATP 比 NADH 少
   - 化學滲透：質子泵到膜間隙（蓄水）→ 流回時經 ATP 合成酶（水閘）→ 做 ATP；第 10 週鈉鉀幫浦「建立」梯度，這週 ATP 合成酶「用」梯度
   - 氰化物擋複合體 IV → 電子塞住 → 幾分鐘內死；解偶聯劑在膜上打洞 → 質子漏光 → 燒燃料但做不出 ATP → 發熱（DNP）
   - 大盤點（一個葡萄糖）：糖解 2 ATP + 2 NADH；丙酮酸→乙醯CoA 2 NADH；檸檬酸循環 6 NADH + 2 FADH₂ + 2 GTP；總計約 30–32 ATP
   配分：關卡1 35 分、關卡2 30 分、關卡3 35 分，共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:15,gameId:'w15_game',gameName:'遊戲：質子水壩',
    titleZh:'第 15 週 · 質子水壩',titleVi:'Tuần 15 · Đập proton',width:720,height:960});
  const W=720,H=960;
  const F='"Noto Sans TC","Microsoft JhengHei","PingFang TC","Be Vietnam Pro",sans-serif';
  const C={atp:0xf5c542,nadh:0xb886f7,nad:0x7dd3fc,glc:0x49c96f,c3:0x34b3c2,pyr:0xe56b3c,bad:0xf25c54,good:0x49c96f,
    panel:0x13323e,hi:0x1a4252,line:0x27586b,p:0xff9f43,e:0xfff176};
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
  function floatUp(s,x,y,str,color){const t=txt(s,x,y,str,30,color||'#f5c542');s.tweens.add({targets:t,y:y-70,alpha:0,duration:900,onComplete:()=>t.destroy()});}
  function dot(s,x,y,color,r){return s.add.circle(x,y,r||9,color==null?C.p:color).setStrokeStyle(2,0xffffff,.5);}

  function defineScenes(){
  /* ====================== 關卡 1：電子接力 ====================== */
  const PUMPERS={I:true,III:true,IV:true};
  const NODES={ // 位置
    I:{x:75,y:480,label:'I',color:C.c3},II:{x:185,y:480,label:'II',color:C.c3},
    Q:{x:295,y:480,label:'Q',color:C.p},III:{x:405,y:480,label:'III',color:C.c3},
    C:{x:515,y:395,label:'cyt c',color:C.pyr},IV:{x:625,y:480,label:'IV',color:C.c3},
    O2:{x:625,y:690,label:'O₂',color:C.nad}};
  const SEQ=[['I','Q','III','C','IV','O2'],['II','Q','III','C','IV','O2']];
  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      this.round=0;this.step=0;this.pumps=[0,0];this.stepBad=0;this.stepBadFlag=false;this.busy=false;this.dots=[];this.ring=null;
      // 區域
      this.add.rectangle(W/2,300,700,300,0x0f2a34).setStrokeStyle(2,C.line);
      this.add.rectangle(W/2,480,720,78,0x27586b,.85);
      this.add.rectangle(W/2,730,700,330,0x0d232c).setStrokeStyle(2,C.line);
      txt(this,110,180,'膜間隙',18,'#9bc0cc');txt(this,110,210,'Gian màng',14,'#9bc0cc');
      txt(this,110,860,'基質',18,'#9bc0cc');txt(this,110,890,'Chất nền',14,'#9bc0cc');
      // 帳本
      this.roundTxt=txt(this,W/2,45,'',22,'#f5c542');
      this.pumpTxt=txt(this,W/2,98,'',22,'#ff9f43');
      // 載體
      this.nodes={};
      Object.keys(NODES).forEach(id=>{
        const n=NODES[id];const t=token(this,n.x,n.y,n.label,n.color,id==='C'?42:44);
        t.hit.setInteractive({useHandCursor:true});
        t.hit.on('pointerdown',()=>this.tap(id));
        this.nodes[id]=t;
      });
      // 圖例
      dot(this,530,860,C.p,9);txt(this,640,860,'= H⁺ 質子',14,'#9bc0cc');
      this.startRound(0);
      kit.modal({zh:'關卡 1：電子接力',vi:'Màn 1: Tiếp sức electron',html:`
        <p>電子從 NADH 或 FADH₂ 進來。<span class="vn">Electron vào từ NADH hoặc FADH₂.</span></p>
        <p>順序：I/II → Q → III → cyt c → IV → O₂。<span class="vn">Thứ tự: I/II → Q → III → cyt c → IV → O₂.</span></p>
        <p>依序<b>點</b>每一站。<span class="vn">Chạm lần lượt từng trạm.</span></p>
        <p>看 H⁺ 跳到膜間隙。<span class="vn">Xem H⁺ nhảy lên khoảng gian màng.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l1-play';kit.sfx('tap');}}]});
    }
    startRound(r){
      this.round=r;this.step=0;this.stepBad=0;this.busy=false;this.pumps[r]=0;
      this.dots.forEach(d=>d.destroy());this.dots=[];if(this.src)this.src.destroy();if(this.water)this.water.destroy();
      const isN=r===0;
      this.src=token(this,isN?75:185,640,isN?'NADH':'FADH₂',isN?C.nadh:C.atp,50);
      this.tweens.add({targets:this.src,scale:1.08,yoyo:true,repeat:-1,duration:500});
      this.e=this.add.circle(this.src.x,this.src.y-60,17,C.e).setStrokeStyle(2,0xffffff,.7).setDepth(30);
      this.eTxt=txt(this,this.e.x,this.e.y,'e⁻',14,'#10222a').setDepth(31);
      this.roundTxt.setText(`第 ${r+1}/2 趟 · ${isN?'NADH':'FADH₂'} 進來`);
      this.pumpTxt.setText('泵 Bơm：0 次');
      kit.hud(isN?'電子從 NADH 進來。點第一站！':'電子從 FADH₂ 進來。點第一站！',isN?'Electron từ NADH vào. Chạm trạm đầu!':'Electron từ FADH₂ vào. Chạm trạm đầu!');
      kit.state.l1={round:r,step:0,pumps:this.pumps.slice()};
    }
    hintRing(id){
      if(this.ring){this.ring.destroy();this.ring=null;}
      if(!id)return;const n=NODES[id];
      this.ring=this.add.circle(n.x,n.y,58).setStrokeStyle(5,0xf5c542);
      this.tweens.add({targets:this.ring,alpha:.2,yoyo:true,repeat:-1,duration:350});
    }
    moveE(x,y,cb){
      this.tweens.add({targets:[this.e,this.eTxt],x:x,y:y,duration:450,ease:'Cubic.easeInOut',onComplete:cb});
    }
    tap(id){
      if(this.busy||kit.modalOpen()||kit.state.phase!=='l1-play')return;
      const want=SEQ[this.round][this.step];
      if(id!==want){
        this.busy=true;this.stepBad++;this.stepBadFlag=true;WRONG++;kit.sfx('bad');
        let zh,vi;
        if(this.step===0){
          zh=this.round===0?'NADH 的電子從複合體 I 進來。':'FADH₂ 的電子從複合體 II 進來。';
          vi=this.round===0?'Electron của NADH vào từ phức hợp I.':'Electron của FADH₂ vào từ phức hợp II.';
        }else{zh='順序：Q → III → cyt c → IV → O₂。';vi='Thứ tự: Q → III → cyt c → IV → O₂.';}
        kit.toast(zh,vi,'bad',2200);
        kit.log({l1:'wrong',round:this.round,step:this.step,tap:id});
        const t=this.nodes[id];this.tweens.add({targets:t,x:NODES[id].x+10,yoyo:true,repeat:3,duration:50,onComplete:()=>{t.x=NODES[id].x;this.busy=false;}});
        if(this.stepBad>=2)this.hintRing(want);
        return;
      }
      this.busy=true;this.hintRing(null);
      const n=NODES[id];
      kit.sfx('tap');
      this.moveE(n.x,n.y-(id==='O2'?0:56),()=>{
        if(PUMPERS[id]){this.pump(id);}
        else if(id==='II'){floatUp(this,n.x,n.y-70,'不泵 ✕','#9bc0cc');kit.toast('複合體 II 不泵質子！','Phức hợp II KHÔNG bơm proton!','',1500);}
        if(id==='O2'){
          floatUp(this,n.x,n.y-60,'H₂O','#7dd3fc');txt(this,n.x,n.y+75,'水 H₂O',16,'#7dd3fc');
          this.e.destroy();this.eTxt.destroy();
        }
        if(this.stepBad===0){PTS.l1+=2;kit.addScore(2);}
        this.step++;this.stepBad=0;kit.state.l1={round:this.round,step:this.step,pumps:this.pumps.slice()};
        kit.log({l1:'step',round:this.round,id});
        if(this.step>=SEQ[this.round].length){
          this.time.delayedCall(1100,()=>this.roundDone());
        }else{this.busy=false;}
      });
    }
    pump(id){
      const n=NODES[id];this.pumps[this.round]++;
      this.pumpTxt.setText('泵 Bơm：'+this.pumps[this.round]+' 次');
      kit.sfx('pop');
      for(let i=0;i<4;i++){
        const d=dot(this,n.x+(i-1.5)*14,n.y-40,C.p,9);this.dots.push(d);
        this.tweens.add({targets:d,x:n.x+Phaser.Math.Between(-45,45),y:Phaser.Math.Between(215,330),duration:600,delay:i*90,ease:'Back.easeOut'});
      }
      floatUp(this,n.x,n.y-70,'H⁺ ↑','#ff9f43');
    }
    roundDone(){
      if(this.round===0){
        kit.toast('NADH：電子經過 3 個泵。','NADH: electron qua 3 máy bơm.','good',1700);
        this.time.delayedCall(1800,()=>this.startRound(1));
      }else{this.compare();}
    }
    compare(){
      kit.state.phase='l1-quiz';
      const bar=n=>'■'.repeat(n);
      kit.modal({zh:'比一比',vi:'So sánh',html:`
        <p>NADH 路線：泵 3 次 ${bar(3)}<span class="vn">Đường NADH: bơm 3 lần</span></p>
        <p>FADH₂ 路線：泵 2 次 ${bar(2)}<span class="vn">Đường FADH₂: bơm 2 lần</span></p>
        <p>FADH₂ 少一個泵。<span class="vn">FADH₂ ít hơn một máy bơm.</span></p>`,
        buttons:[{zh:'下一步',vi:'Tiếp',primary:true,onClick:()=>this.quizzes()}]});
    }
    async quizzes(){
      const a=await kit.quiz({id:'no-pump',zh:'哪個複合體不泵質子？',vi:'Phức hợp nào không bơm proton?',points:6,
        options:[{zh:'複合體 I',vi:'Phức hợp I'},{zh:'複合體 II',vi:'Phức hợp II',correct:true},{zh:'複合體 III',vi:'Phức hợp III'},{zh:'複合體 IV',vi:'Phức hợp IV'}],
        explainZh:'泵質子的只有 I、III、IV。II 不泵。',explainVi:'Chỉ I, III, IV bơm proton. II không bơm.'});
      if(a)PTS.l1+=6;else WRONG++;
      const b=await kit.quiz({id:'fadh2-less',zh:'FADH₂ 的 ATP 為什麼比較少？',vi:'Vì sao FADH₂ tạo ít ATP hơn?',points:5,
        options:[{zh:'少經過一個泵',vi:'Qua ít hơn một máy bơm',correct:true},{zh:'它沒有電子',vi:'Nó không có electron'},{zh:'它不需要氧氣',vi:'Nó không cần oxy'},{zh:'它從複合體 I 進來',vi:'Nó vào từ phức hợp I'}],
        explainZh:'FADH₂ 從複合體 II 進來。II 不泵。',explainVi:'FADH₂ vào từ phức hợp II. II không bơm.'});
      if(b)PTS.l1+=5;else WRONG++;
      this.scene.start('L2');
    }
  }

  /* ====================== 關卡 2：化學滲透水閘 ====================== */
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      this.grad=15;this.atp=0;this.running=false;this.sec=0;this.DUR=25;this.pi=0;this.fails=0;this.TH=50;
      // 膜間隙（水庫）
      this.add.rectangle(W/2,290,660,300,0x0f2a34).setStrokeStyle(3,C.line);
      this.water=this.add.rectangle(W/2,440,660,10,C.p,.45).setOrigin(.5,1);
      txt(this,130,170,'膜間隙',18,'#9bc0cc');txt(this,150,200,'蓄水 Tích nước',14,'#9bc0cc');
      const ty=440-300*this.TH/100;
      this.add.rectangle(W/2,ty,660,3,0xf5c542,.9);
      txt(this,615,ty-18,'夠高線',14,'#f5c542');
      // 膜
      this.add.rectangle(W/2,480,720,70,0x27586b,.9);
      this.pumps=[['I',70],['III',160],['IV',650]].map(([l,x])=>token(this,x,480,l,C.c3,34));
      txt(this,115,540,'自動泵',14,'#9bc0cc');
      // 水閘
      this.gate=this.add.rectangle(W/2,480,230,110,C.bad).setStrokeStyle(5,0xffffff,.8).setInteractive({useHandCursor:true}).setDepth(5);
      this.gateTxt=txt(this,W/2,462,'ATP合成酶',22,'#10222a').setDepth(6);
      txt(this,W/2,498,'ATP synthase',14,'#10222a').setDepth(6);
      this.gate.on('pointerdown',()=>this.openGate());
      // 基質與 ATP
      this.add.rectangle(W/2,730,660,330,0x0d232c).setStrokeStyle(2,C.line);
      txt(this,130,610,'基質',18,'#9bc0cc');txt(this,150,640,'Chất nền',14,'#9bc0cc');
      this.wallet=token(this,W/2,770,'ATP',C.atp,52);
      this.atpTxt=txt(this,W/2,840,'ATP：0',22,'#f5c542');
      this.timerTxt=txt(this,W/2,45,'',26,'#f2f8fa');
      this.fullTxt=txt(this,W/2-10,330,'滿了！溢出',22,'#f25c54').setAlpha(0);
      kit.hud('水位到線以上，點水閘！','Mực nước trên vạch thì chạm cổng!');
      kit.modal({zh:'關卡 2：化學滲透水閘',vi:'Màn 2: Cổng thẩm thấu hóa học',html:`
        <p>電子鏈自動把質子泵進膜間隙。<span class="vn">Chuỗi electron tự bơm proton vào khoảng gian màng.</span></p>
        <p>水位高過線，<b>點 ATP 合成酶</b>，質子流回來就做 ATP。<span class="vn">Nước vượt vạch thì chạm ATP synthase: proton chảy về, tạo ATP.</span></p>
        <p>水位太低，點了沒有 ATP。<span class="vn">Nước thấp thì chạm cũng không có ATP.</span></p>`,
        buttons:[{zh:'開始 25 秒',vi:'Bắt đầu 25 giây',primary:true,onClick:()=>this.go()}]});
    }
    go(){
      this.running=true;kit.state.phase='l2-play';
      this.timerTxt.setText(this.DUR+' 秒');
      this.pumpEv=this.time.addEvent({delay:250,loop:true,callback:()=>this.autoPump()});
      this.tick=this.time.addEvent({delay:1000,loop:true,callback:()=>{
        this.sec++;const left=this.DUR-this.sec;this.timerTxt.setText(Math.max(left,0)+' 秒');if(left<=0)this.end();}});
    }
    autoPump(){
      if(!this.running)return;
      const p=this.pumps[this.pi++%this.pumps.length];
      this.tweens.add({targets:p,scale:1.25,yoyo:true,duration:100});
      if(this.grad>=100){this.fullTxt.setAlpha(1);return;}
      this.fullTxt.setAlpha(0);
      this.grad=Math.min(100,this.grad+2.5);
      const d=dot(this,p.x+Phaser.Math.Between(-20,20),450,C.p,8);
      this.tweens.add({targets:d,y:Phaser.Math.Between(350,420),alpha:0,duration:700,onComplete:()=>d.destroy()});
    }
    update(){
      if(!this.water)return;
      this.water.height=Math.max(6,3*this.grad);
      const ok=this.grad>=this.TH;
      this.gate.setFillStyle(ok?C.good:C.bad);
      kit.state.grad=Math.round(this.grad);kit.state.atp=this.atp;
    }
    openGate(){
      if(!this.running||kit.modalOpen())return;
      if(this.grad<this.TH){
        this.fails++;WRONG++;kit.log({l2:'tap',ok:false,grad:Math.round(this.grad)});
        kit.toast('水位不夠！等到線以上。','Nước chưa đủ! Đợi vượt vạch.','bad',1100);
        this.tweens.add({targets:this.gate,x:W/2+8,yoyo:true,repeat:3,duration:45,onComplete:()=>{this.gate.x=W/2;}});
        return;
      }
      this.grad-=30;this.atp++;kit.log({l2:'tap',ok:true,atp:this.atp});
      if(this.atp<=5){PTS.l2+=4;kit.addScore(4);}
      kit.sfx('coin');
      for(let i=0;i<5;i++){
        const d=dot(this,W/2+(i-2)*34,430,C.p,9);
        this.tweens.add({targets:d,y:600,alpha:0,duration:650,delay:i*60,onComplete:()=>d.destroy()});
      }
      const coin=token(this,W/2,540,'ATP',C.atp,32);
      this.tweens.add({targets:coin,y:760,scale:.5,duration:500,ease:'Cubic.easeIn',onComplete:()=>coin.destroy()});
      this.atpTxt.setText('ATP：'+this.atp);
      floatUp(this,W/2+130,540,'+ATP');
      kit.toast('H⁺ 流回 → 做出 ATP！','H⁺ chảy về → tạo ATP!','good',900);
    }
    async end(){
      this.running=false;this.pumpEv.remove();this.tick.remove();kit.state.phase='l2-quiz';
      kit.toast(`做出 ${this.atp} 個 ATP`,`Tạo ${this.atp} ATP`,'good',1400);
      await new Promise(r=>this.time.delayedCall(1500,r));
      const a=await kit.quiz({id:'flow-back',zh:'質子流回基質，要經過什麼？',vi:'Proton chảy về chất nền qua đâu?',points:5,
        options:[{zh:'ATP 合成酶（水閘）',vi:'ATP synthase (cổng)',correct:true},{zh:'複合體 II',vi:'Phức hợp II'},{zh:'複合體 IV',vi:'Phức hợp IV'},{zh:'氰化物',vi:'Cyanide'}],
        explainZh:'質子流過 ATP 合成酶，就做出 ATP。',explainVi:'Proton chảy qua ATP synthase thì tạo ATP.'});
      if(a)PTS.l2+=5;else WRONG++;
      const b=await kit.quiz({id:'week10-link',zh:'第 10 週鈉鉀幫浦，和今天有什麼關係？',vi:'Bơm Na⁺/K⁺ tuần 10 liên quan gì hôm nay?',points:5,
        options:[{zh:'幫浦建立梯度；ATP 合成酶用梯度',vi:'Bơm tạo gradient; ATP synthase dùng gradient',correct:true},
          {zh:'兩個都只建立梯度',vi:'Cả hai chỉ tạo gradient'},
          {zh:'幫浦用梯度；ATP 合成酶建立梯度',vi:'Bơm dùng gradient; ATP synthase tạo gradient'},
          {zh:'兩個都沒有梯度',vi:'Cả hai không có gradient'}],
        explainZh:'同一個原理，反過來用。',explainVi:'Cùng nguyên lý, dùng ngược lại.'});
      if(b)PTS.l2+=5;else WRONG++;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：毒物警報 ====================== */
  const KINDS={
    norm:{zh:'正常',vi:'Bình thường',
      lamps:[['流動',1],['留在膜間',1],['有',1],['沒有',1]],
      teachZh:'正常：電子流動，做出 ATP。',teachVi:'Bình thường: electron chảy, tạo ATP.',goodZh:'對！一切正常。',goodVi:'Đúng! Mọi thứ bình thường.'},
    cn:{zh:'氰化物',vi:'Cyanide',
      lamps:[['塞住',0],['沒泵出',0],['沒有',0],['沒有',2]],
      teachZh:'氰化物擋複合體 IV，電子塞住。',teachVi:'Cyanide chặn phức hợp IV, electron kẹt.',goodZh:'對！複合體 IV 被擋，電子塞住。',goodVi:'Đúng! Phức hợp IV bị chặn, electron kẹt.'},
    unc:{zh:'解偶聯劑',vi:'Chất tách cặp',
      lamps:[['流動',1],['漏光',0],['沒有',0],['發熱',0]],
      teachZh:'解偶聯劑：膜破洞，質子漏光，發熱。',teachVi:'Chất tách cặp: màng thủng, proton rò, sinh nhiệt.',goodZh:'對！質子漏光，沒有 ATP，只發熱。',goodVi:'Đúng! Proton rò, không ATP, chỉ sinh nhiệt.'}};
  const ROWS=['電子','質子','ATP','熱'];
  const CHOICES=['norm','cn','unc'];
  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      this.N=8;this.idx=0;this.correct=0;this.busy=true;this.vis=[];this.loop=null;this.pile=0;
      this.seq=kit.shuffle(['norm','norm','cn','cn','cn','unc','unc','unc']);
      // 診斷圖
      this.add.rectangle(W/2,300,700,260,0x0f2a34).setStrokeStyle(2,C.line);
      this.add.rectangle(W/2,330,700,34,0x27586b);
      this.holeG=this.add.graphics();
      box(this,580,330,92,92,C.c3,0xffffff);txt(this,580,330,'IV',22,'#10222a');
      box(this,120,330,100,100,C.atp,0xffffff);txt(this,120,330,'ATP\n合成酶',18,'#10222a');
      txt(this,70,185,'膜間隙',14,'#9bc0cc');txt(this,70,425,'基質',14,'#9bc0cc');
      this.title=txt(this,W/2,45,'',24,'#f5c542');
      // 燈號表
      box(this,W/2,580,640,200,C.hi);
      this.lampTxt=[];this.lampDot=[];
      ROWS.forEach((r,i)=>{
        const y=510+i*46;
        txt(this,150,y,r,22,'#9bc0cc');
        this.lampDot.push(this.add.circle(260,y,13,0x23404b));
        this.lampTxt.push(txt(this,420,y,'',22).setOrigin(.5));
      });
      // 選項
      this.btns=CHOICES.map((k,i)=>{
        const x=130+i*230,y=810;
        const r=this.add.rectangle(x,y,210,170,C.hi).setStrokeStyle(4,C.line).setInteractive({useHandCursor:true});
        txt(this,x,y-25,KINDS[k].zh,30);txt(this,x,y+25,KINDS[k].vi,18,'#9bc0cc');
        r.on('pointerdown',()=>this.pick(k,r));return r;
      });
      txt(this,W/2,700,'這是什麼狀況？',20,'#9bc0cc');
      kit.hud('看圖和燈號，選出狀況。','Xem hình và đèn, chọn tình huống.');
      kit.modal({zh:'關卡 3：毒物警報',vi:'Màn 3: Báo động chất độc',html:`
        <ul><li>氰化物：擋複合體 IV，電子塞住。<span class="vn">Cyanide: chặn phức hợp IV, electron kẹt.</span></li>
        <li>解偶聯劑：膜破洞，質子漏光，發熱。<span class="vn">Chất tách cặp: màng thủng, proton rò, sinh nhiệt.</span></li>
        <li>正常：電子流動，做出 ATP。<span class="vn">Bình thường: electron chảy, tạo ATP.</span></li></ul>
        <p>共 8 個警報，選出每個狀況。<span class="vn">8 báo động, chọn tình huống từng cái.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.state.phase='l3-play';this.next();}}]});
    }
    clearVis(){
      if(this.loop){this.loop.remove();this.loop=null;}
      this.vis.forEach(o=>{if(o&&o.destroy)o.destroy();});this.vis=[];this.pile=0;this.holeG.clear();
    }
    next(){
      this.clearVis();
      if(this.idx>=this.N){this.end();return;}
      const k=this.seq[this.idx];this.kind=k;this.busy=false;
      this.title.setText(`警報 ${this.idx+1}/${this.N}`);
      KINDS[k].lamps.forEach((l,i)=>{
        this.lampTxt[i].setText(l[0]);
        this.lampDot[i].setFillStyle(l[1]===1?C.good:l[1]===0?C.bad:0x6b8a96);
        this.lampTxt[i].setColor(l[1]===1?'#9be8b2':l[1]===0?'#ff9a94':'#cfd8dc');
      });
      if(k==='unc'){this.holeG.fillStyle(0x0d232c,1);this.holeG.fillRect(290,312,44,36);this.holeG.fillRect(380,312,44,36);}
      kit.state.current={idx:this.idx,kind:k};
      this.animate(k);
      this.loop=this.time.addEvent({delay:1000,loop:true,callback:()=>this.animate(k)});
    }
    animate(k){
      const keep=o=>{this.vis.push(o);return o;};
      const e=keep(dot(this,190,330,C.e,10));
      if(k==='cn'){
        if(this.pile>=7){e.destroy();return;}
        const tx=520-this.pile*20;this.pile++;
        this.tweens.add({targets:e,x:tx,duration:700});
        this.tweens.add({targets:e,scale:1.3,yoyo:true,repeat:-1,duration:350,delay:700});
        return;
      }
      this.tweens.add({targets:e,x:540,duration:800,onComplete:()=>{
        e.destroy();
        const h=keep(dot(this,580,300,C.p,10));
        this.tweens.add({targets:h,y:235,duration:300,onComplete:()=>{
          if(k==='norm'){
            this.tweens.add({targets:h,x:120,duration:600,onComplete:()=>{
              this.tweens.add({targets:h,y:390,duration:400,onComplete:()=>{h.destroy();floatUp(this,120,410,'ATP');}});}});
          }else{
            this.tweens.add({targets:h,x:357,duration:500,onComplete:()=>{
              this.tweens.add({targets:h,y:420,duration:450,onComplete:()=>{h.destroy();floatUp(this,357,390,'🔥','#ff9f43');}});}});
          }
        }});
      }});
    }
    pick(k,rect){
      if(this.busy||kit.modalOpen()||kit.state.phase!=='l3-play')return;
      this.busy=true;
      const real=this.kind,ok=k===real,d=KINDS[real];
      if(ok){
        this.correct++;PTS.l3+=2;kit.addScore(2);
        kit.toast(d.goodZh,d.goodVi,'good',1700);
      }else{
        WRONG++;
        kit.toast(d.teachZh,d.teachVi,'bad',2300);
        const right=this.btns[CHOICES.indexOf(real)];
        this.tweens.add({targets:right,alpha:.3,yoyo:true,repeat:3,duration:150});
      }
      kit.log({l3:this.idx,kind:real,pick:k,ok});
      this.idx++;
      this.time.delayedCall(ok?1800:2500,()=>this.next());
    }
    async end(){
      kit.state.phase='l3-quiz';
      this.title.setText('警報結束');
      const q=async(o)=>{const ok=await kit.quiz(o);if(ok)PTS.l3+=o.points;else WRONG++;return ok;};
      await q({id:'cn-why',zh:'氰化物擋住哪裡？',vi:'Cyanide chặn ở đâu?',points:4,
        options:[{zh:'複合體 IV',vi:'Phức hợp IV',correct:true},{zh:'複合體 II',vi:'Phức hợp II'},{zh:'ATP 合成酶',vi:'ATP synthase'},{zh:'葡萄糖',vi:'Glucose'}],
        explainZh:'擋複合體 IV，電子塞住，幾分鐘內死。',explainVi:'Chặn phức hợp IV, electron kẹt, chết trong vài phút.'});
      await q({id:'unc-atp',zh:'膜破洞，質子漏光。還能做 ATP 嗎？',vi:'Màng thủng, proton rò hết. Còn tạo ATP không?',points:4,
        options:[{zh:'不能，只發熱',vi:'Không, chỉ sinh nhiệt',correct:true},{zh:'能，而且更多',vi:'Có, còn nhiều hơn'},{zh:'能，電子還在流',vi:'Có, electron vẫn chảy'}],
        explainZh:'燒燃料，但做不出 ATP，變成熱。',explainVi:'Đốt nhiên liệu nhưng không tạo ATP, thành nhiệt.'});
      await q({id:'tca',zh:'檸檬酸循環做出什麼？',vi:'Chu trình citric tạo ra gì?',points:5,
        options:[{zh:'6 NADH + 2 FADH₂ + 2 GTP',vi:'6 NADH + 2 FADH₂ + 2 GTP',correct:true},
          {zh:'2 ATP + 2 NADH',vi:'2 ATP + 2 NADH'},{zh:'2 NADH',vi:'2 NADH'},{zh:'2 NADH + 6 FADH₂',vi:'2 NADH + 6 FADH₂'}],
        explainZh:'2 ATP + 2 NADH 是糖解；2 NADH 是丙酮酸→乙醯CoA。',explainVi:'2 ATP + 2 NADH là đường phân; 2 NADH là pyruvate → acetyl-CoA.'});
      await q({id:'total',zh:'一個葡萄糖，總共約幾個 ATP？',vi:'Một glucose, tổng cộng khoảng bao nhiêu ATP?',points:6,
        options:[{zh:'約 30–32 ATP',vi:'Khoảng 30–32 ATP',correct:true},{zh:'2 ATP',vi:'2 ATP'},{zh:'約 6 ATP',vi:'Khoảng 6 ATP'},{zh:'約 10 ATP',vi:'Khoảng 10 ATP'}],
        explainZh:'大部分 ATP 在氧化磷酸化產生。',explainVi:'Phần lớn ATP được tạo ở phosphoryl hóa oxy hóa.'});
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:WRONG,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'I/II → Q → III → cyt c → IV → O₂；只有 I、III、IV 泵',vi:'I/II → Q → III → cyt c → IV → O₂; chỉ I, III, IV bơm'},
        {zh:'質子經 ATP 合成酶流回 → 做 ATP',vi:'Proton chảy về qua ATP synthase → tạo ATP'},
        {zh:'氰化物擋 IV；解偶聯劑讓質子漏光、發熱',vi:'Cyanide chặn IV; chất tách cặp làm proton rò, sinh nhiệt'},
        {zh:'一個葡萄糖約 30–32 ATP',vi:'Một glucose khoảng 30–32 ATP'}]});
    }
  }

  return [L1,L2,L3];
  }
  kit.start(defineScenes);
})();
