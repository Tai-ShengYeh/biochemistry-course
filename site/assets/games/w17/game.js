/* 第 17 週 · 身體調度中心（Trung tâm điều phối cơ thể）
   內容依據：site/vi-a2/w17.html 投影片
   - 器官分工：肝臟=總指揮（調節血糖、做酮體、做尿素）；骨骼肌=自己用（存肝醣只給自己）；脂肪組織=倉庫（存脂肪、飢餓時放出）；腦=大客戶（只吃葡萄糖、不能燒脂肪酸）
   - 肌肉沒有葡萄糖-6-磷酸酶，葡萄糖出不了細胞；肝有，所以肝的肝醣能給全身
   - 脂肪酸過不了血腦障壁；肝醣 → 醣質新生 → 酮體（酮體可過血腦障壁）
   - 飽食：胰島素＝儲存、血糖高；肝吸收葡萄糖做肝醣、脂肪組織儲存脂肪
   - 飢餓：升糖素＝動員、血糖低；肝放出葡萄糖、脂肪組織放出脂肪酸
   - 糖尿病：不能用葡萄糖 → 燒脂肪 → 酮體(酸)過多 → 血液 pH 下降 → 酮酸中毒
   - 第一型：胰島素做不出來（免疫破壞胰島細胞）；第二型：有胰島素細胞不理它（長期肥胖→受體遲鈍）
   配分：關卡1 34 分、關卡2 33 分、關卡3 33 分，共 100 分。 */
(function(){
  'use strict';
  const kit=GameKit.create({week:17,gameId:'w17_game',gameName:'遊戲：身體調度中心',
    titleZh:'第 17 週 · 身體調度中心',titleVi:'Tuần 17 · Trung tâm điều phối cơ thể',width:720,height:960});
  const W=720,H=960;
  const F='"Noto Sans TC","Microsoft JhengHei","PingFang TC","Be Vietnam Pro",sans-serif';
  const C={atp:0xf5c542,glc:0x49c96f,fa:0xf5c542,ket:0xe56b3c,bad:0xf25c54,good:0x49c96f,
    panel:0x13323e,hi:0x1a4252,line:0x27586b,ins:0x2f7fc4,glu:0xe58a2f};
  const PTS={l1:0,l2:0,l3:0};
  const WRONG={n:0};
  const qs=new URLSearchParams(location.search);

  function txt(s,x,y,str,size,color,extra){
    return s.add.text(x,y,str,Object.assign({fontFamily:F,fontSize:Math.round(Math.max(22,size*1.15))+'px',color:color||'#f2f8fa',fontStyle:'bold',align:'center'},extra||{})).setOrigin(.5);
  }
  function box(s,x,y,w,h,fill,stroke){return s.add.rectangle(x,y,w,h,fill==null?C.panel:fill).setStrokeStyle(2,stroke==null?C.line:stroke);}
  function floatUp(s,x,y,str,color){const t=txt(s,x,y,str,26,color||'#f5c542');s.tweens.add({targets:t,y:y-70,alpha:0,duration:900,onComplete:()=>t.destroy()});}
  /* 大按鈕：rect 可點；lines=[{t,size,color,dy}] */
  function btn(s,x,y,w,h,fill,lines,cb,stroke){
    const r=s.add.rectangle(x,y,w,h,fill).setStrokeStyle(4,stroke==null?0xffffff:stroke,.55).setInteractive({useHandCursor:true});
    const ts=lines.map(l=>txt(s,x,y+(l.dy||0),l.t,l.size,l.color,l.extra));
    r.on('pointerdown',()=>{if(kit.modalOpen())return;cb(r);});
    return {r,ts,x,y};
  }
  function flash(s,r,color){const o=r.fillColor;r.setFillStyle(color);s.time.delayedCall(450,()=>{if(r.scene)r.setFillStyle(o);});}

  function defineScenes(){
  /* ====================== 關卡 1：器官分工 ====================== */
  const ORG=[
    {zh:'肝臟',vi:'Gan',role:'總指揮',icon:'🏭',color:0x7a3b2e},
    {zh:'骨骼肌',vi:'Cơ xương',role:'自己用',icon:'💪',color:0x2f6f8b},
    {zh:'脂肪組織',vi:'Mô mỡ',role:'倉庫',icon:'📦',color:0x8a7226},
    {zh:'腦',vi:'Não',role:'大客戶',icon:'🧠',color:0x6b4f8b}];
  const CARDS=[
    {zh:'血糖低了，誰放出葡萄糖？',vi:'Đường huyết thấp, ai thải glucose?',a:0,
      why:'肝臟能放出葡萄糖，調節血糖。',viw:'Gan thải glucose, điều hòa đường huyết.'},
    {zh:'誰只吃葡萄糖？',vi:'Ai chỉ ăn glucose?',a:3,
      why:'腦只吃葡萄糖，不能燒脂肪酸。',viw:'Não chỉ ăn glucose, không đốt acid béo.'},
    {zh:'誰存脂肪？',vi:'Ai dự trữ mỡ?',a:2,
      why:'脂肪組織是倉庫，存脂肪。',viw:'Mô mỡ là kho, dự trữ mỡ.'},
    {zh:'誰做酮體、做尿素？',vi:'Ai làm thể ceton, ure?',a:0,
      why:'肝臟做酮體，也做尿素。',viw:'Gan làm thể ceton và ure.'},
    {zh:'誰的肝醣只給自己用？',vi:'Glycogen của ai chỉ dùng cho mình?',a:1,
      why:'骨骼肌的肝醣只給自己。',viw:'Glycogen cơ chỉ dùng cho cơ.'},
    {zh:'運動時，誰補血糖？',vi:'Khi vận động, ai bổ sung đường huyết?',a:0,
      why:'肌肉肝醣不補血糖。是肝臟！',viw:'Glycogen cơ không bổ sung đường huyết. Là gan!'},
    {zh:'飢餓時，誰放出脂肪酸？',vi:'Khi đói, ai thải acid béo?',a:2,
      why:'脂肪組織飢餓時放出脂肪酸。',viw:'Mô mỡ thải acid béo khi đói.'},
    {zh:'誰的肝醣能給全身用？',vi:'Glycogen của ai dùng cho cả cơ thể?',a:0,
      why:'肝有葡萄糖-6-磷酸酶，肌肉沒有。',viw:'Gan có glucose-6-phosphatase, cơ thì không.'}];

  class L1 extends Phaser.Scene{
    constructor(){super('L1');}
    create(){
      kit.state.level=1;kit.state.phase='l1-intro';kit.setLevel('關卡 1/3');
      this.cards=kit.shuffle(CARDS);this.idx=0;this.cur=null;this.missed=false;this.okFirst=0;
      txt(this,W/2,40,'身體四個角色  4 vai trò',18,'#9bc0cc');
      this.st=ORG.map((o,i)=>{
        const x=i%2?530:190,y=i<2?200:470;
        const b=btn(this,x,y,320,230,o.color,[
          {t:o.icon,size:44,dy:-72},{t:o.zh,size:30,dy:-18},{t:o.vi,size:17,dy:20,color:'#d7e9ee'},{t:o.role,size:20,dy:64,color:'#f5c542'}],
          ()=>this.pick(i));
        return b;
      });
      // 需求卡
      box(this,W/2,760,660,200,C.hi);
      txt(this,W/2,690,'需求卡  Thẻ yêu cầu',16,'#9bc0cc');
      this.cardIcon=txt(this,W/2,760,'📋',46);
      this.cardNo=txt(this,W/2,830,'',20,'#f5c542');
      this.dots=[];for(let i=0;i<8;i++)this.dots.push(this.add.circle(W/2-175+i*50,905,12,0x23404b).setStrokeStyle(2,0xffffff,.4));
      kit.hud('點最適合的器官。','Chạm cơ quan phù hợp nhất.');
      if(qs.get('level')&&qs.get('level')!=='1'){this.scene.start('L'+qs.get('level'));return;}
      kit.modal({zh:'關卡 1：器官分工',vi:'Màn 1: Phân công cơ quan',html:`
        <p>身體像一間工廠。每個器官有自己的工作。<span class="vn">Cơ thể như một nhà máy. Mỗi cơ quan một việc.</span></p>
        <p>看需求卡，點對的器官。<span class="vn">Xem thẻ yêu cầu, chạm đúng cơ quan.</span></p>
        <p>共 8 張。第一次就對才得分。<span class="vn">Có 8 thẻ. Đúng ngay lần đầu mới có điểm.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.next();}}]});
    }
    next(){
      if(this.idx>=this.cards.length){this.quiz();return;}
      kit.state.phase='l1-play';
      const c=this.cards[this.idx];this.cur=c;this.missed=false;
      kit.state.current={idx:this.idx,answer:c.a};
      this.cardNo.setText(`第 ${this.idx+1} / 8 張  Thẻ ${this.idx+1}`);
      this.cardIcon.setText('📋');
      kit.hud(c.zh,c.vi);
      this.tweens.add({targets:this.cardIcon,scale:{from:.4,to:1},duration:300,ease:'Back.easeOut'});
    }
    pick(i){
      if(!this.cur||kit.state.phase!=='l1-play')return;
      const c=this.cur,ok=i===c.a,st=this.st[i];
      kit.log({l1:this.idx,pick:i,ok,first:!this.missed});
      if(ok){
        kit.state.phase='l1-wait';
        flash(this,st.r,0x2f9e57);kit.sfx('coin');
        if(!this.missed){PTS.l1+=3;kit.addScore(3);this.okFirst++;floatUp(this,st.x,st.y-60,'+3');}
        this.dots[this.idx].setFillStyle(this.missed?0xf5c542:C.good);
        kit.toast('對！'+c.why,'Đúng! '+c.viw,'good',1700);
        this.idx++;this.cur=null;
        this.time.delayedCall(1400,()=>this.next());
      }else{
        WRONG.n++;this.missed=true;
        flash(this,st.r,0xa8362f);
        kit.toast(c.why,c.viw,'bad',2300);
        const right=this.st[c.a].r;
        this.tweens.add({targets:right,alpha:.45,yoyo:true,repeat:2,duration:160});
      }
    }
    async quiz(){
      kit.state.phase='l1-quiz';
      const ok=await kit.quiz({id:'muscle-glycogen',zh:'肌肉肝醣為什麼不能補血糖？',vi:'Vì sao glycogen cơ không bổ sung đường huyết?',points:10,
        options:[{zh:'肌肉沒有葡萄糖-6-磷酸酶',vi:'Cơ không có glucose-6-phosphatase',correct:true},
          {zh:'肌肉沒有肝醣',vi:'Cơ không có glycogen'},
          {zh:'肌肉的肝醣太少',vi:'Glycogen cơ quá ít'}],
        explainZh:'少了它，葡萄糖出不了細胞。肝有，所以肝的肝醣給全身。',
        explainVi:'Thiếu nó, glucose không ra khỏi tế bào. Gan có, nên glycogen gan dùng cho cả cơ thể.'});
      if(ok){PTS.l1+=10;}else WRONG.n++;
      this.scene.start('L2');
    }
  }

  /* ====================== 關卡 2：飽食 vs 飢餓 開關 ====================== */
  class L2 extends Phaser.Scene{
    constructor(){super('L2');}
    create(){
      kit.state.level=2;kit.state.phase='l2-intro';kit.setLevel('關卡 2/3');
      this.DUR=30;this.g=55;this.dg=55;this.sec=0;this.goodSec=0;this.cd=0;this.running=false;this.lastWarn=-9;
      this.meals=[2,9,16,23];
      // 血糖表
      txt(this,W/2,40,'血糖  Đường huyết',20,'#9bc0cc');
      this.add.rectangle(W/2,110,600,56,0x0d232c).setStrokeStyle(3,C.line);
      txt(this,60+600*.55,160,'安全  An toàn',16,'#49c96f');
      txt(this,70,160,'低',16,'#f25c54');txt(this,650,160,'高',16,'#f25c54');
      this.fill=this.add.rectangle(60,110,10,48,C.good).setOrigin(0,.5);
      this.add.rectangle(60+600*.55,110,600*.3,56,0xffffff,.22).setStrokeStyle(3,C.good,.9);
      this.mark=this.add.rectangle(60,110,8,76,0xffffff);
      this.gTxt=txt(this,W/2,215,'55',34,'#f2f8fa');
      // 器官
      this.liver=box(this,190,360,320,200,0x7a3b2e).setStrokeStyle(3,0xffffff,.4);
      txt(this,190,300,'肝臟  Gan',24);
      this.liverSt=txt(this,190,390,'待命',26,'#f5c542');
      this.fat=box(this,530,360,320,200,0x8a7226).setStrokeStyle(3,0xffffff,.4);
      txt(this,530,300,'脂肪組織  Mô mỡ',22);
      this.fatSt=txt(this,530,390,'待命',26,'#f5c542');
      this.eatTxt=txt(this,W/2,500,'',34,'#f5c542');
      // 兩顆激素按鈕
      this.bIns=btn(this,190,680,320,200,C.ins,[{t:'胰島素',size:38,dy:-55},{t:'Insulin',size:20,dy:-12},{t:'儲存  Dự trữ',size:22,dy:30},{t:'血糖高時按',size:18,dy:70,color:'#d7e9ee'}],()=>this.press('ins'));
      this.bGlu=btn(this,530,680,320,200,C.glu,[{t:'升糖素',size:38,dy:-55},{t:'Glucagon',size:20,dy:-12},{t:'動員  Huy động',size:22,dy:30},{t:'血糖低時按',size:18,dy:70,color:'#10222a'}],()=>this.press('glu'));
      this.bGlu.ts[3].setColor('#10222a');this.bGlu.ts[0].setColor('#10222a');this.bGlu.ts[1].setColor('#10222a');this.bGlu.ts[2].setColor('#10222a');
      this.timerTxt=txt(this,W/2,860,'',26,'#f2f8fa');
      this.okTxt=txt(this,W/2,910,'',20,'#49c96f');
      kit.hud('血糖高按胰島素，血糖低按升糖素。','Đường huyết cao: insulin. Thấp: glucagon.');
      kit.modal({zh:'關卡 2：飽食與飢餓',vi:'Màn 2: No và đói',html:`
        <p>吃飯時血糖升高。不吃時血糖慢慢下降。<span class="vn">Ăn cơm thì đường huyết tăng. Không ăn thì giảm dần.</span></p>
        <ul><li>血糖高：放<b>胰島素</b>（儲存）<span class="vn">Cao: insulin (dự trữ)</span></li>
        <li>血糖低：放<b>升糖素</b>（動員）<span class="vn">Thấp: glucagon (huy động)</span></li></ul>
        <p>讓血糖留在綠色區，共 30 秒。<span class="vn">Giữ đường huyết trong vùng xanh, 30 giây.</span></p>`,
        buttons:[{zh:'開始 30 秒',vi:'Bắt đầu 30 giây',primary:true,onClick:()=>this.go()}]});
      if(qs.get('level')==='3'){this.scene.start('L3');}
    }
    go(){
      this.running=true;kit.state.phase='l2-play';
      this.tick=this.time.addEvent({delay:1000,loop:true,callback:()=>this.second()});
      this.second(true);
    }
    status(l,f,ms){
      this.liverSt.setText(l);this.fatSt.setText(f);
      this.time.delayedCall(ms||1500,()=>{if(this.running){this.liverSt.setText('待命');this.fatSt.setText('待命');}});
    }
    dot(x0,y0,x1,y1,label,color,delay){
      const c=this.add.container(x0,y0).setAlpha(0);
      c.add([this.add.circle(0,0,22,color).setStrokeStyle(2,0xffffff,.6),txt(this,0,0,label,12,'#10222a')]);
      this.tweens.add({targets:c,alpha:1,x:x1,y:y1,duration:700,delay:delay||0,ease:'Cubic.easeInOut',onComplete:()=>this.tweens.add({targets:c,alpha:0,duration:200,onComplete:()=>c.destroy()})});
    }
    press(k){
      if(!this.running||this.cd>0||kit.modalOpen())return;
      this.cd=1;const before=this.g;
      if(k==='ins'){
        this.g-=20;kit.sfx('tap');
        this.status('吸糖存肝醣','存脂肪',1600);
        this.dot(W/2,215,190,360,'G',C.glc);this.dot(W/2,215,530,360,'G',C.glc,150);
        kit.toast('胰島素：肝吸收葡萄糖做肝醣；脂肪組織儲存脂肪。','Insulin: gan hấp thu glucose tạo glycogen; mô mỡ dự trữ mỡ.',before>=45?'good':'bad',1600);
      }else{
        this.g+=20;kit.sfx('tap');
        this.status('放出葡萄糖','放出脂肪酸',1600);
        this.dot(190,360,W/2,215,'G',C.glc);this.dot(530,360,W/2,215,'FA',C.fa,150);
        kit.toast('升糖素：肝放出葡萄糖；脂肪組織放出脂肪酸。','Glucagon: gan thải glucose; mô mỡ thải acid béo.',before<=65?'good':'bad',1600);
      }
      if(k==='ins'&&before<40)kit.toast('血糖已經低了！要放升糖素。','Đường huyết đã thấp! Cần glucagon.','bad',1800);
      if(k==='glu'&&before>70)kit.toast('血糖已經高了！要放胰島素。','Đường huyết đã cao! Cần insulin.','bad',1800);
      if((k==='ins'&&before<40)||(k==='glu'&&before>70))WRONG.n++;
      kit.log({l2:'press',k,before:Math.round(before)});
      this.g=Phaser.Math.Clamp(this.g,0,100);
    }
    second(first){
      if(!first)this.sec++;
      const left=this.DUR-this.sec;this.timerTxt.setText(`剩下 ${left} 秒  Còn ${left}s`);
      if(!first){
        if(this.g>=40&&this.g<=70)this.goodSec++;
        this.okTxt.setText(`安全 ${this.goodSec} 秒  An toàn ${this.goodSec}s`);
        if(this.meals.includes(this.sec)){
          this.g=Math.min(100,this.g+30);
          this.eatTxt.setText('🍚 吃飯了！ Ăn cơm!');kit.sfx('pop');
          this.tweens.add({targets:this.eatTxt,scale:{from:.5,to:1},duration:300,ease:'Back.easeOut'});
          this.time.delayedCall(1500,()=>this.eatTxt.setText(''));
        }
        if(this.sec-this.lastWarn>=3){
          if(this.g>80){this.lastWarn=this.sec;kit.toast('血糖太高！放胰島素。','Đường huyết quá cao! Thả insulin.','bad',1300);}
          else if(this.g<30){this.lastWarn=this.sec;kit.toast('血糖太低！放升糖素。','Đường huyết quá thấp! Thả glucagon.','bad',1300);}
        }
      }
      if(left<=0)this.end();
    }
    update(t,dt){
      if(!this.running)return;
      const s=dt/1000;
      this.g=Phaser.Math.Clamp(this.g-3*s,0,100);
      this.cd=Math.max(0,this.cd-s);
      this.dg+=(this.g-this.dg)*Math.min(1,s*6);
      const x=60+600*this.dg/100;
      this.fill.width=Math.max(4,x-60);this.mark.x=x;
      const inR=this.g>=40&&this.g<=70;
      this.fill.setFillStyle(inR?C.good:C.bad);
      this.gTxt.setText(Math.round(this.g));this.gTxt.setColor(inR?'#49c96f':'#f25c54');
      const a=this.cd>0?.5:1;this.bIns.r.setAlpha(a);this.bGlu.r.setAlpha(a);
      kit.state.glucose=Math.round(this.g);kit.state.goodSec=this.goodSec;
    }
    async end(){
      this.running=false;this.tick.remove();kit.state.phase='l2-quiz';
      const pts=Math.round(Math.min(this.goodSec,this.DUR)/this.DUR*23);PTS.l2+=pts;kit.addScore(pts);
      kit.toast(`血糖控制 +${pts} 分`,`Điều khiển đường huyết +${pts} điểm`,'good',1500);
      const a=await kit.quiz({id:'fed-hormone',zh:'飽食時，哪個激素下命令？',vi:'Khi no, hormone nào ra lệnh?',points:5,
        options:[{zh:'胰島素：儲存',vi:'Insulin: dự trữ',correct:true},{zh:'升糖素：動員',vi:'Glucagon: huy động'},{zh:'兩個都不是',vi:'Không cái nào'}],
        explainZh:'飽食：血糖高，胰島素下令儲存。',explainVi:'No: đường huyết cao, insulin ra lệnh dự trữ.'});
      if(a)PTS.l2+=5;else WRONG.n++;
      const b=await kit.quiz({id:'fasting-adipose',zh:'飢餓時，脂肪組織做什麼？',vi:'Khi đói, mô mỡ làm gì?',points:5,
        options:[{zh:'放出脂肪酸',vi:'Thải acid béo',correct:true},{zh:'儲存脂肪',vi:'Dự trữ mỡ'},{zh:'吸收葡萄糖做肝醣',vi:'Hấp thu glucose tạo glycogen'}],
        explainZh:'飢餓：血糖低，升糖素下令動員。',explainVi:'Đói: đường huyết thấp, glucagon ra lệnh huy động.'});
      if(b)PTS.l2+=5;else WRONG.n++;
      this.scene.start('L3');
    }
  }

  /* ====================== 關卡 3：餵飽腦 + 糖尿病 ====================== */
  const SRC={
    gly:{zh:'肝醣',vi:'Glycogen (gan)'},
    gng:{zh:'醣質新生',vi:'Tân tạo glucose'},
    ket:{zh:'酮體',vi:'Thể ceton'},
    fa:{zh:'脂肪酸',vi:'Acid béo'},
    mus:{zh:'肌肉肝醣',vi:'Glycogen cơ'}};
  const STAGES=[
    {k:'gly',zh:'剛開始飢餓。餵腦吃什麼？',vi:'Vừa bắt đầu đói. Cho não ăn gì?',ok:'肝醣放出葡萄糖，腦有得吃。',viok:'Glycogen gan thải glucose, não có ăn.'},
    {k:'gng',zh:'肝醣用完了。腦怎麼辦？',vi:'Glycogen hết rồi. Não làm sao?',ok:'醣質新生：做新的葡萄糖。',viok:'Tân tạo glucose: làm glucose mới.'},
    {k:'ket',zh:'飢餓更久。還有什麼可以餵腦？',vi:'Đói lâu hơn. Còn gì cho não?',ok:'酮體可以過血腦障壁。',viok:'Thể ceton qua được hàng rào máu não.'}];
  const CLUES=[
    {zh:'免疫破壞胰島細胞',vi:'Miễn dịch phá hủy tế bào đảo tụy',a:0},
    {zh:'長期肥胖，受體遲鈍',vi:'Béo phì lâu năm, thụ thể chậm',a:1},
    {zh:'胰島素做不出來',vi:'Không làm ra insulin',a:0},
    {zh:'有胰島素，細胞不理它',vi:'Có insulin, tế bào phớt lờ',a:1}];
  const CHAIN=[
    {zh:'不能用葡萄糖',vi:'Không dùng được glucose'},
    {zh:'燒脂肪',vi:'Đốt mỡ'},
    {zh:'酮體過多',vi:'Thể ceton quá nhiều'},
    {zh:'pH 下降',vi:'pH máu giảm'},
    {zh:'酮酸中毒',vi:'Nhiễm toan ceton'}];

  class L3 extends Phaser.Scene{
    constructor(){super('L3');}
    create(){
      kit.state.level=3;kit.state.phase='l3-intro';kit.setLevel('關卡 3/3');
      this.stage=0;this.stageMiss=false;this.fed=0;
      this.buildA();
      kit.modal({zh:'關卡 3：餵飽腦',vi:'Màn 3: Nuôi não',html:`
        <p>腦只吃葡萄糖。脂肪酸過不了血腦障壁。<span class="vn">Não chỉ ăn glucose. Acid béo không qua hàng rào máu não.</span></p>
        <p>長時間飢餓，你要一步一步餵腦。<span class="vn">Đói lâu, bạn phải nuôi não từng bước.</span></p>
        <p>之後看一個糖尿病的案例。<span class="vn">Sau đó xem ca đái tháo đường.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.stageStart();}}]});
    }
    /* ---------- A：餵飽腦 ---------- */
    buildA(){
      this.brain=box(this,W/2,120,640,140,0x6b4f8b).setStrokeStyle(3,0xffffff,.5);
      txt(this,130,120,'🧠',52);txt(this,300,95,'腦  Não',32);
      this.brainSt=txt(this,400,150,'需要葡萄糖  Cần glucose',18,'#f5c542');
      this.wall=this.add.rectangle(W/2,245,660,46,0xf25c54,.9).setStrokeStyle(3,0xffffff,.6);
      txt(this,W/2,245,'血腦障壁  Hàng rào máu não',17,'#fff');
      // 階段指示
      this.chips=STAGES.map((st,i)=>{
        const x=130+i*230;
        const r=this.add.rectangle(x,320,200,56,0x23404b).setStrokeStyle(3,0xffffff,.4);
        const t=txt(this,x,320,SRC[st.k].zh,20,'#9bc0cc');
        if(i<2)txt(this,x+115,320,'→',22,'#9bc0cc');
        return {r,t};
      });
      const pos=kit.shuffle([[190,470],[530,470],[190,630],[530,630],[360,790]]);
      this.items={};
      ['gly','gng','ket','fa','mus'].forEach((k,i)=>{
        const p=pos[i];
        const col=k==='fa'?0x8a7226:k==='mus'?0x2f6f8b:0x1f6f8b;
        const b=btn(this,p[0],p[1],320,130,col,[{t:SRC[k].zh,size:30,dy:-18},{t:SRC[k].vi,size:17,dy:26,color:'#d7e9ee'}],()=>this.pickA(k));
        this.items[k]=b;
      });
    }
    stageStart(){
      kit.state.phase='l3-a';this.stageMiss=false;
      const s=STAGES[this.stage];
      kit.state.current={part:'A',stage:this.stage,answer:s.k};
      kit.hud(s.zh,s.vi);
      this.chips.forEach((c,i)=>{c.r.setStrokeStyle(i===this.stage?5:3,i===this.stage?0xf5c542:0xffffff,i===this.stage?1:.4);});
    }
    fly(k,passes){
      const b=this.items[k];
      const c=this.add.circle(b.x,b.y,34,passes?C.glc:C.fa).setStrokeStyle(3,0xffffff,.7);
      const l=txt(this,b.x,b.y,SRC[k].zh,14,'#10222a');
      const grp=[c,l];
      if(passes){
        this.tweens.add({targets:grp,x:W/2,y:130,duration:900,ease:'Cubic.easeIn',onComplete:()=>grp.forEach(o=>o.destroy())});
      }else{
        this.tweens.add({targets:grp,y:290,duration:500,ease:'Cubic.easeIn',onComplete:()=>{
          this.cameras.main.shake(180,.006);
          this.tweens.add({targets:grp,y:b.y,alpha:0,duration:500,onComplete:()=>grp.forEach(o=>o.destroy())});}});
      }
    }
    pickA(k){
      if(kit.state.phase!=='l3-a')return;
      const s=STAGES[this.stage];
      const it=this.items[k];
      kit.log({l3a:this.stage,pick:k,ok:k===s.k});
      if(k===s.k){
        kit.state.phase='l3-wait';kit.sfx('coin');
        flash(this,it.r,0x2f9e57);
        if(!this.stageMiss){PTS.l3+=4;kit.addScore(4);floatUp(this,it.x,it.y-70,'+4');}
        this.fly(k,true);
        this.brain.setFillStyle(0x7d5fa3);this.time.delayedCall(500,()=>this.brain.setFillStyle(0x6b4f8b));
        this.chips[this.stage].r.setFillStyle(0x2f9e57);this.chips[this.stage].t.setColor('#fff');
        it.r.setAlpha(.45);
        this.brainSt.setText('吃到了！  Đã ăn!').setColor('#49c96f');
        kit.toast(s.ok,s.viok,'good',1800);
        this.stage++;
        this.time.delayedCall(1900,()=>{
          this.brainSt.setText('需要葡萄糖  Cần glucose').setColor('#f5c542');
          if(this.stage>=3)this.toB();else this.stageStart();});
      }else{
        WRONG.n++;this.stageMiss=true;flash(this,it.r,0xa8362f);
        if(k==='fa'){this.fly('fa',false);kit.toast('脂肪酸過不了血腦障壁。','Acid béo không qua được hàng rào máu não.','bad',2200);}
        else if(k==='mus')kit.toast('肌肉肝醣只給自己用。','Glycogen cơ chỉ dùng cho cơ.','bad',2200);
        else kit.toast('順序：肝醣 → 醣質新生 → 酮體。','Thứ tự: glycogen → tân tạo glucose → thể ceton.','bad',2400);
      }
    }
    /* ---------- B：糖尿病 ---------- */
    toB(){
      kit.state.phase='l3-b-intro';
      kit.modal({zh:'腦吃飽了！下一步：糖尿病',vi:'Não no rồi! Tiếp: đái tháo đường',html:`
        <p>先分辨兩種糖尿病的線索。<span class="vn">Trước hết phân biệt manh mối của hai loại.</span></p>
        <p>再排出「酮酸中毒」的原因順序。<span class="vn">Rồi sắp xếp chuỗi nguyên nhân dẫn đến nhiễm toan ceton.</span></p>`,
        buttons:[{zh:'開始',vi:'Bắt đầu',primary:true,onClick:()=>{kit.sfx('tap');this.buildB();}}]});
    }
    clear(){this.tweens.killAll();this.time.removeAllEvents();this.children.removeAll(true);}
    buildB(){
      this.clear();
      this.clues=kit.shuffle(CLUES);this.ci=0;this.cMiss=false;
      txt(this,W/2,45,'糖尿病  Đái tháo đường',22,'#9bc0cc');
      box(this,W/2,290,660,260,C.hi);
      txt(this,W/2,185,'線索  Manh mối',16,'#9bc0cc');
      this.clueNo=txt(this,W/2,225,'',18,'#f5c542');
      this.clueTxt=txt(this,W/2,300,'',32,'#f2f8fa',{wordWrap:{width:600}});
      this.clueVi=txt(this,W/2,385,'',18,'#9bc0cc',{wordWrap:{width:600}});
      this.tA=btn(this,190,640,320,230,0x2f6f8b,[{t:'第一型',size:40,dy:-40},{t:'Type 1',size:24,dy:10},{t:'Loại 1',size:18,dy:48,color:'#d7e9ee'}],()=>this.pickB(0));
      this.tB=btn(this,530,640,320,230,0x8a5a2f,[{t:'第二型',size:40,dy:-40},{t:'Type 2',size:24,dy:10},{t:'Loại 2',size:18,dy:48,color:'#d7e9ee'}],()=>this.pickB(1));
      this.cdots=[];for(let i=0;i<4;i++)this.cdots.push(this.add.circle(W/2-75+i*50,860,12,0x23404b).setStrokeStyle(2,0xffffff,.4));
      this.nextClue();
    }
    nextClue(){
      if(this.ci>=this.clues.length){this.buildChain();return;}
      kit.state.phase='l3-b1';this.cMiss=false;
      const c=this.clues[this.ci];kit.state.current={part:'B1',idx:this.ci,answer:c.a};
      this.clueNo.setText(`第 ${this.ci+1} / 4 條`);
      this.clueTxt.setText(c.zh);this.clueVi.setText(c.vi);
      kit.hud('這是第一型還是第二型？','Đây là loại 1 hay loại 2?');
    }
    pickB(i){
      if(kit.state.phase!=='l3-b1')return;
      const c=this.clues[this.ci],ok=i===c.a,b=i?this.tB:this.tA;
      kit.log({l3b:this.ci,pick:i,ok});
      if(ok){
        kit.state.phase='l3-wait';kit.sfx('coin');flash(this,b.r,0x2f9e57);
        if(!this.cMiss){PTS.l3+=2;kit.addScore(2);floatUp(this,b.x,b.y-90,'+2');}
        this.cdots[this.ci].setFillStyle(this.cMiss?0xf5c542:C.good);
        kit.toast(`對！${c.zh} → ${c.a?'第二型':'第一型'}`,`Đúng! ${c.vi} → loại ${c.a+1}`,'good',1500);
        this.ci++;this.time.delayedCall(1300,()=>this.nextClue());
      }else{
        WRONG.n++;this.cMiss=true;flash(this,b.r,0xa8362f);
        kit.toast('第一型：胰島素做不出來。第二型：有胰島素，細胞不理它。','Loại 1: không làm ra insulin. Loại 2: có insulin, tế bào phớt lờ.','bad',3000);
      }
    }
    buildChain(){
      this.clear();
      this.step=0;
      txt(this,W/2,45,'酮酸中毒怎麼來？',24,'#f2f8fa');
      txt(this,W/2,90,'Nhiễm toan ceton từ đâu?',18,'#9bc0cc');
      this.stepTxt=txt(this,W/2,170,'',26,'#f5c542');
      const order=kit.shuffle([0,1,2,3,4]);
      this.cbtn=order.map((ci,r)=>{
        const y=270+r*125,d=CHAIN[ci];
        const b=btn(this,W/2,y,600,100,C.hi,[{t:d.zh,size:30,dy:-14},{t:d.vi,size:17,dy:24,color:'#9bc0cc'}],()=>this.pickChain(ci));
        b.ci=ci;b.badge=null;return b;
      });
      this.chMiss=false;
      kit.state.phase='l3-b2';this.updStep();
    }
    updStep(){
      this.stepTxt.setText(`第 ${this.step+1} 步？  Bước ${this.step+1}?`);
      kit.state.current={part:'B2',step:this.step,answer:this.step};
      kit.hud('按發生的順序，一步一步點。','Chạm theo thứ tự xảy ra.');
    }
    pickChain(ci){
      if(kit.state.phase!=='l3-b2')return;
      const b=this.cbtn.find(x=>x.ci===ci);
      if(b.done)return;
      kit.log({l3c:this.step,pick:ci,ok:ci===this.step});
      if(ci===this.step){
        kit.sfx('coin');b.done=true;PTS.l3+=1;kit.addScore(1);
        b.r.setFillStyle(0x2f9e57);
        b.badge=txt(this,b.x-270,b.y,String(this.step+1),30,'#fff');
        this.step++;
        if(this.step>=5){
          kit.state.phase='l3-wait';
          this.stepTxt.setText('完成！  Xong!');
          kit.toast('不能用葡萄糖 → 燒脂肪 → 酮體過多 → pH 下降 → 酮酸中毒。','Không dùng được glucose → đốt mỡ → thể ceton nhiều → pH giảm → nhiễm toan ceton.','good',3500);
          this.time.delayedCall(3700,()=>this.finalQuiz());
        }else this.updStep();
      }else{
        WRONG.n++;flash(this,b.r,0xa8362f);
        kit.toast('順序：不能用葡萄糖 → 燒脂肪 → 酮體過多 → pH 下降 → 酮酸中毒。','Thứ tự: không dùng glucose → đốt mỡ → ceton nhiều → pH giảm → nhiễm toan.','bad',3200);
      }
    }
    async finalQuiz(){
      kit.state.phase='l3-quiz';
      const a=await kit.quiz({id:'t2-problem',zh:'第二型糖尿病的問題是什麼？',vi:'Vấn đề của đái tháo đường type 2 là gì?',points:4,
        options:[{zh:'有胰島素，細胞不理它',vi:'Có insulin, tế bào phớt lờ',correct:true},
          {zh:'胰島素做不出來',vi:'Không làm ra insulin'},
          {zh:'免疫破壞胰島細胞',vi:'Miễn dịch phá tế bào đảo tụy'}],
        explainZh:'第二型：長期肥胖，受體遲鈍。做不出胰島素是第一型。',
        explainVi:'Type 2: béo phì lâu năm, thụ thể chậm. Không làm ra insulin là type 1.'});
      if(a){PTS.l3+=4;}else WRONG.n++;
      const b=await kit.quiz({id:'ketone-ph',zh:'酮體（酸）過多，血液 pH 會怎樣？',vi:'Thể ceton (axit) quá nhiều, pH máu thế nào?',points:4,
        options:[{zh:'下降',vi:'Giảm',correct:true},{zh:'上升',vi:'Tăng'},{zh:'不變',vi:'Không đổi'}],
        explainZh:'酮體是酸。過多 → pH 下降 → 酮酸中毒。',
        explainVi:'Thể ceton là axit. Quá nhiều → pH giảm → nhiễm toan ceton.'});
      if(b){PTS.l3+=4;}else WRONG.n++;
      const total=PTS.l1+PTS.l2+PTS.l3;kit.setScore(total);
      kit.finish({score:total,total:100,wrong:WRONG.n,meta:{l1:PTS.l1,l2:PTS.l2,l3:PTS.l3},review:[
        {zh:'肝臟總指揮；肌肉肝醣只給自己用',vi:'Gan là tổng chỉ huy; glycogen cơ chỉ cho cơ'},
        {zh:'飽食：胰島素儲存。飢餓：升糖素動員',vi:'No: insulin dự trữ. Đói: glucagon huy động'},
        {zh:'腦只吃葡萄糖。肝醣 → 醣質新生 → 酮體',vi:'Não chỉ ăn glucose. Glycogen → tân tạo glucose → thể ceton'},
        {zh:'糖尿病：燒脂肪 → 酮體多 → pH 下降',vi:'Đái tháo đường: đốt mỡ → ceton nhiều → pH giảm'}]});
    }
  }

  return [L1,L2,L3];
  }
  kit.start(defineScenes);
})();
