/* 第 5 週 · 氧氣快遞（Chuyển phát oxy）
   內容依據：site/vi-a2/w05.html 投影片
   - 肌紅素 1 條鏈（三級）在肌肉「存」氧；血紅素 4 條鏈（四級）在血「運」氧
   - 肌紅素：雙曲線、抓得很緊；血紅素：S 型，低 pO₂ 放掉、高 pO₂ 抓住
   - 抓太緊 = 放不掉：到了組織也不放，氧氣就送不到
   - 協同性：第 1 個 O₂ 很難抓 → 形狀改變 → 第 2、3、4 個變容易；S 型 = 開關
   - 波耳效應：運動肌肉 → CO₂、乳酸 → pH 下降 → 血紅素放掉氧
   - 鐮刀型貧血：β 鏈第 6 個胺基酸 Glu→Val；574 個錯 1 個；一級結構決定一切
   配分：關卡1 34、關卡2 32、關卡3 34，共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:5,gameId:'w05_game',gameName:'遊戲：氧氣快遞',
    titleZh:'第 5 週 · 氧氣快遞',titleVi:'Tuần 5 · Chuyển phát oxy',width:720,height:960});
  const W=720,H=960;
  const F='"Noto Sans TC","Microsoft JhengHei","PingFang TC","Be Vietnam Pro",sans-serif';
  const C={mb:0x5aa9ff,hb:0xff7a59,o2:0x9be7ff,bad:0xf25c54,good:0x49c96f,atp:0xf5c542,
    panel:0x13323e,hi:0x1a4252,line:0x27586b,lung:0x1f6f8b,tis:0x8b3a1f,dark:0x23404b};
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
  /* 依序點擊（順序題）：items 依「正確順序」給；畫面上洗牌；回傳 Promise<第一次就對的得分> */
  function orderChips(s,items,y0,gap,w,fill,ptsEach,onStep){
    return new Promise(resolve=>{
      const order=kit.shuffle(items.map((_,i)=>i));let next=0,pts=0,bad=false;
      order.forEach((idx,k)=>{
        const it=items[idx],y=y0+k*gap,h=gap-14;
        const r=s.add.rectangle(W/2,y,w,h,fill).setStrokeStyle(3,0xffffff,.5).setInteractive({useHandCursor:true});
        const t=txt(s,W/2+16,y-(it.vi?10:0),it.zh,26,'#10222a');
        const t2=it.vi?txt(s,W/2+16,y+h*.27,it.vi,16,'#10222a'):null;
        r.on('pointerdown',()=>{
          if(kit.modalOpen()||r.done)return;
          if(idx===next){
            r.done=true;r.setFillStyle(C.good);kit.sfx('coin');
            const b=txt(s,W/2-w/2+34,y,String(next+1),28,'#10222a');b.setScale(.2);s.tweens.add({targets:b,scale:1,duration:200});
            if(!bad){pts+=ptsEach;kit.addScore(ptsEach);}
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
  const mbF=x=>x/(x+0.08);
  const hbF=x=>{const n=3,k=.35;return Math.pow(x,n)/(Math.pow(x,n)+Math.pow(k,n));};

  function defineScenes(){
  /* ====================== 關卡 1：送氧一趟 ====================== */
  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      this.stops=[];let first=Math.random()<.5;for(let i=0;i<6;i++)this.stops.push((i%2===0)===first?'L':'T');
      this.i=0;this.tries=0;this.loaded=false;this.active=false;this.mb=false;
      // 位置看板
      this.band=this.add.rectangle(W/2,66,680,92,C.lung).setStrokeStyle(3,0xffffff,.5);
      this.locZh=txt(this,W/2,50,'',30);this.locVi=txt(this,W/2,88,'',18,'#e0f2fe');
      // 今天最重要的圖（示意）
      box(this,W/2,300,680,330);
      const X0=110,X1=640,Y0=430,Y1=170;
      this.px=v=>X0+(X1-X0)*v;this.py=v=>Y0-(Y0-Y1)*v;
      const g=this.add.graphics();
      g.lineStyle(3,0x9bc0cc,1);g.beginPath();g.moveTo(X0,Y1-10);g.lineTo(X0,Y0);g.lineTo(X1+10,Y0);g.strokePath();
      [[mbF,C.mb],[hbF,C.hb]].forEach(([f,col])=>{
        g.lineStyle(6,col,1);g.beginPath();
        for(let k=0;k<=60;k++){const v=k/60,x=this.px(v),y=this.py(f(v)*.95);k?g.lineTo(x,y):g.moveTo(x,y);}
        g.strokePath();
      });
      txt(this,370,458,'pO₂ →',18,'#9bc0cc');txt(this,70,300,'抓氧\n↑',18,'#9bc0cc');
      txt(this,this.px(.2),458,'組織',18,'#ff9f43');txt(this,this.px(.85),458,'肺',18,'#7dd3fc');
      this.add.circle(500,365,9,C.mb);txt(this,575,365,'肌紅素',18,'#5aa9ff');
      this.add.circle(500,402,9,C.hb);txt(this,575,402,'血紅素',18,'#ff7a59');
      this.mk=this.add.graphics();
      // 運送員
      this.carrier=this.add.circle(W/2,590,64,C.hb).setStrokeStyle(4,0xffffff,.6);
      this.carTxt=txt(this,W/2,590,'血紅素',22,'#10222a');
      this.o2=[[-120,-45],[120,-45],[-120,45],[120,45]].map(([dx,dy])=>{const d=dot(this,W/2+dx,590+dy,28,C.o2,'O₂');d.g.setFillStyle(C.dark);return d;});
      this.cnt=txt(this,W/2,695,'',20,'#9bc0cc');
      // 按鈕
      this.bLoad=btn(this,190,820,300,150,C.good,'抓 O₂','Bắt O₂',()=>this.act('load'));
      this.bUn=btn(this,530,820,300,150,0xff9f43,'放 O₂','Nhả O₂',()=>this.act('unload'));
      kit.hud('你是血紅素的快遞員。','Bạn là shipper của hemoglobin.');
      kit.modal({zh:'氧氣快遞',vi:'Chuyển phát oxy',html:`
        <p>血紅素在肺和組織之間送氧。<span class="vn">Hemoglobin chở O₂ giữa phổi và mô.</span></p>
        <p>看 pO₂ 高或低，決定「抓」還是「放」。<span class="vn">Xem pO₂ cao hay thấp để BẮT hay NHẢ.</span></p>
        <p>圖：藍線肌紅素，橘線血紅素。<span class="vn">Hình: xanh = myoglobin, cam = hemoglobin.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.active=true;this.showStop();}}]});
    }
    marker(v){
      const g=this.mk;g.clear();g.lineStyle(3,0xffffff,.7);g.beginPath();g.moveTo(this.px(v),170);g.lineTo(this.px(v),430);g.strokePath();
      g.fillStyle(C.hb,1).fillCircle(this.px(v),this.py(hbF(v)*.95),11);
      g.fillStyle(C.mb,1).fillCircle(this.px(v),this.py(mbF(v)*.95),11);
    }
    setO2(n){this.o2.forEach((d,i)=>d.g.setFillStyle(i<n?C.o2:C.dark));this.cnt.setText(this.mb?'肌紅素 · 1 條鏈':'血紅素 · 4 條鏈');}
    showStop(){
      if(this.i>=6){this.mbTrial();return;}
      const s=this.stops[this.i];this.cur=s;this.tries=0;
      this.band.setFillStyle(s==='L'?C.lung:C.tis);
      this.locZh.setText(s==='L'?'肺 · pO₂ 高':'組織 · pO₂ 低');
      this.locVi.setText(s==='L'?'Phổi · pO₂ cao':'Mô · pO₂ thấp');
      this.marker(s==='L'?.85:.2);
      kit.state.stop=s;kit.state.phase='l1-play';
      kit.hud(`第 ${this.i+1}/6 站：${s==='L'?'在肺裡':'在組織裡'}。`,`Trạm ${this.i+1}/6: ${s==='L'?'ở phổi':'ở mô'}.`);
    }
    act(a){
      if(!this.active)return;
      if(this.mb){this.mbAct(a);return;}
      const want=this.cur==='L'?'load':'unload';
      if(a!==want){
        this.tries++;WRONG++;kit.log({l1:this.i,pick:a,ok:false});
        if(this.cur==='L')kit.toast('肺裡 pO₂ 高：要「抓」氧。','Phổi pO₂ cao: phải BẮT O₂.','bad',1800);
        else kit.toast('組織 pO₂ 低：要「放」氧。','Mô pO₂ thấp: phải NHẢ O₂.','bad',1800);
        return;
      }
      this.active=false;
      const p=this.tries===0?4:0;if(p){PTS.l1+=p;kit.addScore(p);}
      kit.log({l1:this.i,pick:a,ok:true,first:this.tries===0});kit.sfx('coin');
      this.setO2(a==='load'?4:0);
      if(a==='load')kit.toast('對！高 pO₂，血紅素抓住氧。','Đúng! pO₂ cao, hemoglobin bắt O₂.','good',1300);
      else kit.toast('對！低 pO₂，血紅素放掉氧。','Đúng! pO₂ thấp, hemoglobin nhả O₂.','good',1300);
      this.tweens.add({targets:this.carrier,scale:1.15,yoyo:true,duration:160});
      this.i++;this.time.delayedCall(1100,()=>{this.active=true;this.showStop();});
    }
    mbTrial(){
      this.mb=true;this.active=true;kit.state.phase='l1-mb';
      this.carrier.setFillStyle(C.mb);this.carTxt.setText('肌紅素');
      this.o2.forEach((d,i)=>{d.setAlpha(i===0?1:.15);});this.setO2(1);
      this.band.setFillStyle(C.tis);this.locZh.setText('組織 · pO₂ 低');this.locVi.setText('Mô · pO₂ thấp');
      this.marker(.2);
      kit.hud('換成肌紅素，到組織了。','Đổi sang myoglobin, đã tới mô.');
      kit.toast('試試看：放氧！','Thử xem: nhả O₂!','',1500);
    }
    mbAct(a){
      if(a==='load'){kit.toast('它本來就抓著氧。','Nó vốn đã bám O₂ rồi.','',1200);return;}
      this.active=false;kit.sfx('bad');
      this.tweens.add({targets:this.o2[0],x:this.o2[0].x+10,yoyo:true,repeat:5,duration:60});
      kit.toast('肌紅素抓太緊，放不掉！','Myoglobin bám quá chặt, không nhả!','bad',2200);
      this.time.delayedCall(2300,()=>this.quiz());
    }
    async quiz(){
      kit.state.phase='l1-quiz';
      const ok=await kit.quiz({id:'tight',zh:'血紅素抓氧像肌紅素一樣緊，會怎樣？',vi:'Hemoglobin bám O₂ chặt như myoglobin thì sao?',points:10,
        options:[{zh:'到了組織也不放，氧氣送不到',vi:'Tới mô cũng không nhả, không giao được O₂',correct:true},
          {zh:'在肺裡抓不到氧',vi:'Ở phổi không bắt được O₂'},
          {zh:'送到更多氧氣',vi:'Giao được nhiều O₂ hơn'}],
        explainZh:'抓太緊 = 放不掉。血紅素要在肺抓、在組織放。',explainVi:'Bám quá chặt = không nhả được. Hb bắt ở phổi, nhả ở mô.'});
      if(ok)PTS.l1+=10;else WRONG++;
      this.scene.start('L2');
    }
  }

  /* ====================== 關卡 2：肌紅素 vs 血紅素 + 協同性 ====================== */
  const CARDS=[
    {zh:'雙曲線',vi:'Đường hyperbol',a:'mb'},
    {zh:'S 型',vi:'Hình chữ S',a:'hb'},
    {zh:'4 條鏈 · 四級',vi:'4 chuỗi · bậc 4',a:'hb'},
    {zh:'肌肉「存」氧',vi:'Dự trữ O₂ ở cơ',a:'mb'},
    {zh:'血裡「運」氧',vi:'Vận chuyển O₂ trong máu',a:'hb'},
    {zh:'抓氧抓得很緊',vi:'Bám O₂ rất chặt',a:'mb'}];
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      kit.hud('把特徵放到正確的蛋白質。','Xếp đặc điểm vào đúng protein.');
      kit.modal({zh:'關卡 2：誰是誰？',vi:'Màn 2: Ai là ai?',html:`
        <p>先分類：6 張卡片，點肌紅素或血紅素。<span class="vn">Phân loại 6 thẻ: chạm myoglobin hoặc hemoglobin.</span></p>
        <p>再做協同性：第 1 個 O₂ 很難抓。<span class="vn">Rồi tính hợp tác: O₂ đầu tiên rất khó bắt.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.partA();}}]});
    }
    partA(){
      kit.state.phase='l2-sort';this.idx=0;this.tries=0;this.cards=kit.shuffle(CARDS);
      this.hMb=btn(this,190,150,320,120,C.mb,'肌紅素','Myoglobin',()=>this.sort('mb'));
      this.hHb=btn(this,530,150,320,120,C.hb,'血紅素','Hemoglobin',()=>this.sort('hb'));
      box(this,W/2,470,600,230,C.hi);
      this.cz=txt(this,W/2,440,'',40);this.cv=txt(this,W/2,520,'',22,'#9bc0cc');
      this.prog=txt(this,W/2,640,'',20,'#9bc0cc');
      this.showCard();
    }
    showCard(){
      const c=this.cards[this.idx];this.tries=0;
      this.cz.setText(c.zh);this.cv.setText(c.vi);this.prog.setText(`${this.idx+1} / 6`);
      this.cz.setFontSize(c.zh.length>8?'34px':'42px');
      kit.hud('這個特徵屬於誰？','Đặc điểm này thuộc về ai?');
    }
    sort(who){
      if(this.lock)return;const c=this.cards[this.idx];if(!c)return;
      if(who!==c.a){
        this.tries++;WRONG++;kit.log({l2:c.zh,pick:who,ok:false});
        const nm=c.a==='mb'?['肌紅素','myoglobin']:['血紅素','hemoglobin'];
        kit.toast(`「${c.zh}」是${nm[0]}的特徵。`,`"${c.vi}" là của ${nm[1]}.`,'bad',1800);return;
      }
      this.lock=true;
      if(this.tries===0){PTS.l2+=3;kit.addScore(3);}
      kit.log({l2:c.zh,pick:who,ok:true});kit.sfx('coin');
      const tgt=who==='mb'?this.hMb.r:this.hHb.r;
      const ghost=txt(this,W/2,440,c.zh,34,'#f2f8fa');
      this.tweens.add({targets:ghost,x:tgt.x,y:tgt.y,scale:.4,alpha:0,duration:450,onComplete:()=>ghost.destroy()});
      this.cz.setText('');this.cv.setText('');
      this.idx++;
      this.time.delayedCall(550,()=>{this.lock=false;if(this.idx>=6)this.partB();else this.showCard();});
    }
    partB(){
      this.tweens.killAll();this.children.removeAll(true);
      kit.state.phase='l2-coop';this.bound=0;
      kit.hud('點 O₂ 位置：第 1 個最難。','Chạm vị trí O₂: cái đầu tiên khó nhất.');
      box(this,W/2,470,560,440,C.hi);
      txt(this,W/2,215,'血紅素 · 4 條鏈',22,'#ff7a59');
      this.sites=[[240,340],[480,340],[240,580],[480,580]].map(([x,y],i)=>{
        const c=this.add.circle(x,y,72,C.dark).setStrokeStyle(4,0xff7a59,.8).setInteractive({useHandCursor:true});
        const l=txt(this,x,y,'Fe²⁺',22,'#9bc0cc');
        const o=dot(this,x,y-46,26,C.o2,'O₂').setAlpha(0);
        const s={c,l,o,taps:0,done:false};
        c.on('pointerdown',()=>this.tapSite(s));return s;
      });
      this.state=txt(this,W/2,740,'抓到 0 / 4',24,'#f5c542');
      this.hint=txt(this,W/2,790,'第 1 個：點 3 下',20,'#ff9f43');
    }
    tapSite(s){
      if(kit.modalOpen()||s.done)return;
      const need=this.bound===0?3:1;s.taps++;kit.sfx('tap');
      this.tweens.add({targets:s.c,scale:.93,yoyo:true,duration:80});
      if(s.taps<need){
        kit.toast(`第 1 個 O₂ 很難抓…（${s.taps}/3）`,`O₂ đầu tiên rất khó bắt… (${s.taps}/3)`,'',900);return;
      }
      s.done=true;this.bound++;kit.sfx('coin');
      s.c.setFillStyle(0x3b6a7d);s.o.setAlpha(1);
      this.state.setText(`抓到 ${this.bound} / 4`);kit.log({l2coop:this.bound});
      if(this.bound===1){
        this.sites.forEach(x=>this.tweens.add({targets:x.c,scale:1.12,yoyo:true,duration:260,repeat:1}));
        kit.toast('形狀改變！其他三個變容易。','Đổi hình dạng! Ba cái kia dễ hơn.','good',2000);
        this.hint.setText('形狀改變 → 點 1 下就好');
      }
      if(this.bound===4){
        PTS.l2+=6;kit.addScore(6);this.hint.setText('像團隊合作');kit.state.phase='l2-quiz';
        this.time.delayedCall(900,()=>this.quiz());
      }
    }
    async quiz(){
      const ok=await kit.quiz({id:'sshape',zh:'S 型曲線像什麼？',vi:'Đường cong chữ S giống cái gì?',points:8,
        options:[{zh:'開關：pO₂ 差一點，裝卸差很多',vi:'Công tắc: pO₂ đổi chút, bốc dỡ đổi nhiều',correct:true},
          {zh:'倉庫：只存氧，不放氧',vi:'Kho: chỉ giữ O₂, không nhả'},
          {zh:'只有 1 條鏈的結果',vi:'Kết quả của chỉ 1 chuỗi'}],
        explainZh:'一點點 pO₂ 的差別 → 很大的裝卸差別。肌紅素的雙曲線做不到。',explainVi:'pO₂ đổi chút → bốc dỡ đổi rất nhiều. Đường hyperbol của myoglobin không làm được.'});
      if(ok)PTS.l2+=8;else WRONG++;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：波耳效應 + 鐮刀型貧血 ====================== */
  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      kit.hud('運動時，氧氣怎麼送到肌肉？','Khi vận động, O₂ tới cơ thế nào?');
      kit.modal({zh:'關卡 3：酸與鐮刀',vi:'Màn 3: Axit và hình liềm',html:`
        <p>先排波耳效應的步驟。<span class="vn">Xếp các bước của hiệu ứng Bohr.</span></p>
        <p>再找出鐮刀型貧血的那一個胺基酸。<span class="vn">Rồi tìm amino acid gây hồng cầu hình liềm.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.bohr();}}]});
    }
    async bohr(){
      kit.state.phase='l3-bohr';
      kit.hud('照順序點：運動 → 血紅素放氧。','Chạm theo thứ tự: vận động → Hb nhả O₂.');
      txt(this,W/2,60,'波耳效應  Hiệu ứng Bohr',22,'#9bc0cc');
      // pH 條與血紅素
      txt(this,90,665,'pH',22,'#f5c542');
      box(this,W/2+40,665,500,34,0x0d232c);
      this.ph=this.add.rectangle(W/2+40-250,665,500,34,C.good).setOrigin(0,.5);
      const hbc=this.add.circle(W/2,810,60,C.hb).setStrokeStyle(4,0xffffff,.6);txt(this,W/2,810,'血紅素',22,'#10222a');
      const o2=[[-130,-40],[130,-40],[-130,40],[130,40]].map(([dx,dy])=>dot(this,W/2+dx,810+dy,26,C.o2,'O₂'));
      txt(this,W/2,900,'',18);
      const items=[{zh:'運動中的肌肉',vi:'Cơ đang vận động'},{zh:'產生 CO₂、乳酸',vi:'Tạo CO₂, lactate'},
        {zh:'pH 下降',vi:'pH giảm'},{zh:'血紅素放掉氧',vi:'Hemoglobin nhả O₂'}];
      await orderChips(this,items,140,112,520,0xdff3fa,3,k=>{
        if(k===2){this.tweens.add({targets:this.ph,displayWidth:150,duration:700});this.ph.setFillStyle(C.bad);}
        if(k===3){o2.forEach((d,i)=>this.tweens.add({targets:d,y:d.y-60,alpha:0,duration:600,delay:i*120}));kit.sfx('pop');
          kit.toast('剛好就是需要氧的地方！','Đúng nơi đang cần O₂!','good',1500);}
      }).then(p=>{PTS.l3+=p;});
      const ok=await kit.quiz({id:'bohr',zh:'pH 下降時，血紅素會怎樣？',vi:'Khi pH giảm, hemoglobin thế nào?',points:6,
        options:[{zh:'放掉氧',vi:'Nhả O₂',correct:true},{zh:'抓得更緊',vi:'Bám chặt hơn'},{zh:'沒有改變',vi:'Không đổi'}],
        explainZh:'運動的肌肉酸酸的，血紅素就放氧給它。',explainVi:'Cơ vận động bị axit, hemoglobin nhả O₂ cho nó.'});
      if(ok)PTS.l3+=6;else WRONG++;
      this.sickle();
    }
    sickle(){
      this.tweens.killAll();this.children.removeAll(true);
      kit.state.phase='l3-sickle';this.tries=0;
      kit.hud('β 鏈：哪一個胺基酸錯了？','Chuỗi β: amino acid nào bị sai?');
      txt(this,W/2,70,'β 鏈 · chuỗi β',22,'#9bc0cc');
      this.aa=[];
      for(let i=0;i<10;i++){
        const x=70+i*64.5,y=210;
        const c=this.add.circle(x,y,28,C.hb).setStrokeStyle(3,0xffffff,.6).setInteractive({useHandCursor:true});
        const t=txt(this,x,y,String(i+1),18,'#10222a');
        c.on('pointerdown',()=>this.pick(i,c,t));this.aa.push({c,t});
        if(i<9)this.add.rectangle(x+32,y,8,6,0x9bc0cc);
      }
      txt(this,W/2,300,'… 574 個胺基酸',22,'#9bc0cc');
      this.note=txt(this,W/2,420,'點第 6 個。',26,'#f5c542',{wordWrap:{width:640}});
    }
    pick(i,c,t){
      if(kit.modalOpen()||this.done)return;
      if(i!==5){
        this.tries++;WRONG++;kit.toast('不是這個。數到第 6 個。','Không phải. Đếm tới thứ 6.','bad',1400);return;
      }
      this.done=true;
      if(this.tries===0){PTS.l3+=4;kit.addScore(4);}
      kit.sfx('coin');kit.log({l3:'sickle6'});
      t.setText('Glu');this.tweens.add({targets:c,scale:1.3,yoyo:true,duration:300,onComplete:()=>{t.setText('Val');c.setFillStyle(C.bad);}});
      this.note.setText('Glu（帶負電）→ Val（非極性）\n574 個，錯 1 個！');
      kit.toast('就錯一個，結果差很多。','Chỉ sai MỘT, kết quả khác hẳn.','',1800);
      this.time.delayedCall(1800,()=>this.chain());
    }
    async chain(){
      this.note.setPosition(W/2,370);this.note.setText('Glu → Val：然後呢？');
      kit.hud('照順序點：後果一步一步來。','Chạm theo thứ tự: hậu quả từng bước.');
      const items=[{zh:'側鏈變非極性',vi:'Mạch bên → không phân cực'},{zh:'表面出現疏水區',vi:'Bề mặt có vùng kỵ nước'},{zh:'紅血球變鐮刀形',vi:'Hồng cầu thành hình liềm'}];
      const p=await orderChips(this,items,480,120,540,0xdff3fa,2);
      PTS.l3+=p;
      const ok=await kit.quiz({id:'one-of-574',zh:'574 個胺基酸，錯 1 個。結果？',vi:'574 amino acid, sai 1. Kết quả?',points:6,
        options:[{zh:'整顆紅血球變形，人會生病',vi:'Cả hồng cầu biến dạng, người bị bệnh',correct:true},
          {zh:'沒有影響，只錯一個',vi:'Không ảnh hưởng, chỉ sai một'},
          {zh:'肽鍵斷掉了',vi:'Liên kết peptide bị đứt'}],
        explainZh:'一級結構決定一切。這就是證據。',explainVi:'Bậc 1 quyết định tất cả. Đây là bằng chứng.'});
      if(ok)PTS.l3+=6;else WRONG++;
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:WRONG,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'血紅素：肺裡（pO₂ 高）抓氧，組織（pO₂ 低）放氧',vi:'Hb: bắt O₂ ở phổi (pO₂ cao), nhả ở mô (pO₂ thấp)'},
        {zh:'肌紅素抓太緊（雙曲線）；血紅素 S 型 = 開關',vi:'Myoglobin bám quá chặt (hyperbol); Hb hình S = công tắc'},
        {zh:'運動 → pH 下降 → 血紅素放掉氧（波耳效應）',vi:'Vận động → pH giảm → Hb nhả O₂ (hiệu ứng Bohr)'},
        {zh:'574 個胺基酸錯 1 個 → 鐮刀型貧血',vi:'Sai 1 trong 574 amino acid → hồng cầu hình liềm'}]});
    }
  }

  return [L1,L2,L3];
  }
  kit.start(defineScenes);
})();
