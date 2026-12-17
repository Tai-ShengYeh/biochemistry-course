/* 第 16 週 · 燃料切割廠（Xưởng cắt nhiên liệu）
   內容依據：site/vi-a2/w16.html 投影片
   - β-氧化：每圈切 2 個碳，做出 1 乙醯CoA + 1 FADH₂ + 1 NADH；C16 要 7 圈（不是 8）；最後一圈一次生出 2 個乙醯CoA；7 圈 → 8 個乙醯CoA
   - 酮體：長期飢餓 → 大量燒脂肪 → 乙醯CoA 過剩 → 做成酮體；酮體是酸，太多 → 血液 pH 下降 → 酮酸中毒
   - 蛋白質：氨有毒；轉胺作用（搬走胺基、碳架去燒）→ 去胺作用（放出 NH₃）→ 尿素循環（前兩步在粒線體，其餘在細胞質；氨 → 尿素 → 尿排出）
   - 大整合：葡萄糖 → 丙酮酸 → 乙醯CoA；脂肪酸 → β-氧化 → 乙醯CoA；胺基酸 → 去掉氮 → 乙醯CoA／中間物；全部匯集 乙醯CoA → 循環 → 電子鏈 → ATP
   - 推導（同一條規則）：圈數 = 碳數 ÷ 2 − 1；乙醯CoA = 碳數 ÷ 2（用於 C12：5 圈、6 個）
   配分：關卡1 34 分、關卡2 33 分、關卡3 33 分，共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:16,gameId:'w16_game',gameName:'遊戲：燃料切割廠',
    titleZh:'第 16 週 · 燃料切割廠',titleVi:'Tuần 16 · Xưởng cắt nhiên liệu',width:720,height:960});
  const W=720,H=960;
  const F='"Noto Sans TC","Microsoft JhengHei","PingFang TC","Be Vietnam Pro",sans-serif';
  const C={atp:0xf5c542,nadh:0xb886f7,nad:0x7dd3fc,glc:0x49c96f,c3:0x34b3c2,pyr:0xe56b3c,bad:0xf25c54,good:0x49c96f,
    panel:0x13323e,hi:0x1a4252,line:0x27586b,p:0xff9f43,fat:0xe5a23c,ace:0xf2d16b};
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
  function hexagon(s,x,y,r,fill,label,sub){
    const c=s.add.container(x,y);const g=s.add.graphics();
    const pts=[];for(let i=0;i<6;i++){const a=Math.PI/3*i+Math.PI/6;pts.push({x:Math.cos(a)*r,y:Math.sin(a)*r});}
    g.fillStyle(fill,1);g.fillPoints(pts,true);g.lineStyle(4,0xffffff,.6);g.strokePoints(pts,true);
    c.add(g);c.add(txt(s,0,-10,label,Math.round(r*.32),'#10222a'));if(sub)c.add(txt(s,0,r*.32,sub,Math.round(r*.2),'#10222a'));
    return c;
  }
  function floatUp(s,x,y,str,color){const t=txt(s,x,y,str,30,color||'#f5c542');s.tweens.add({targets:t,y:y-70,alpha:0,duration:900,onComplete:()=>t.destroy()});}
  /* 大按鈕：整個矩形可點 */
  function bigBtn(s,x,y,w,h,fill,zh,vi,onTap,zhSize){
    const r=s.add.rectangle(x,y,w,h,fill).setStrokeStyle(4,0xffffff,.6).setInteractive({useHandCursor:true});
    const t1=txt(s,x,y-(vi?16:0),zh,zhSize||28,'#10222a');
    const t2=vi?txt(s,x,y+(zhSize?zhSize*.7:26),vi,16,'#10222a'):null;
    r.on('pointerdown',()=>{if(kit.modalOpen())return;s.tweens.add({targets:r,scaleX:.96,scaleY:.94,yoyo:true,duration:80});onTap();});
    r.zt=t1;r.vt=t2;return r;
  }

  function defineScenes(){
  /* ====================== 關卡 1：β-氧化切切樂 ====================== */
  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      this.chains=[16,12];this.ci=0;this.ace=0;this.fad=0;this.nad=0;this.round=0;this.busy=true;this.beads=[];
      // 帳本
      box(this,W/2,80,680,120);
      txt(this,W/2,36,'產物帳本  Sổ sản phẩm',20,'#9bc0cc');
      this.ledAce=txt(this,130,92,'乙醯CoA\n0',24,'#f2d16b');
      this.ledFad=txt(this,360,92,'FADH₂\n0',24,'#ff9f43');
      this.ledNad=txt(this,590,92,'NADH\n0',24,'#b886f7');
      this.chainLbl=txt(this,W/2,215,'',34,'#f2f8fa');
      this.roundTxt=txt(this,W/2,470,'',34,'#f5c542');
      this.leftTxt=txt(this,W/2,535,'',20,'#9bc0cc');
      this.cutBtn=bigBtn(this,W/2,680,420,150,C.pyr,'切！','Cắt!',()=>this.cut(),44);
      kit.hud('點「切」：每圈切掉 2 個碳。','Chạm "Cắt": mỗi vòng cắt 2 carbon.');
      kit.modal({zh:'燃料切割廠',vi:'Xưởng cắt nhiên liệu',html:`
        <p>你是切割廠工人。<span class="vn">Bạn là thợ cắt.</span></p>
        <ul><li>關卡 1：切脂肪酸<span class="vn">Màn 1: Cắt acid béo</span></li>
        <li>關卡 2：清除氨<span class="vn">Màn 2: Loại bỏ ammonia</span></li>
        <li>關卡 3：三種燃料一條線<span class="vn">Màn 3: 3 nhiên liệu, 1 đường</span></li></ul>
        <p>每圈切 2 個碳，做出 1 乙醯CoA + 1 FADH₂ + 1 NADH。<span class="vn">Mỗi vòng cắt 2C: 1 acetyl-CoA + 1 FADH₂ + 1 NADH.</span></p>
        <p>約 4 分鐘。<span class="vn">Khoảng 4 phút.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.setupChain(16);}}]});
    }
    setupChain(n){
      this.beads.forEach(b=>b.destroy());this.beads=[];
      this.n=n;this.rem=n;this.round=0;
      const sp=Math.min(46,640/n),r=n>12?17:20,x0=W/2-(n-1)*sp/2;
      for(let i=0;i<n;i++){
        const b=this.add.circle(x0+i*sp,340+(i%2?14:-14),r,C.c3).setStrokeStyle(3,0xffffff,.6);
        b.setScale(.2);this.tweens.add({targets:b,scale:1,duration:300,delay:i*30,ease:'Back.easeOut'});
        this.beads.push(b);
      }
      this.chainLbl.setText('C'+n+' 脂肪酸\nAcid béo C'+n);
      this.roundTxt.setText('第 0 圈  Vòng 0');
      this.leftTxt.setText('剩 '+this.rem+' 個碳  Còn '+this.rem+' C');
      this.busy=false;kit.state.phase='l1-cut'+n;
      kit.state.l1={chain:n,round:0,ace:this.ace,fad:this.fad,nad:this.nad};
      this.refresh();
    }
    refresh(){
      this.ledAce.setText('乙醯CoA\n'+this.ace);this.ledFad.setText('FADH₂\n'+this.fad);this.ledNad.setText('NADH\n'+this.nad);
      kit.state.l1=Object.assign(kit.state.l1||{},{round:this.round,ace:this.ace,fad:this.fad,nad:this.nad,rem:this.rem});
    }
    fly(x,y,label,color,r,tx,delay){
      const t=token(this,x,y,label,color,r);t.setScale(.4);
      this.tweens.add({targets:t,scale:1,y:y-60,duration:260,delay:delay||0,ease:'Back.easeOut',onComplete:()=>{
        this.tweens.add({targets:t,x:tx,y:92,scale:.3,alpha:.2,duration:420,ease:'Cubic.easeIn',onComplete:()=>t.destroy()});}});
    }
    cut(){
      if(this.busy||!this.beads.length)return;
      this.busy=true;
      const last=this.rem===4;
      const take=last?4:2;
      const gone=this.beads.splice(this.beads.length-take,take);
      const gx=gone[gone.length-1].x,gy=gone[gone.length-1].y;
      gone.forEach(b=>this.tweens.add({targets:b,alpha:0,scale:.2,duration:260,onComplete:()=>b.destroy()}));
      this.round++;this.rem-=take;
      this.fad++;this.nad++;
      if(last){
        this.ace+=2;
        this.fly(gx-40,gy,'乙醯',C.ace,28,130,0);this.fly(gx+10,gy,'乙醯',C.ace,28,130,120);
        kit.toast('最後一圈：C4 → 2 個乙醯CoA！','Vòng cuối: C4 → 2 acetyl-CoA!','good',1800);
      }else{
        this.ace++;
        this.fly(gx,gy,'乙醯',C.ace,28,130,0);
      }
      this.fly(gx-20,gy+30,'FADH₂',0xff9f43,36,360,150);
      this.fly(gx+20,gy+30,'NADH',C.nadh,34,590,260);
      kit.sfx('coin');kit.addScore(2);PTS.l1+=2;
      this.roundTxt.setText('第 '+this.round+' 圈  Vòng '+this.round);
      this.leftTxt.setText(this.rem>0?'剩 '+this.rem+' 個碳  Còn '+this.rem+' C':'切完了  Đã cắt xong');
      this.refresh();
      kit.log({l1:'cut',chain:this.n,round:this.round,ace:this.ace});
      if(this.rem===0)this.time.delayedCall(1300,()=>this.chainDone());
      else this.time.delayedCall(520,()=>{this.busy=false;});
    }
    async chainDone(){
      kit.state.phase='l1-quiz'+this.n;
      if(this.n===16){
        const ok=await kit.quiz({id:'c16-rounds',zh:'C16 脂肪酸要切幾圈？',vi:'Acid béo C16 cắt mấy vòng?',points:5,
          options:[{zh:'7 圈',vi:'7 vòng',correct:true},{zh:'8 圈（碳數 ÷ 2）',vi:'8 vòng (số C ÷ 2)'},{zh:'6 圈',vi:'6 vòng'},{zh:'16 圈',vi:'16 vòng'}],
          explainZh:'最後一圈一次生出 2 個乙醯CoA。7 圈 → 8 個乙醯CoA。',explainVi:'Vòng cuối tạo 2 acetyl-CoA cùng lúc. 7 vòng → 8 acetyl-CoA.'});
        if(ok)PTS.l1+=5;else WRONG++;
        this.ace=0;this.fad=0;this.nad=0;
        kit.toast('新的鏈：C12。規則一樣！','Chuỗi mới: C12. Cùng quy tắc!','',2000);
        kit.hud('C12：圈數 = 碳數 ÷ 2 − 1。','C12: số vòng = số C ÷ 2 − 1.');
        this.setupChain(12);
      }else{
        const ok=await kit.quiz({id:'c12-ace',zh:'C12 做出幾個乙醯CoA？',vi:'C12 tạo mấy acetyl-CoA?',points:5,
          options:[{zh:'6 個',vi:'6 acetyl-CoA',correct:true},{zh:'5 個（只算圈數）',vi:'5 (chỉ tính số vòng)'},{zh:'12 個',vi:'12'},{zh:'4 個',vi:'4'}],
          explainZh:'5 圈，但最後一圈生 2 個：5 + 1 = 6。',explainVi:'5 vòng, vòng cuối tạo 2: 5 + 1 = 6.'});
        if(ok)PTS.l1+=5;else WRONG++;
        this.scene.start('L2');
      }
    }
  }

  /* ====================== 關卡 2：氨毒清除 ====================== */
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      if(qs.get('level')==='3'){this.scene.start('L3');return;}
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      this.N=5;this.idx=0;this.step=0;this.nh3=false;this.meter=0;this.mist=0;this.busy=true;this.toxic=false;this.running=false;
      // 血氨表
      txt(this,W/2,30,'血氨  Ammonia trong máu',20,'#9bc0cc');
      this.mBg=this.add.rectangle(W/2,76,640,36,0x0d232c).setStrokeStyle(2,C.line);
      this.mFill=this.add.rectangle(W/2-320,76,2,30,C.good).setOrigin(0,.5);
      this.add.rectangle(W/2-320+640*.7,76,2,36,C.bad);
      this.cnt=txt(this,W/2,135,'',20,'#9bc0cc');
      // 去燒區
      box(this,570,300,220,130,C.hi);
      txt(this,570,275,'碳架去燒',26,'#f2d16b');txt(this,570,325,'Khung C đi đốt',20,'#9bc0cc');
      // 血液區
      this.blood=box(this,W/2,440,640,90,0x3a1d24,0x7a2e3a);
      txt(this,110,440,'血液\nMáu',20,'#f2a0a8');
      // 尿素循環區
      txt(this,W/2,540,'尿素循環  Chu trình urê',22,'#9bc0cc');
      this.zones=[{x:130,zh:'粒線體',vi:'Ty thể · 前兩步',c:0x1f6f8b},{x:360,zh:'細胞質',vi:'Tế bào chất · 其餘',c:0x3b5f7a},{x:590,zh:'尿',vi:'Nước tiểu',c:0xb89a3c}];
      this.zones.forEach((z,i)=>{box(this,z.x,625,200,120,z.c,0xffffff).setAlpha(.9);
        txt(this,z.x,605,z.zh,28,'#f2f8fa');txt(this,z.x,650,z.vi,15,'#e8f4f8');
        if(i<2)txt(this,z.x+110,625,'→',30,'#f2f8fa');});
      // 三個步驟鈕
      this.btns=[
        bigBtn(this,125,830,220,150,C.nadh,'① 轉胺','Chuyển amin',()=>this.press(0),34),
        bigBtn(this,360,830,220,150,C.pyr,'② 去胺','Khử amin',()=>this.press(1),34),
        bigBtn(this,595,830,220,150,C.c3,'③ 尿素循環','Chu trình urê',()=>this.press(2),28)];
      kit.hud('按 ① ② ③，把氨送出去。','Bấm ① ② ③ để thải ammonia.');
      kit.modal({zh:'關卡 2：氨毒清除',vi:'Màn 2: Loại bỏ ammonia',html:`
        <p>蛋白質當燃料：先處理氮。<span class="vn">Protein làm nhiên liệu: xử lý nitơ trước.</span></p>
        <ul><li>① 轉胺：把胺基搬走，碳架去燒<span class="vn">① Chuyển amin: mang nhóm amin đi, khung C đi đốt</span></li>
        <li>② 去胺：放出氨 NH₃<span class="vn">② Khử amin: giải phóng NH₃</span></li>
        <li>③ 尿素循環：氨 → 尿素 → 尿<span class="vn">③ Chu trình urê: ammonia → urea → nước tiểu</span></li></ul>
        <p>氨有毒！不能放在血裡。<span class="vn">Ammonia độc! Không để trong máu.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.running=true;this.newAA();}}]});
    }
    newAA(){
      if(this.idx>=this.N){this.finishLevel();return;}
      this.step=0;this.nh3=false;this.mist=0;this.toxic=false;this.busy=false;
      this.cnt.setText('胺基酸 '+(this.idx+1)+' / '+this.N+'  Amino acid '+(this.idx+1)+' / '+this.N);
      this.skel=hexagon(this,180,300,78,C.c3,'碳架','Khung C');
      this.nh2=token(this,95,225,'NH₂',C.nadh,38);
      [this.skel,this.nh2].forEach(o=>{o.x-=250;this.tweens.add({targets:o,x:o.x+250,duration:450,ease:'Back.easeOut'});});
      kit.state.phase='l2-aa'+(this.idx+1);kit.state.l2={idx:this.idx,step:0};
    }
    press(k){
      if(!this.running||this.busy||kit.modalOpen())return;
      if(k!==this.step){
        this.mist++;WRONG++;this.meter=Math.min(100,this.meter+12);
        const msg=[
          [null,['先轉胺作用：把胺基搬走。','Trước hết chuyển amin: mang nhóm amin đi.'],['先去胺，才有氨可送。','Phải khử amin mới có NH₃ để thải.']],
          [['胺基已搬走。下一步：去胺。','Đã chuyển amin. Tiếp: khử amin.'],null,['還沒有氨！先去胺作用。','Chưa có NH₃! Khử amin trước.']],
          [['氨在血裡！快送進尿素循環。','NH₃ trong máu! Đưa vào chu trình urê.'],['氨在血裡！快送進尿素循環。','NH₃ trong máu! Đưa vào chu trình urê.'],null]][this.step][k];
        kit.toast(msg[0],msg[1],'bad',1700);kit.sfx('tap');
        kit.log({l2:this.idx,wrongStep:k,expected:this.step});
        return;
      }
      kit.sfx('coin');
      if(k===0)this.doTransamination();else if(k===1)this.doDeamination();else this.doUrea();
    }
    doTransamination(){
      this.step=1;kit.state.l2.step=1;
      this.tweens.add({targets:this.nh2,x:360,y:300,duration:450,ease:'Cubic.easeOut'});
      this.tweens.add({targets:this.skel,x:570,y:300,scale:.55,duration:600,ease:'Cubic.easeIn',onComplete:()=>{this.skel.destroy();floatUp(this,570,260,'燒！','#f2d16b');}});
      kit.toast('胺基搬走了；碳架去燒。','Đã chuyển amin; khung C đi đốt.','good',1500);
    }
    doDeamination(){
      this.step=2;kit.state.l2.step=2;this.nh3=true;
      this.tweens.add({targets:this.nh2,scale:0,duration:200,onComplete:()=>this.nh2.destroy()});
      this.nh3tok=token(this,W/2,440,'NH₃',C.bad,40);this.nh3tok.setScale(.3);
      this.tweens.add({targets:this.nh3tok,scale:1,duration:300,ease:'Back.easeOut'});
      this.tweens.add({targets:this.nh3tok,y:446,yoyo:true,repeat:-1,duration:400});
      kit.toast('放出氨 NH₃。有毒！','Giải phóng NH₃. Độc!','bad',1500);
    }
    doUrea(){
      this.busy=true;this.step=3;kit.state.l2.step=3;
      const t=this.nh3tok;this.tweens.killTweensOf(t);
      const go=(i)=>{
        if(i>=3){
          this.nh3=false;t.destroy();
          const pts=this.toxic?0:Math.max(0,5-2*this.mist);
          PTS.l2+=pts;kit.addScore(pts);
          kit.toast('氨 → 尿素 → 尿。+'+pts+' 分','Ammonia → urea → nước tiểu. +'+pts,'good',1500);
          kit.log({l2:this.idx,done:true,mist:this.mist,pts});
          this.idx++;this.time.delayedCall(1200,()=>this.newAA());return;
        }
        this.tweens.add({targets:t,x:this.zones[i].x,y:625,duration:420,ease:'Cubic.easeInOut',onComplete:()=>{
          if(i===0||i===1)floatUp(this,this.zones[i].x,580,i===0?'前兩步':'其餘','#f2f8fa');
          go(i+1);}});
      };
      go(0);
    }
    poison(){
      this.toxic=true;this.busy=true;this.nh3=false;WRONG++;
      kit.sfx('tap');
      kit.toast('氨中毒！氨有毒，要快送走。','Ngộ độc ammonia! NH₃ độc, phải thải nhanh.','bad',2200);
      kit.log({l2:this.idx,toxic:true});
      if(this.nh3tok){const t=this.nh3tok;this.tweens.killTweensOf(t);this.tweens.add({targets:t,alpha:0,duration:400,onComplete:()=>t.destroy()});}
      if(this.nh2&&this.nh2.active)this.nh2.destroy();
      if(this.skel&&this.skel.active)this.skel.destroy();
      this.meter=0;this.idx++;
      this.time.delayedCall(2300,()=>this.newAA());
    }
    update(t,dt){
      if(!this.running)return;
      const s=dt/1000;
      if(this.nh3&&!this.toxic){this.meter+=10*s;if(this.meter>=100){this.meter=100;this.poison();}}
      else this.meter=Math.max(0,this.meter-25*s);
      this.mFill.width=Math.max(2,6.36*this.meter);
      this.mFill.setFillStyle(this.meter>70?C.bad:this.meter>40?C.p:C.good);
      kit.state.nh3Meter=Math.round(this.meter);
    }
    async finishLevel(){
      this.running=false;kit.state.phase='l2-quiz';
      const a=await kit.quiz({id:'urea-where',zh:'尿素循環前兩步在哪裡？',vi:'Hai bước đầu của chu trình urê ở đâu?',points:4,
        options:[{zh:'粒線體',vi:'Ty thể',correct:true},{zh:'全部在細胞質',vi:'Tất cả ở tế bào chất'},{zh:'全部在粒線體',vi:'Tất cả ở ty thể'}],
        explainZh:'前兩步在粒線體，其餘在細胞質。',explainVi:'2 bước đầu ở ty thể, còn lại ở tế bào chất.'});
      if(a)PTS.l2+=4;else WRONG++;
      const b=await kit.quiz({id:'ammonia-end',zh:'氨變成什麼才能排出？',vi:'Ammonia biến thành gì để thải ra?',points:4,
        options:[{zh:'尿素，從尿排出',vi:'Urea, thải qua nước tiểu',correct:true},{zh:'乳酸',vi:'Lactate'},{zh:'酮體',vi:'Thể ceton'},{zh:'留在血裡也沒關係',vi:'Để trong máu cũng không sao'}],
        explainZh:'氨有毒。尿素循環把氨變成尿素，再從尿排出。',explainVi:'Ammonia độc. Chu trình urê biến thành urea, thải qua nước tiểu.'});
      if(b)PTS.l2+=4;else WRONG++;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：三種燃料一條線 ====================== */
  const FUELS=[
    {k:'glc',zh:'葡萄糖',vi:'Glucose',color:C.glc,lane:0,
      okZh:'葡萄糖 → 丙酮酸 → 乙醯CoA',okVi:'Glucose → pyruvate → acetyl-CoA'},
    {k:'fat',zh:'脂肪酸',vi:'Acid béo',color:C.fat,lane:1,
      okZh:'脂肪酸 → β-氧化 → 乙醯CoA',okVi:'Acid béo → β-oxy hóa → acetyl-CoA'},
    {k:'aa',zh:'胺基酸',vi:'Amino acid',color:C.nadh,lane:2,
      okZh:'胺基酸 → 去掉氮 → 乙醯CoA／中間物',okVi:'Amino acid → bỏ nitơ → acetyl-CoA / chất trung gian'}];
  const LANES=[{zh:'丙酮酸',vi:'Pyruvate'},{zh:'β-氧化',vi:'β-oxy hóa'},{zh:'去掉氮',vi:'Bỏ nitơ'}];
  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      this.N=9;this.idx=0;this.correct=0;this.cur=null;this.busy=true;this.limit=0;
      this.seq=kit.shuffle([0,0,0,1,1,1,2,2,2]);
      // 發電線
      this.pipe=box(this,W/2,70,680,96,C.hi);
      txt(this,W/2,50,'乙醯CoA → 循環 → 電子鏈 → ATP',22,'#f5c542');
      txt(this,W/2,92,'Acetyl-CoA → chu trình → chuỗi điện tử → ATP',14,'#9bc0cc');
      this.gate=this.add.circle(W/2,470,70).setStrokeStyle(4,0xf5c542,.8);
      this.gateTimer=this.add.graphics();
      this.score=txt(this,W/2,610,'',20,'#9bc0cc');
      this.lanes=LANES.map((l,i)=>{
        const x=130+i*230,y=790;
        const r=this.add.rectangle(x,y,210,190,C.hi).setStrokeStyle(4,C.line).setInteractive({useHandCursor:true});
        txt(this,x,y-30,l.zh,32);txt(this,x,y+25,l.vi,18,'#9bc0cc');
        r.on('pointerdown',()=>this.route(i));return r;});
      kit.hud('看燃料，點正確的入口。','Xem nhiên liệu, chạm đúng lối vào.');
      kit.modal({zh:'關卡 3：三種燃料一條線',vi:'Màn 3: 3 nhiên liệu, 1 đường',html:`
        <ul><li>葡萄糖 → 丙酮酸 → 乙醯CoA<span class="vn">Glucose → pyruvate → acetyl-CoA</span></li>
        <li>脂肪酸 → β-氧化 → 乙醯CoA<span class="vn">Acid béo → β-oxy hóa → acetyl-CoA</span></li>
        <li>胺基酸 → 去掉氮 → 乙醯CoA／中間物<span class="vn">Amino acid → bỏ nitơ → acetyl-CoA / chất trung gian</span></li></ul>
        <p>燃料掉下來，點對的入口。<span class="vn">Nhiên liệu rơi xuống, chạm đúng lối vào.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');kit.state.phase='l3-play';this.next();}}]});
    }
    next(){
      if(this.idx>=this.N){this.starve();return;}
      const f=FUELS[this.seq[this.idx]];this.f=f;
      const p=token(this,W/2,170,f.zh,f.color,64);p.add(txt(this,0,86,f.vi,16,'#9bc0cc'));
      p.setScale(.4);this.cur=p;this.busy=false;
      kit.state.current={idx:this.idx,fuel:f.k,answer:f.lane};
      const fall=Math.max(3000,4600-this.idx*140);
      this.tweens.add({targets:p,y:470,scale:1,duration:700,ease:'Cubic.easeOut'});
      this.limit=this.time.now+700+fall;this.limitDur=fall;
      this.timeout=this.time.delayedCall(700+fall,()=>{if(this.cur===p&&!this.busy)this.miss();});
    }
    update(){
      this.gateTimer.clear();
      if(this.cur&&!this.busy&&this.limit){
        const fr=Phaser.Math.Clamp((this.limit-this.time.now)/this.limitDur,0,1);
        this.gateTimer.lineStyle(8,fr>.35?0x49c96f:0xf25c54,1);
        this.gateTimer.beginPath();this.gateTimer.arc(W/2,470,82,-Math.PI/2,-Math.PI/2+Math.PI*2*fr,false);this.gateTimer.strokePath();
      }
    }
    route(i){
      if(!this.cur||this.busy||kit.modalOpen())return;
      this.busy=true;this.timeout&&this.timeout.remove();
      const p=this.cur,f=this.f,ok=i===f.lane,ln=this.lanes[i];
      this.tweens.add({targets:p,x:ln.x,y:ln.y-30,scale:.45,duration:380,ease:'Cubic.easeIn',onComplete:()=>{
        p.destroy();
        if(ok){
          this.correct++;PTS.l3+=2;kit.addScore(2);kit.sfx('coin');
          const a=token(this,ln.x,ln.y-30,'乙醯',C.ace,30);a.setScale(.5);
          this.tweens.add({targets:a,x:W/2,y:70,scale:1,duration:600,ease:'Cubic.easeIn',onComplete:()=>{a.destroy();
            this.tweens.add({targets:this.pipe,alpha:.4,yoyo:true,duration:120});}});
          kit.toast(f.okZh,f.okVi,'good',1500);
        }else{
          WRONG++;
          kit.toast('入口不對：'+f.okZh,f.okVi,'bad',2200);
          this.tweens.add({targets:this.lanes[f.lane],alpha:.3,yoyo:true,repeat:2,duration:150});
        }
        kit.log({l3:this.idx,fuel:f.k,pick:i,ok});
        this.score.setText(`答對 ${this.correct} / ${this.idx+1}`);
        this.idx++;this.cur=null;this.time.delayedCall(ok?900:1700,()=>this.next());
      }});
    }
    miss(){
      this.busy=true;const p=this.cur;WRONG++;
      kit.toast('太慢了！燃料堆積。','Chậm quá! Nhiên liệu ứ đọng.','bad',1300);
      kit.log({l3:this.idx,miss:true});
      this.tweens.add({targets:p,alpha:0,duration:300,onComplete:()=>p.destroy()});
      this.idx++;this.cur=null;this.score.setText(`答對 ${this.correct} / ${this.idx}`);
      this.time.delayedCall(900,()=>this.next());
    }
    starve(){this.scene.start('L3B');}
  }

  /* ---- 關卡 3 後半：長期飢餓 + 酮體 ---- */
  class L3B extends Phaser.Scene{
    constructor(){super('L3B');}
    create(){
      kit.state.level=3;kit.state.phase='l3-starve-intro';kit.setLevel('關卡 3/3');
      this.pile=40;this.keto=0;this.KMAX=6;this.sec=0;this.safe=0;this.DUR=20;this.running=false;this.acid=false;
      txt(this,W/2,40,'長期飢餓  Đói lâu',34,'#f2d16b');
      this.timerTxt=txt(this,W/2,100,'',26,'#f2f8fa');
      // 乙醯CoA 表（左）
      box(this,120,470,150,600,C.panel);
      txt(this,120,190,'乙醯CoA\nacetyl-CoA',18,'#f2d16b');
      this.pBg=this.add.rectangle(120,500,56,500,0x0d232c).setStrokeStyle(2,C.line);
      this.add.rectangle(120,500-250+500*.1,56,3,C.bad);
      txt(this,120,500-250+500*.1-18,'太多',18,'#f25c54');
      this.pFill=this.add.rectangle(120,750,56,10,C.ace).setOrigin(.5,1);
      // 血液 pH 表（右）
      box(this,600,470,150,600,C.panel);
      txt(this,600,190,'血液 pH\npH máu',18,'#7dd3fc');
      this.cells=[];for(let i=0;i<this.KMAX;i++)this.cells.push(this.add.rectangle(600,285+i*70,70,56,0x23404b).setStrokeStyle(2,C.line));
      this.ph=txt(this,600,725,'↓ 酸 acid',18,'#9bc0cc');
      txt(this,360,300,'燒脂肪\n乙醯CoA 一直增加',22,'#9bc0cc');
      this.ketoBtn=bigBtn(this,360,560,300,170,C.fat,'做酮體','Tạo thể ceton',()=>this.makeKeto(),40);
      this.okTxt=txt(this,360,740,'',20,'#49c96f');
      kit.hud('乙醯CoA 太多，就做成酮體。','Acetyl-CoA dư thì tạo thể ceton.');
      kit.modal({zh:'長期飢餓',vi:'Đói lâu',html:`
        <p>很久沒吃東西。身體大量燒脂肪。<span class="vn">Lâu không ăn. Cơ thể đốt nhiều mỡ.</span></p>
        <p>乙醯CoA 過剩 → 做成酮體。<span class="vn">Acetyl-CoA dư → tạo thể ceton.</span></p>
        <p><b>酮體是酸！</b>太多會讓血液 pH 下降。<span class="vn">Thể ceton là acid! Quá nhiều làm pH máu giảm.</span></p>
        <p>左表別太滿，右表別填滿。<span class="vn">Bảng trái đừng đầy, bảng phải đừng kín.</span></p>`,
        buttons:[{zh:'開始 20 秒',vi:'Bắt đầu 20 giây',primary:true,onClick:()=>{kit.sfx('tap');this.go();}}]});
      this.drawKeto();
    }
    go(){
      this.running=true;kit.state.phase='l3-starve';
      this.tick=this.time.addEvent({delay:1000,loop:true,callback:()=>this.second()});
      this.second(true);
    }
    drawKeto(){this.cells.forEach((c,i)=>c.setFillStyle(i<this.keto?C.bad:0x23404b));}
    makeKeto(){
      if(!this.running)return;
      if(this.keto>=this.KMAX){kit.toast('pH 已經太低！','pH đã quá thấp!','bad',900);return;}
      this.keto++;this.pile=Math.max(0,this.pile-10);this.drawKeto();kit.sfx('coin');
      kit.log({l3b:'keto',keto:this.keto,pile:Math.round(this.pile)});
      if(this.keto>=this.KMAX&&!this.acid){
        this.acid=true;
        kit.toast('酮體太多：血液 pH 下降 → 酮酸中毒！','Quá nhiều thể ceton: pH máu giảm → nhiễm toan ceton!','bad',2600);
      }
    }
    second(first){
      if(!first)this.sec++;
      const left=this.DUR-this.sec;this.timerTxt.setText(left+' 秒  Còn '+left+' s');
      if(!first){
        const safe=this.pile<90&&this.keto<this.KMAX;if(safe)this.safe++;
        this.okTxt.setText('安全 '+this.safe+' 秒\nAn toàn '+this.safe+' s');
        if(this.pile>=90&&!this.acid)kit.toast('乙醯CoA 太多！做酮體','Acetyl-CoA quá nhiều! Tạo thể ceton','bad',1000);
      }
      if(left<=0)this.end();
    }
    update(t,dt){
      if(!this.running)return;
      const s=dt/1000;
      this.pile=Phaser.Math.Clamp(this.pile+(5-1)*s,0,100);
      this.pFill.height=Math.max(4,5*this.pile);
      this.pFill.setFillStyle(this.pile>=90?C.bad:C.ace);
      kit.state.pile=Math.round(this.pile);kit.state.keto=this.keto;
    }
    async end(){
      this.running=false;this.tick.remove();kit.state.phase='l3-quiz';
      const pts=Math.round(this.safe/this.DUR*9);PTS.l3+=pts;kit.addScore(pts);
      kit.toast(`平衡 +${pts} 分`,`Cân bằng +${pts} điểm`,'good',1500);
      const a=await kit.quiz({id:'keto-ph',zh:'酮體太多會怎樣？',vi:'Thể ceton quá nhiều thì sao?',points:3,
        options:[{zh:'血液 pH 下降（酮酸中毒）',vi:'pH máu giảm (nhiễm toan ceton)',correct:true},{zh:'血液 pH 上升',vi:'pH máu tăng'},{zh:'沒有影響',vi:'Không ảnh hưởng'}],
        explainZh:'酮體是酸。太多 → 血液 pH 下降 → 酮酸中毒。',explainVi:'Thể ceton là acid. Quá nhiều → pH máu giảm → nhiễm toan ceton.'});
      if(a)PTS.l3+=3;else WRONG++;
      const b=await kit.quiz({id:'all-to-ace',zh:'三種燃料最後都變成什麼？',vi:'Cả 3 nhiên liệu cuối cùng thành gì?',points:3,
        options:[{zh:'乙醯CoA',vi:'Acetyl-CoA',correct:true},{zh:'酮體',vi:'Thể ceton'},{zh:'尿素',vi:'Urea'}],
        explainZh:'所有燃料都變成乙醯CoA，再走同一條發電線。',explainVi:'Mọi nhiên liệu thành acetyl-CoA, rồi đi cùng một đường dây.'});
      if(b)PTS.l3+=3;else WRONG++;
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:WRONG,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'C16 切 7 圈 → 8 個乙醯CoA（不是 8 圈）',vi:'C16 cắt 7 vòng → 8 acetyl-CoA (không phải 8 vòng)'},
        {zh:'氨有毒：轉胺 → 去胺 → 尿素循環 → 尿',vi:'Ammonia độc: chuyển amin → khử amin → chu trình urê → nước tiểu'},
        {zh:'飢餓：乙醯CoA 過剩 → 酮體；太多 → 酮酸中毒',vi:'Đói: acetyl-CoA dư → thể ceton; quá nhiều → nhiễm toan ceton'},
        {zh:'三種燃料都變成乙醯CoA',vi:'Cả 3 nhiên liệu đều thành acetyl-CoA'}]});
    }
  }

  return [L1,L2,L3,L3B];
  }
  kit.start(defineScenes);
})();
