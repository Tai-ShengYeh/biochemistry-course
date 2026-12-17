/* 第 8 週 · 醣類分揀（Phân loại đường）
   內容依據：site/vi-a2/w08.html 投影片
   - 糖 = 吃起來甜（葡萄糖、蔗糖）；醣 = 所有碳水化合物總稱，包含不甜的澱粉；澱粉是醣但不是糖
   - 葡萄糖在水裡大多是環狀；成環時 C1 的 OH 朝上或朝下 → α（朝下，接成澱粉，能吃）/ β（朝上，接成纖維素，不能消化）
   - 單醣 → 雙醣 → 多醣；蔗糖=葡萄糖+果糖(砂糖)、乳糖=葡萄糖+半乳糖(牛奶)、麥芽糖=葡萄糖+葡萄糖(麥芽)；醣苷鍵、脫一個水
   - 澱粉(α,少分支,植物)、肝醣(α,多分支,動物,存在肝臟)、纖維素(β,直鏈,骨架)；都是葡萄糖，澱粉與肝醣用 α1→4 接，差別在分支；分支多=出口多=快速放糖
   - 你的食物：phở/bánh mì=澱粉→葡萄糖→能量；牛奶=乳糖，缺乳糖酶→肚子痛；蔬菜纖維=纖維素，消化不了但幫助腸道
   配分：關卡1 34 分、關卡2 33 分、關卡3 33 分，共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:8,gameId:'w08_game',gameName:'遊戲：醣類分揀',
    titleZh:'第 8 週 · 醣類分揀',titleVi:'Tuần 8 · Phân loại đường',width:720,height:960});
  const W=720,H=960;
  const F='"Noto Sans TC","Microsoft JhengHei","PingFang TC","Be Vietnam Pro",sans-serif';
  const C={atp:0xf5c542,nadh:0xb886f7,nad:0x7dd3fc,glc:0x49c96f,c3:0x34b3c2,pyr:0xe56b3c,bad:0xf25c54,good:0x49c96f,
    panel:0x13323e,hi:0x1a4252,line:0x27586b,p:0xff9f43,bg:0x0d232c,fru:0xff9f43,gal:0x7dd3fc};
  const PTS={l1:0,l2:0,l3:0};
  let WRONG=0;
  const qs=new URLSearchParams(location.search);

  function txt(s,x,y,str,size,color,extra){
    return s.add.text(x,y,str,Object.assign({fontFamily:F,fontSize:Math.round(Math.max(22,size*1.15))+'px',color:color||'#f2f8fa',fontStyle:'bold',align:'center'},extra||{})).setOrigin(.5);
  }
  function token(s,x,y,label,color,r,sub){
    r=r||30;const c=s.add.container(x,y);
    const g=s.add.circle(0,0,r,color).setStrokeStyle(3,0xffffff,.55);
    const t=txt(s,0,sub?-8:0,label,Math.round(r*.5),'#10222a');
    c.add([g,t]);if(sub){c.add(txt(s,0,r*.45,sub,Math.round(r*.3),'#10222a'));}
    c.hit=g;return c;
  }
  function box(s,x,y,w,h,fill,stroke){return s.add.rectangle(x,y,w,h,fill==null?C.panel:fill).setStrokeStyle(2,stroke==null?C.line:stroke);}
  function btn(s,x,y,w,h,fill,zh,vi,cb,size){
    const c=s.add.container(x,y);
    const r=s.add.rectangle(0,0,w,h,fill).setStrokeStyle(4,0xffffff,.6).setInteractive({useHandCursor:true});
    c.add(r);c.add(txt(s,0,vi?-16:0,zh,size||26,'#10222a'));if(vi)c.add(txt(s,0,22,vi,16,'#10222a'));
    r.on('pointerdown',()=>{if(c.disabled||kit.modalOpen())return;cb(c);});
    c.r=r;return c;
  }
  function shake(s,o){s.tweens.add({targets:o,x:o.x+10,yoyo:true,repeat:3,duration:50});}
  function floatUp(s,x,y,str,color){const t=txt(s,x,y,str,26,color||'#7dd3fc');s.tweens.add({targets:t,y:y-80,alpha:0,duration:1100,onComplete:()=>t.destroy()});}
  function destroyAll(s,list){list.forEach(o=>{if(o&&o.scene){s.tweens.killTweensOf(o);o.destroy();}});list.length=0;}

  /* 通用分類器：一次出一張卡片，點桶子分類。
     cfg:{id,phase,items:[{zh,vi,bin,okZh,okVi,badZh,badVi}],bins:[{x,y,w,h|r,shape,col,zh,vi,size,lx,ly,fx,fy}],each,hudZh,hudVi,chipY,cntY,award(n),onDone()} */
  function runSort(s,cfg){
    const objs=[],items=kit.shuffle(cfg.items);let idx=0,busy=true,chip=null;
    const bins=cfg.bins.map((b,i)=>{
      let r;
      if(b.shape==='circle'){r=s.add.circle(b.x,b.y,b.r,b.col).setStrokeStyle(4,b.stroke||C.line);r.setInteractive(new Phaser.Geom.Circle(b.r,b.r,b.r),Phaser.Geom.Circle.Contains);r.input.cursor='pointer';}
      else{r=s.add.rectangle(b.x,b.y,b.w,b.h,b.col).setStrokeStyle(4,b.stroke||C.line).setInteractive({useHandCursor:true});}
      objs.push(r);
      const lx=b.lx==null?b.x:b.lx,ly=b.ly==null?b.y:b.ly,sz=b.size||30;
      objs.push(txt(s,lx,ly-(b.vi?14:0),b.zh,sz));
      if(b.vi)objs.push(txt(s,lx,ly+sz*.75,b.vi,16,'#cfe6ee'));
      r.on('pointerdown',()=>pick(i));
      return b;});
    const cnt=txt(s,W/2,cfg.cntY||130,'',22,'#9bc0cc');objs.push(cnt);
    function next(){
      if(idx>=items.length){destroyAll(s,objs);cfg.onDone();return;}
      const it=items[idx];busy=false;kit.state.phase=cfg.phase;cnt.setText(`${idx+1} / ${items.length}`);
      kit.state.sort={id:cfg.id,idx,item:it.zh,answer:it.bin};
      chip=s.add.container(W/2,cfg.chipY||420);
      chip.add([s.add.rectangle(0,0,320,150,C.hi).setStrokeStyle(5,C.atp),txt(s,0,it.vi?-20:0,it.zh,44),...(it.vi?[txt(s,0,38,it.vi,20,'#9bc0cc')]:[])]);
      chip.setScale(.3);s.tweens.add({targets:chip,scale:1,duration:300,ease:'Back.easeOut'});
      kit.hud(cfg.hudZh,cfg.hudVi);
    }
    function pick(i){
      if(busy||kit.modalOpen())return;busy=true;kit.state.phase=cfg.phase+'-fx';
      const it=items[idx],ok=i===it.bin,b=bins[it.bin];
      kit.log({sort:cfg.id,item:it.zh,pick:i,ok});
      s.tweens.add({targets:chip,x:b.fx==null?b.x:b.fx,y:b.fy==null?b.y:b.fy,scale:.55,duration:400,ease:'Cubic.easeIn'});
      if(ok){cfg.award(cfg.each);kit.toast(it.okZh,it.okVi,'good',1700);}
      else{WRONG++;kit.toast(it.badZh||it.okZh,it.badVi||it.okVi,'bad',2300);}
      s.time.delayedCall(ok?1000:2200,()=>{chip.destroy();idx++;next();});
    }
    next();
  }
  const award1=n=>{PTS.l1+=n;kit.addScore(n);};
  const award2=n=>{PTS.l2+=n;kit.addScore(n);};
  const award3=n=>{PTS.l3+=n;kit.addScore(n);};

  function defineScenes(){
  /* ====================== 關卡 1：糖 vs 醣、開鏈與環狀 ====================== */
  const HX=320,HY=470,HR=125; // 環的中心與半徑（平頂六邊形，C1 在最右邊的頂點）
  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      this.R=[];
      kit.hud('先分清楚「糖」和「醣」。','Trước hết phân biệt 糖 và 醣.');
      kit.modal({zh:'關卡 1:糖 vs 醣',vi:'Màn 1: 糖 vs 醣',html:`
        <p>兩個都讀 táng,但不一樣。<span class="vn">Đều đọc là táng, nhưng khác nhau.</span></p>
        <ul><li>糖:吃起來甜的<span class="vn">糖: vị ngọt</span></li>
        <li>醣:所有碳水化合物<span class="vn">醣: mọi carbohydrate</span></li></ul>
        <p>澱粉是醣,但不是糖。<span class="vn">Tinh bột là 醣 nhưng không phải 糖.</span></p>
        <p>接著看葡萄糖的形狀。<span class="vn">Rồi xem hình dạng glucose.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.startNested();}}]});
    }
    startNested(){
      runSort(this,{id:'l1-nested',phase:'l1-sort',each:4,award:award1,chipY:260,cntY:125,
        hudZh:'整個大圈都是醣。甜的放中間。',hudVi:'Cả vòng lớn là 醣. Vị ngọt để ở giữa.',
        bins:[
          {shape:'circle',x:360,y:660,r:270,col:0x1d4a59,zh:'只是醣 · 不甜',vi:'Chỉ là 醣 (không ngọt)',size:24,lx:360,ly:440,fx:360,fy:520},
          {shape:'circle',x:360,y:740,r:135,col:0x2a6b3f,stroke:0x49c96f,zh:'糖 · 甜',vi:'糖 (ngọt)',size:30,lx:360,ly:740}],
        items:[
          {zh:'葡萄糖',vi:'Glucose',bin:1,okZh:'甜 = 糖。葡萄糖是糖。',okVi:'Ngọt = 糖. Glucose là 糖.',badZh:'甜 = 糖。葡萄糖放中間。',badVi:'Ngọt = 糖. Glucose để ở giữa.'},
          {zh:'蔗糖',vi:'Sucrose',bin:1,okZh:'蔗糖也是甜的糖。',okVi:'Sucrose cũng là 糖 ngọt.',badZh:'甜 = 糖。蔗糖放中間。',badVi:'Ngọt = 糖. Sucrose để ở giữa.'},
          {zh:'澱粉',vi:'Tinh bột',bin:0,okZh:'澱粉是醣,但不是糖。',okVi:'Tinh bột là 醣 nhưng không phải 糖.',badZh:'澱粉不甜。是醣,不是糖。',badVi:'Tinh bột không ngọt. Là 醣, không phải 糖.'}],
        onDone:()=>this.startForm()});
    }
    startForm(){
      kit.state.phase='l1-form';this.pw=0;
      kit.hud('葡萄糖在水裡,大多是哪一種?','Trong nước, glucose phần lớn ở dạng nào?');
      this.cards=[];
      [['chain',190,'開鏈','Mạch hở'],['ring',530,'環狀','Mạch vòng']].forEach(([k,x,zh,vi])=>{
        const c=this.add.container(x,470);this.R.push(c);
        const bg=this.add.rectangle(0,0,300,420,C.panel).setStrokeStyle(4,C.line).setInteractive({useHandCursor:true});
        const g=this.add.graphics();c.add([bg,g]);
        if(k==='chain'){
          const pts=[];for(let i=0;i<6;i++)pts.push({x:(i%2?22:-22),y:-150+i*48});
          g.lineStyle(5,0x9bc0cc,1);g.beginPath();g.moveTo(pts[0].x,pts[0].y);pts.slice(1).forEach(p=>g.lineTo(p.x,p.y));g.strokePath();
          g.fillStyle(C.glc,1);pts.forEach(p=>g.fillCircle(p.x,p.y,15));
        }else{
          const pts=[];for(let i=0;i<6;i++){const a=Math.PI/3*i;pts.push({x:Math.cos(a)*100,y:-30+Math.sin(a)*100});}
          g.lineStyle(5,0x9bc0cc,1);g.beginPath();g.moveTo(pts[0].x,pts[0].y);pts.slice(1).forEach(p=>g.lineTo(p.x,p.y));g.closePath();g.strokePath();
          g.fillStyle(C.glc,1);pts.forEach(p=>g.fillCircle(p.x,p.y,15));
        }
        c.add(txt(this,0,150,zh,32));c.add(txt(this,0,188,vi,18,'#9bc0cc'));
        bg.on('pointerdown',()=>this.pickForm(k,bg));this.cards.push(bg);
      });
    }
    pickForm(k,bg){
      if(kit.state.phase!=='l1-form'||kit.modalOpen())return;
      kit.log({l1:'form',pick:k,ok:k==='ring'});
      if(k!=='ring'){this.pw++;WRONG++;bg.setStrokeStyle(5,C.bad);kit.toast('在水裡,大多是環狀。','Trong nước, phần lớn là dạng vòng.','bad',2300);return;}
      kit.state.phase='l1-form-ok';const pts=this.pw?2:4;award1(pts);
      kit.toast('對!在水裡大多是環狀。','Đúng! Trong nước phần lớn là dạng vòng.','good',2000);
      bg.setStrokeStyle(6,C.good);
      this.time.delayedCall(1800,()=>{destroyAll(this,this.R);this.startRing();});
    }
    startRing(){
      kit.state.phase='l1-ring';this.ti=0;this.pw=0;this.dir=null;
      this.TASKS=[{k:'down',lab:'α',zh:'做出 α:C1 的 OH 要朝哪?',vi:'Tạo α: OH ở C1 hướng nào?'},
                  {k:'up',lab:'β',zh:'做出 β:C1 的 OH 要朝哪?',vi:'Tạo β: OH ở C1 hướng nào?'}];
      const g=this.add.graphics();this.R.push(g);
      const pts=[];for(let i=0;i<6;i++){const a=Math.PI/3*i;pts.push({x:HX+Math.cos(a)*HR,y:HY+Math.sin(a)*HR});}
      g.fillStyle(0x1d4a59,1);g.fillPoints(pts,true);
      g.lineStyle(7,0xffffff,.8);g.strokePoints(pts,true);
      g.fillStyle(C.glc,1);pts.forEach((p,i)=>g.fillCircle(p.x,p.y,i===0?20:14));
      this.R.push(txt(this,HX+HR+62,HY,'C1',22,'#f5c542'),txt(this,HX-30,HY,'葡萄糖',26,'#cfe6ee'));
      this.R.push(txt(this,HX-30,HY+34,'環狀',20,'#9bc0cc'));
      this.bond=this.add.graphics();this.R.push(this.bond);
      this.big=txt(this,130,250,'?',90,'#f5c542');this.R.push(this.big);
      this.bUp=btn(this,190,820,300,120,C.p,'朝上 ↑','OH lên',()=>this.press('up'));
      this.bDn=btn(this,530,820,300,120,C.nad,'朝下 ↓','OH xuống',()=>this.press('down'));
      this.R.push(this.bUp,this.bDn);
      this.showRingTask();
    }
    showRingTask(){const t=this.TASKS[this.ti];kit.state.phase='l1-ring';this.pw=0;kit.state.task=t.lab;kit.hud(t.zh,t.vi);}
    ohPos(d){return d==='up'?{x:HX+HR,y:HY-135}:{x:HX+HR,y:HY+135};}
    press(d){
      if(kit.state.phase!=='l1-ring')return;
      const t=this.TASKS[this.ti],ok=d===t.k;kit.log({l1:'ring',want:t.k,pick:d,ok});
      if(!ok){this.pw++;WRONG++;kit.toast('α:OH 朝下。β:OH 朝上。','α: OH hướng xuống. β: OH hướng lên.','bad',2400);return;}
      kit.state.phase='l1-ring-fx';award1(this.pw?2:4);
      const p=this.ohPos(d);
      if(!this.oh){this.oh=token(this,HX+HR,HY,'OH',C.p,32);this.R.push(this.oh);}
      this.tweens.add({targets:this.oh,x:p.x,y:p.y,duration:500,ease:'Cubic.easeOut',onUpdate:()=>{
        this.bond.clear();this.bond.lineStyle(6,0xffffff,.8);this.bond.beginPath();this.bond.moveTo(HX+HR,HY);this.bond.lineTo(this.oh.x,this.oh.y);this.bond.strokePath();}});
      this.big.setText(t.lab);kit.sfx('pop');
      if(t.lab==='α')kit.toast('α:OH 朝下。接起來是澱粉。','α: OH xuống. Nối lại thành tinh bột.','good',2200);
      else kit.toast('β:OH 朝上。接起來是纖維素。','β: OH lên. Nối lại thành cellulose.','good',2200);
      this.ti++;
      this.time.delayedCall(2500,()=>{if(this.ti<2)this.showRingTask();else this.quiz();});
    }
    async quiz(){
      destroyAll(this,this.R);this.oh=null;kit.state.phase='l1-quiz';
      const ok=await kit.quiz({id:'tang-trap',zh:'澱粉是哪一種?',vi:'Tinh bột thuộc loại nào?',points:10,
        options:[{zh:'是醣,不是糖(不甜)',vi:'Là 醣, không phải 糖 (không ngọt)',correct:true},
          {zh:'是糖,也是甜的',vi:'Là 糖, và ngọt'},{zh:'是糖,不是醣',vi:'Là 糖, không phải 醣'},{zh:'都不是',vi:'Không phải cả hai'}],
        explainZh:'澱粉是醣,但不是糖。越南語都是 carbohydrate,不用分。',explainVi:'Tinh bột là 醣 nhưng không phải 糖. Tiếng Việt đều là carbohydrate, không cần phân biệt.'});
      if(ok)PTS.l1+=10;
      this.scene.start('L2');
    }
  }

  /* ====================== 關卡 2：蓋出雙醣、α 與 β ====================== */
  const MONO={glc:{zh:'葡萄糖',vi:'Glucose',col:C.glc},fru:{zh:'果糖',vi:'Fructose',col:C.fru},gal:{zh:'半乳糖',vi:'Galactose',col:C.gal}};
  const DI=[
    {zh:'蔗糖',en:'Sucrose',vi:'Sucrose · đường mía',note:'你家的砂糖',noteVi:'đường cát nhà bạn',partner:'fru'},
    {zh:'乳糖',en:'Lactose',vi:'Lactose',note:'牛奶',noteVi:'sữa bò',partner:'gal'},
    {zh:'麥芽糖',en:'Maltose',vi:'Maltose',note:'麥芽',noteVi:'mạch nha',partner:'glc'}];
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      this.R=[];this.di=kit.shuffle(DI);this.ri=0;
      kit.hud('單醣接起來,變雙醣、多醣。','Đường đơn nối lại thành đường đôi, đường đa.');
      kit.modal({zh:'關卡 2:蓋出雙醣',vi:'Màn 2: Xây đường đôi',html:`
        <p>單醣 → 雙醣 → 多醣<span class="vn">Đơn → đôi → đa</span></p>
        <p>用醣苷鍵接起來,脫一個水。<span class="vn">Nối bằng liên kết glycosidic, mất 1 phân tử nước.</span></p>
        <p>跟第 3 週的胜肽鍵一樣。<span class="vn">Giống liên kết peptide ở tuần 3.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.startBuild();}}]});
    }
    /* ---- A1：雙醣的另一半 ---- */
    startBuild(){
      destroyAll(this,this.R);const d=this.di[this.ri];this.pw=0;
      kit.state.phase='l2-build';kit.state.round=this.ri;kit.state.target=d.zh;
      this.R.push(box(this,W/2,60,680,84,C.hi),txt(this,W/2,46,`${d.zh} ${d.en}`,32),txt(this,W/2,82,`${d.note} · ${d.noteVi}`,16,'#9bc0cc'));
      this.R.push(token(this,170,300,'葡萄糖',C.glc,66,'Glucose'));
      this.plus=txt(this,290,300,'+',60,'#f2f8fa');this.R.push(this.plus);
      this.slot=this.add.circle(420,300,66).setStrokeStyle(5,0xffffff,.8);this.R.push(this.slot);
      this.tweens.add({targets:this.slot,alpha:.35,yoyo:true,repeat:-1,duration:600});
      this.qm=txt(this,420,300,'?',60,'#f2f8fa');this.R.push(this.qm);
      this.R.push(txt(this,W/2,640,'選另一半',22,'#9bc0cc'));
      this.bondG=this.add.graphics();this.R.push(this.bondG);
      this.trayTok={};
      ['glc','fru','gal'].forEach((k,i)=>{
        const m=MONO[k],t=token(this,130+i*230,760,m.zh,m.col,66,m.vi);t.hit.setInteractive({useHandCursor:true});
        t.hit.on('pointerdown',()=>this.pickMono(k));this.trayTok[k]=t;this.R.push(t);
      });
      kit.hud(`${d.zh} = 葡萄糖 + ?`,`${d.zh} = glucose + ?`);
    }
    pickMono(k){
      if(kit.state.phase!=='l2-build'||kit.modalOpen())return;
      const d=this.di[this.ri],ok=k===d.partner,pm=MONO[d.partner];kit.log({l2:'build',target:d.zh,pick:k,ok});
      if(!ok){this.pw++;WRONG++;shake(this,this.trayTok[k]);
        kit.toast(`${d.zh} = 葡萄糖 + ${pm.zh}。`,`${d.zh} = glucose + ${pm.vi.toLowerCase()}.`,'bad',2500);return;}
      kit.state.phase='l2-build-fx';award2(this.pw?1:3);
      const t=this.add.container(this.trayTok[k].x,this.trayTok[k].y);this.R.push(t);
      const m=MONO[k];t.add([this.add.circle(0,0,66,m.col).setStrokeStyle(3,0xffffff,.55),txt(this,0,-8,m.zh,33,'#10222a'),txt(this,0,30,m.vi,20,'#10222a')]);
      this.tweens.add({targets:t,x:312,y:300,duration:600,ease:'Cubic.easeInOut',onComplete:()=>{
        // 接起來
        this.slot.destroy();this.qm.destroy();this.plus.destroy();this.bondG.fillStyle(0xffffff,1);this.bondG.fillRoundedRect(227,290,28,20,6);
        this.R.push(txt(this,241,392,'醣苷鍵',22,'#f5c542'));
        floatUp(this,241,280,'H₂O','#7dd3fc');kit.sfx('pop');
        this.R.push(txt(this,W/2,470,`${d.zh} ${d.en}`,40,'#f5c542'));
      }});
      kit.toast(`${d.zh} = 葡萄糖 + ${pm.zh}。脫一個水。`,`${d.zh} = glucose + ${pm.vi.toLowerCase()}. Mất 1 nước.`,'good',2600);
      this.time.delayedCall(3000,()=>{this.ri++;if(this.ri<3)this.startBuild();else this.startClass();});
    }
    /* ---- A2：單醣、雙醣、多醣 ---- */
    startClass(){
      destroyAll(this,this.R);kit.state.phase='l2-class-intro';
      runSort(this,{id:'l2-class',phase:'l2-class',each:2,award:award2,chipY:360,cntY:150,
        hudZh:'是單醣、雙醣、還是多醣?',hudVi:'Đường đơn, đôi hay đa?',
        bins:[{x:125,y:790,w:210,h:230,col:0x1d4a59,zh:'單醣',vi:'Đường đơn',size:32},
              {x:360,y:790,w:210,h:230,col:0x24556a,zh:'雙醣',vi:'Đường đôi',size:32},
              {x:595,y:790,w:210,h:230,col:0x2b5f78,zh:'多醣',vi:'Đường đa',size:32}],
        items:[
          {zh:'蔗糖',vi:'Sucrose',bin:1,okZh:'蔗糖 = 雙醣。',okVi:'Sucrose = đường đôi.',badZh:'蔗糖 = 葡萄糖 + 果糖,是雙醣。',badVi:'Sucrose = glucose + fructose, là đường đôi.'},
          {zh:'葡萄糖',vi:'Glucose',bin:0,okZh:'葡萄糖 = 單醣。',okVi:'Glucose = đường đơn.',badZh:'葡萄糖只有一個,是單醣。',badVi:'Glucose chỉ một đơn vị, là đường đơn.'},
          {zh:'澱粉',vi:'Tinh bột',bin:2,okZh:'澱粉 = 多醣。',okVi:'Tinh bột = đường đa.',badZh:'澱粉有很多葡萄糖,是多醣。',badVi:'Tinh bột có rất nhiều glucose, là đường đa.'},
          {zh:'麥芽糖',vi:'Maltose',bin:1,okZh:'麥芽糖 = 雙醣。',okVi:'Maltose = đường đôi.',badZh:'麥芽糖 = 葡萄糖 + 葡萄糖,是雙醣。',badVi:'Maltose = glucose + glucose, là đường đôi.'}],
        onDone:()=>this.startAB()});
    }
    /* ---- B：α 與 β ---- */
    startAB(){
      kit.state.phase='l2-ab-intro';
      kit.hud('α 和 β:差很多。','α và β: khác rất nhiều.');
      kit.modal({zh:'α 和 β:差很多',vi:'α và β: khác rất nhiều',html:`
        <p>你吃得下米飯(α),吃不下木頭(β)。<span class="vn">Ăn được cơm (α), không ăn được gỗ (β).</span></p>
        <p>把卡片分到 α 或 β。<span class="vn">Phân thẻ vào α hoặc β.</span></p>`,
        buttons:[{zh:'開始分類',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.buildAB();}}]});
    }
    buildAB(){
      runSort(this,{id:'l2-ab',phase:'l2-ab',each:2,award:award2,chipY:380,cntY:150,
        hudZh:'這張卡片是 α 還是 β?',hudVi:'Thẻ này là α hay β?',
        bins:[{x:190,y:790,w:300,h:230,col:0x2a6b3f,zh:'α',size:70},{x:530,y:790,w:300,h:230,col:0x7a2f2c,zh:'β',size:70}],
        items:[
          {zh:'OH 朝下',vi:'OH hướng xuống',bin:0,okZh:'α:OH 朝下。',okVi:'α: OH hướng xuống.',badZh:'α:OH 朝下。β:OH 朝上。',badVi:'α: OH xuống. β: OH lên.'},
          {zh:'OH 朝上',vi:'OH hướng lên',bin:1,okZh:'β:OH 朝上。',okVi:'β: OH hướng lên.',badZh:'α:OH 朝下。β:OH 朝上。',badVi:'α: OH xuống. β: OH lên.'},
          {zh:'澱粉',vi:'Tinh bột',bin:0,okZh:'α 接起來是澱粉。',okVi:'α nối lại là tinh bột.',badZh:'α 接起來是澱粉。',badVi:'α nối lại là tinh bột.'},
          {zh:'纖維素',vi:'Cellulose',bin:1,okZh:'β 接起來是纖維素。',okVi:'β nối lại là cellulose.',badZh:'β 接起來是纖維素。',badVi:'β nối lại là cellulose.'},
          {zh:'米飯',vi:'Cơm',bin:0,okZh:'米飯是澱粉(α),能吃。',okVi:'Cơm là tinh bột (α), ăn được.',badZh:'米飯是 α,能吃。',badVi:'Cơm là α, ăn được.'},
          {zh:'木頭',vi:'Gỗ',bin:1,okZh:'木頭是 β,不能消化。',okVi:'Gỗ là β, không tiêu hóa.',badZh:'木頭是 β,不能消化。',badVi:'Gỗ là β, không tiêu hóa.'}],
        onDone:()=>this.quiz()});
    }
    async quiz(){
      kit.state.phase='l2-quiz';
      const ok=await kit.quiz({id:'alpha-beta',zh:'α 和 β 葡萄糖差在哪?',vi:'α và β glucose khác nhau ở đâu?',points:4,
        options:[{zh:'C1 的 OH 朝下或朝上',vi:'OH ở C1 hướng xuống hoặc lên',correct:true},
          {zh:'分子式不同',vi:'Công thức phân tử khác'},{zh:'一個是糖,一個是醣',vi:'Một là 糖, một là 醣'}],
        explainZh:'只差 C1 的 OH 朝向。但差很多:一個能吃,一個不能消化。',explainVi:'Chỉ khác hướng OH ở C1. Nhưng khác rất nhiều: một cái ăn được, một cái không tiêu hóa.'});
      if(ok)PTS.l2+=4;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：三種多醣 + 你的食物 ====================== */
  const FOODS=[
    {icon:'🍜',zh:'phở、bánh mì',vi:'Phở, bánh mì',what:0,res:0,
      whatZh:'phở、bánh mì 是澱粉。',whatVi:'Phở, bánh mì là tinh bột.',resZh:'澱粉消化成葡萄糖,變能量。',resVi:'Tinh bột tiêu hóa thành glucose, thành năng lượng.'},
    {icon:'🥛',zh:'牛奶',vi:'Sữa bò',what:1,res:1,
      whatZh:'牛奶裡的糖是乳糖。',whatVi:'Đường trong sữa là lactose.',resZh:'缺乳糖酶,肚子會痛。',resVi:'Thiếu lactase thì đau bụng.'},
    {icon:'🥬',zh:'蔬菜纖維',vi:'Chất xơ rau',what:2,res:2,
      whatZh:'蔬菜纖維是纖維素。',whatVi:'Chất xơ rau là cellulose.',resZh:'消化不了,但幫助腸道。',resVi:'Không tiêu hóa được, nhưng giúp ruột.'}];
  const WHATS=[{zh:'澱粉',vi:'Tinh bột'},{zh:'乳糖',vi:'Lactose'},{zh:'纖維素',vi:'Cellulose'}];
  const RESULTS=[{zh:'消化成葡萄糖 → 能量',vi:'Thành glucose → năng lượng'},{zh:'缺乳糖酶 → 肚子痛',vi:'Thiếu lactase → đau bụng'},{zh:'消化不了,但幫助腸道',vi:'Không tiêu hóa, nhưng giúp ruột'}];
  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      this.R=[];
      kit.hud('三種多醣,都是葡萄糖。','Ba loại đường đa, đều là glucose.');
      kit.modal({zh:'關卡 3:三種多醣',vi:'Màn 3: Ba loại đường đa',html:`
        <ul><li>澱粉:α,少分支。植物<span class="vn">Tinh bột: α, ít nhánh. Thực vật</span></li>
        <li>肝醣:α,多分支。動物<span class="vn">Glycogen: α, nhiều nhánh. Động vật</span></li>
        <li>纖維素:β,直鏈。骨架<span class="vn">Cellulose: β, mạch thẳng. Khung</span></li></ul>
        <p>澱粉和肝醣,別搞混!<span class="vn">Đừng nhầm tinh bột và glycogen!</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.startSort();}}]});
    }
    startSort(){
      const mk=(zh,vi,bin,okZh,okVi)=>({zh,vi,bin,okZh,okVi});
      runSort(this,{id:'l3-poly',phase:'l3-sort',each:2,award:award3,chipY:350,cntY:150,
        hudZh:'這是哪一種多醣?',hudVi:'Đây là loại đường đa nào?',
        bins:[{x:125,y:790,w:210,h:230,col:0x2a6b3f,zh:'澱粉',vi:'Tinh bột',size:34},
              {x:360,y:790,w:210,h:230,col:0x7a2f2c,zh:'肝醣',vi:'Glycogen',size:34},
              {x:595,y:790,w:210,h:230,col:0x4a3a6f,zh:'纖維素',vi:'Cellulose',size:30}],
        items:[
          mk('α · 少分支','α, ít nhánh',0,'α、少分支 = 澱粉。','α, ít nhánh = tinh bột.'),
          mk('α · 多分支','α, nhiều nhánh',1,'α、多分支 = 肝醣。','α, nhiều nhánh = glycogen.'),
          mk('β · 直鏈','β, mạch thẳng',2,'β、直鏈 = 纖維素。','β, mạch thẳng = cellulose.'),
          mk('植物 · α','Thực vật, α',0,'植物澱粉,動物肝醣。','Thực vật: tinh bột. Động vật: glycogen.'),
          mk('動物 · 肝','Động vật, gan',1,'肝醣存在肝臟。','Glycogen nằm ở gan.'),
          mk('骨架','Khung',2,'纖維素是骨架。','Cellulose là khung.'),
          mk('分支多 出口多','Nhiều nhánh, nhiều lối ra',1,'分支多 = 出口多 = 肝醣。','Nhiều nhánh = nhiều lối ra = glycogen.')],
        onDone:()=>this.startBranch()});
    }
    /* ---- 分支 = 出口 ---- */
    startBranch(){
      destroyAll(this,this.R);kit.state.phase='l3-branch';this.running=false;
      const g=this.add.graphics();this.R.push(g);
      const ends=[[],[]],roots=[{x:180,y:590},{x:540,y:590}];
      g.lineStyle(6,0x9bc0cc,1);
      // 澱粉：直鏈 + 一個小分支（少分支）
      const seg=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.strokePath();};
      seg(180,590,180,330);seg(180,470,255,410);ends[0].push({x:180,y:330},{x:255,y:410});
      // 肝醣：遞迴分支（多分支）
      const rec=(x,y,ang,len,dep)=>{
        const nx=x+Math.cos(ang)*len,ny=y+Math.sin(ang)*len;seg(x,y,nx,ny);
        if(dep===0){ends[1].push({x:nx,y:ny});return;}
        rec(nx,ny,ang-.5,len*.72,dep-1);rec(nx,ny,ang+.5,len*.72,dep-1);};
      rec(540,590,-Math.PI/2,95,3);
      g.fillStyle(C.glc,1);ends.forEach(e=>e.forEach(p=>g.fillCircle(p.x,p.y,9)));
      this.ends=ends;this.roots=roots;
      this.R.push(txt(this,180,640,'澱粉',30),txt(this,540,640,'肝醣',30),txt(this,180,672,'Tinh bột',16,'#9bc0cc'),txt(this,540,672,'Glycogen',16,'#9bc0cc'));
      this.R.push(txt(this,W/2,150,'綠點 = 出口',22,'#49c96f'),txt(this,W/2,185,'Chấm xanh = lối ra',16,'#9bc0cc'));
      this.barA=this.add.rectangle(60,720,2,22,C.glc).setOrigin(0,.5);this.barG=this.add.rectangle(420,720,2,22,C.glc).setOrigin(0,.5);this.R.push(this.barA,this.barG);
      this.R.push(txt(this,W/2,760,'放出的糖',20,'#9bc0cc'));
      this.cA=0;this.cG=0;
      this.rel=btn(this,W/2,850,320,110,C.glc,'放糖','Nhả đường',()=>this.release());this.R.push(this.rel);
      kit.hud('點「放糖」,看哪一個放得快。','Chạm "Nhả đường", xem cái nào nhả nhanh.');
    }
    release(){
      if(this.running)return;this.running=true;this.rel.disabled=true;kit.sfx('pop');
      let tick=0;
      this.time.addEvent({delay:320,repeat:7,callback:()=>{
        tick++;
        this.ends.forEach((arr,k)=>{
          arr.forEach(p=>{
            const dx=p.x-this.roots[k].x,dy=p.y-this.roots[k].y,L=Math.hypot(dx,dy)||1;
            const t=this.add.circle(p.x,p.y,9,C.glc);this.R.push(t);
            this.tweens.add({targets:t,x:p.x+dx/L*70,y:p.y+dy/L*70,alpha:0,duration:800,onComplete:()=>t.destroy()});
          });
          if(k===0)this.cA+=arr.length;else this.cG+=arr.length;
        });
        this.barA.width=2+this.cA*3.75;this.barG.width=2+this.cG*3.75;kit.state.released={starch:this.cA,glycogen:this.cG};
        if(tick>=8)this.time.delayedCall(1200,()=>this.branchQuiz());
      }});
    }
    async branchQuiz(){
      kit.state.phase='l3-branch-quiz';
      const ok=await kit.quiz({id:'fast-release',zh:'動物要快速放糖。用哪一個?',vi:'Động vật cần nhả đường nhanh. Dùng loại nào?',points:6,
        options:[{zh:'肝醣(分支多)',vi:'Glycogen (nhiều nhánh)',correct:true},{zh:'澱粉(少分支)',vi:'Tinh bột (ít nhánh)'},{zh:'纖維素(直鏈)',vi:'Cellulose (mạch thẳng)'}],
        explainZh:'分支多 = 出口多。放糖快。肝醣存在肝臟。',explainVi:'Nhiều nhánh = nhiều lối ra, nhả nhanh. Glycogen nằm ở gan.'});
      if(ok)PTS.l3+=6;
      this.fi=0;this.startFood();
    }
    /* ---- 你的食物 ---- */
    startFood(){
      destroyAll(this,this.R);const f=FOODS[this.fi];this.step=0;this.pw=0;
      kit.state.phase='l3-food-what';kit.state.food=f.zh;
      this.R.push(box(this,W/2,250,420,300,C.hi),txt(this,W/2,190,f.icon,70),txt(this,W/2,290,f.zh,34),txt(this,W/2,330,f.vi,18,'#9bc0cc'));
      this.R.push(txt(this,W/2,125,`第 ${this.fi+1} 種食物 · ${this.fi+1}/3`,20,'#9bc0cc'));
      this.btns=[];
      WHATS.forEach((w,i)=>{const b=btn(this,120+i*240,640,215,120,C.c3,w.zh,w.vi,()=>this.pickWhat(i),30);this.btns.push(b);this.R.push(b);});
      kit.hud('這個食物裡,主要是什麼醣?','Trong thức ăn này chủ yếu là 醣 nào?');
    }
    pickWhat(i){
      if(kit.state.phase!=='l3-food-what')return;const f=FOODS[this.fi],ok=i===f.what;kit.log({l3:'food-what',food:f.zh,pick:i,ok});
      if(!ok){this.pw++;WRONG++;kit.toast(f.whatZh,f.whatVi,'bad',2300);return;}
      kit.state.phase='l3-food-fx';award3(this.pw?0:1);kit.toast(f.whatZh,f.whatVi,'good',1700);
      this.time.delayedCall(1800,()=>this.startResult());
    }
    startResult(){
      this.btns.forEach(b=>b.destroy());this.btns=[];this.pw=0;kit.state.phase='l3-food-res';
      const f=FOODS[this.fi];
      RESULTS.forEach((r,i)=>{const b=btn(this,W/2,520+i*125,600,105,C.hi,r.zh,r.vi,()=>this.pickRes(i),28);b.r.setFillStyle(0xcfe6ee);this.btns.push(b);this.R.push(b);});
      kit.hud(`${f.zh}:吃下去會怎樣?`,`${f.vi}: ăn vào thì sao?`);
    }
    pickRes(i){
      if(kit.state.phase!=='l3-food-res')return;const f=FOODS[this.fi],ok=i===f.res;kit.log({l3:'food-res',food:f.zh,pick:i,ok});
      if(!ok){this.pw++;WRONG++;kit.toast(f.resZh,f.resVi,'bad',2500);return;}
      kit.state.phase='l3-food-fx';award3(this.pw?0:2);kit.toast(f.resZh,f.resVi,'good',2000);
      this.time.delayedCall(2200,()=>{this.fi++;if(this.fi<3)this.startFood();else this.finalQuiz();});
    }
    async finalQuiz(){
      destroyAll(this,this.R);kit.state.phase='l3-quiz';
      const ok=await kit.quiz({id:'starch-glycogen',zh:'澱粉和肝醣差在哪?',vi:'Tinh bột và glycogen khác nhau ở đâu?',points:4,
        options:[{zh:'分支多少',vi:'Số nhánh nhiều hay ít',correct:true},{zh:'一個 α,一個 β',vi:'Một α, một β'},{zh:'組成不同(不是葡萄糖)',vi:'Thành phần khác (không phải glucose)'}],
        explainZh:'都是葡萄糖用 α1→4 接。差別在分支多少。',explainVi:'Đều là glucose nối α1→4. Khác ở số nhánh.'});
      if(ok)PTS.l3+=4;
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:WRONG,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'糖 = 甜;醣 = 所有碳水化合物。澱粉是醣,不是糖',vi:'糖 = ngọt; 醣 = mọi carbohydrate. Tinh bột là 醣, không phải 糖'},
        {zh:'α:OH 朝下 → 澱粉(能吃);β:OH 朝上 → 纖維素(不能消化)',vi:'α: OH xuống → tinh bột (ăn được); β: OH lên → cellulose (không tiêu hóa)'},
        {zh:'蔗糖、乳糖、麥芽糖都有葡萄糖;接起來脫一個水',vi:'Sucrose, lactose, maltose đều có glucose; nối lại mất 1 nước'},
        {zh:'植物澱粉,動物肝醣。肝醣分支多,放糖快',vi:'Thực vật: tinh bột. Động vật: glycogen. Nhiều nhánh, nhả nhanh'}]});
    }
  }

  return [L1,L2,L3];
  }
  kit.start(defineScenes);
})();
