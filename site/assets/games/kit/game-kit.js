/* 生物化學 Phaser 3 教學遊戲 · 共用核心（GameKit）
   ------------------------------------------------------------------
   分工：Phaser 3 負責 canvas 內的 2D 運作、動畫、碰撞與觸控；
         這個檔案負責 DOM 介面（雙語文字、題目、結果）、音效與成績上傳。
   成績上傳：沿用 site/vi-a2/lessons/bio_engine.js 的雙寫契約
     - Firestore collection biochem_results
     - Supabase public.interactions（course_code='biochem-vi'）
     - session_id = biovi_wNN_YYYYMMDD、game_id = wNN_game（教師儀表板以 ^w(\d+) 判週）
   測試模式（不上傳）：網址加 ?nolog=1，或在 localhost / file:// 開啟時自動啟用。
   Phaser 載入順序：頁面已有 window.Phaser → jsDelivr CDN（版本鎖定）→ kit/vendor/phaser.min.js（離線備份，CDN 失敗才用）。
   美術替換：每款遊戲的 art/ 資料夾若放入同名 PNG（例如 OhMyGame 產出的角色圖），
            遊戲會優先使用 PNG，否則用程式繪製的預設圖形（見 kit.artKey）。 */
(function(){
  'use strict';
  const PHASER_VER='3.90.0';
  const KIT_DIR=(function(){const s=document.currentScript;return s?s.src.replace(/[^/]*$/,''):'../kit/';})();
  const TK={
    fb:{apiKey:"AIzaSyCTLhRf7jcJH_AwUzbV4MawkrKNPrIVG5Y",authDomain:"my-teaching-tools-517a0.firebaseapp.com",projectId:"my-teaching-tools-517a0",storageBucket:"my-teaching-tools-517a0.firebasestorage.app",messagingSenderId:"244288457011",appId:"1:244288457011:web:4b3ff8a846a6c50b169646"},
    fbVer:'10.7.0', col:'biochem_results',
    sbUrl:'https://qmldcjkllisvfgegkfsz.supabase.co',
    sbKey:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFtbGRjamtsbGlzdmZnZWdrZnN6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzExMjM5ODYsImV4cCI6MjA4NjY5OTk4Nn0.Bfj0W7HN_n_vcjGe5502Chamk0YV-de8a0fxF4Nyczk',
    sbTable:'interactions', course:'biochem-vi', nameKey:'bio_student_name', anonIdKey:'bio_anon_id'
  };
  const qs=new URLSearchParams(location.search);
  const NOLOG=qs.has('nolog')||location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const DEBUG=qs.has('debug');
  const pad2=n=>String(n).padStart(2,'0');
  const esc=s=>(s==null?'':String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const bi=(zh,vi,tag)=>`<span class="zh">${zh||''}</span>${vi?`<span class="vn">${vi}</span>`:''}`;
  function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
  function hash(s){let h=5381;for(let i=0;i<s.length;i++){h=((h<<5)+h+s.charCodeAt(i))>>>0;}return h.toString(36);}
  function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

  function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
  async function ensurePhaser(){
    if(window.Phaser)return;
    try{await loadScript(`https://cdn.jsdelivr.net/npm/phaser@${PHASER_VER}/dist/phaser.min.js`);if(window.Phaser)return;}catch(e){}
    await loadScript(KIT_DIR+'vendor/phaser.min.js'); // 離線備份：CDN 失敗時才用（需自行放入檔案）
  }

  /* ---------- 音效（WebAudio 合成，不需音檔） ---------- */
  let actx=null, soundOn=lsGet('gk_sound')!=='0';
  function tone(freq,dur,type,vol,delay){
    if(!soundOn)return;
    try{
      actx=actx||new (window.AudioContext||window.webkitAudioContext)();
      const t=actx.currentTime+(delay||0),o=actx.createOscillator(),g=actx.createGain();
      o.type=type||'sine';o.frequency.setValueAtTime(freq,t);
      g.gain.setValueAtTime(vol||.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+dur+.02);
    }catch(e){}
  }
  const SFX={
    tap:()=>tone(660,.06,'triangle',.08),
    good:()=>{tone(660,.1,'triangle');tone(990,.14,'triangle',.12,.08);},
    bad:()=>{tone(220,.18,'sawtooth',.08);tone(160,.22,'sawtooth',.07,.1);},
    coin:()=>{tone(1320,.06,'square',.05);tone(1760,.08,'square',.05,.05);},
    win:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.18,'triangle',.12,i*.12));},
    pop:()=>tone(440,.05,'sine',.1)
  };

  /* ---------- 雲端紀錄 ---------- */
  let _fb=null;
  async function fbRecord(p){
    try{
      if(!_fb){
        const app=await import(`https://www.gstatic.com/firebasejs/${TK.fbVer}/firebase-app.js`);
        const fs=await import(`https://www.gstatic.com/firebasejs/${TK.fbVer}/firebase-firestore.js`);
        _fb={db:fs.getFirestore(app.initializeApp(TK.fb)),fs};
      }
      await _fb.fs.addDoc(_fb.fs.collection(_fb.db,TK.col),{...p,completedAt:_fb.fs.serverTimestamp(),ua:navigator.userAgent.substring(0,100)});
      return true;
    }catch(e){console.warn('[Firebase] write failed:',e);return false;}
  }
  async function sbRecord(p){
    try{
      const row={course_code:TK.course,session_id:p.sessionId,student_id:p.studentId,student_name:p.studentName||'',
        game_id:p.gameId,game_name:p.gameName||'',score:Number(p.score)||0,wrong:Number(p.wrong)||0,total:Number(p.total)||0,
        duration_ms:Number(p.durationMs)||0,client_meta:{ua:navigator.userAgent.substring(0,100),...(p.meta||{})}};
      const res=await fetch(`${TK.sbUrl}/rest/v1/${TK.sbTable}`,{method:'POST',
        headers:{'apikey':TK.sbKey,'Authorization':`Bearer ${TK.sbKey}`,'Content-Type':'application/json','Prefer':'return=minimal'},
        body:JSON.stringify(row)});
      if(!res.ok){console.warn('[Supabase] HTTP',res.status);return false;}
      return true;
    }catch(e){console.warn('[Supabase] write failed:',e);return false;}
  }
  function getStudent(ask){
    let name=lsGet(TK.nameKey);
    if(name===null&&ask){const v=window.prompt('請輸入你的姓名或座號（老師記錄成績用）：\nNhập họ tên hoặc số thứ tự:','');if(v!==null)lsSet(TK.nameKey,v.trim());name=lsGet(TK.nameKey);}
    name=(name||'').trim();
    if(name)return{name,id:'stu_'+hash(name)};
    let anon=lsGet(TK.anonIdKey);
    if(!anon){anon='anon_'+Math.random().toString(36).slice(2,10);lsSet(TK.anonIdKey,anon);}
    return{name:'',id:anon};
  }

  /* ---------- GameKit ---------- */
  function create(cfg){
    const kit={cfg,state:{level:0,score:0,phase:'boot',log:[]},noLog:NOLOG,debugMode:DEBUG,shuffle,esc,bi,sfx:(k)=>{(SFX[k]||SFX.tap)();}};
    const t0=Date.now();
    document.title=`第 ${cfg.week} 週遊戲 · ${cfg.titleZh} | ${cfg.titleVi}`;
    const app=document.createElement('div');app.className='gk-app';
    app.innerHTML=`
      <div class="gk-top">
        <div class="gk-title"><b>${esc(cfg.titleZh)}</b><span class="vn">${esc(cfg.titleVi)}</span></div>
        <span class="gk-pill" id="gkLevel">關卡 –</span>
        <span class="gk-pill score" id="gkScore">0 分</span>
        <button class="gk-btn" id="gkName" title="登記姓名 Đăng ký tên">👤</button>
        <button class="gk-btn" id="gkSound" title="音效 Âm thanh">${soundOn?'🔊':'🔇'}</button>
        <button class="gk-btn" id="gkBack" title="回課程 Về bài học">↩</button>
      </div>
      <div class="gk-hud" id="gkHud"></div>
      <div class="gk-stage" id="gkStage">
        <div class="gk-toast" id="gkToast"></div>
        <div class="gk-modal" id="gkModal"><div class="gk-card" id="gkCard"></div></div>
        ${DEBUG?'<div class="gk-debug" id="gkDebug"></div>':''}
      </div>`;
    document.body.appendChild(app);
    const $=id=>document.getElementById(id);
    $('gkSound').onclick=()=>{soundOn=!soundOn;lsSet('gk_sound',soundOn?'1':'0');$('gkSound').textContent=soundOn?'🔊':'🔇';};
    $('gkBack').onclick=()=>{location.href=cfg.backHref||`../../../vi-a2/lessons/w${pad2(cfg.week)}.html`;};
    const nameRefresh=()=>{const n=(lsGet(TK.nameKey)||'').trim();$('gkName').textContent=n?('👤 '+n.slice(0,6)):'👤';};
    $('gkName').onclick=()=>{const v=window.prompt('請輸入你的姓名或座號：\nNhập họ tên hoặc số thứ tự:',lsGet(TK.nameKey)||'');if(v!==null){lsSet(TK.nameKey,v.trim());nameRefresh();}};
    nameRefresh();

    kit.hud=(zh,vi)=>{$('gkHud').innerHTML=bi(zh,vi);};
    kit.setLevel=(zh)=>{$('gkLevel').textContent=zh;};
    kit.addScore=(n)=>{kit.state.score=Math.max(0,kit.state.score+n);$('gkScore').textContent=kit.state.score+' 分';kit._dbg();return kit.state.score;};
    kit.setScore=(n)=>{kit.state.score=n;$('gkScore').textContent=n+' 分';kit._dbg();};
    let toastT=null;
    kit.toast=(zh,vi,kind,ms)=>{
      const el=$('gkToast');el.className='gk-toast show '+(kind||'');el.innerHTML=bi(zh,vi);
      if(kind==='good')SFX.good();else if(kind==='bad')SFX.bad();
      clearTimeout(toastT);toastT=setTimeout(()=>{el.className='gk-toast';},ms||1600);
    };
    kit.log=(ev)=>{kit.state.log.push(ev);if(kit.state.log.length>60)kit.state.log.shift();kit._dbg();};
    kit._dbg=()=>{if(DEBUG&&$('gkDebug'))$('gkDebug').textContent=JSON.stringify({lv:kit.state.level,ph:kit.state.phase,sc:kit.state.score});};

    /* modal: {zh,vi,html,buttons:[{zh,vi,primary,onClick}],dismiss} */
    kit.modal=(o)=>{
      const card=$('gkCard');
      card.innerHTML=`${o.zh?`<h2>${o.zh}</h2>`:''}${o.vi?`<span class="vn">${o.vi}</span>`:''}${o.html||''}<div class="row" id="gkRow"></div>`;
      const row=card.querySelector('#gkRow');
      (o.buttons||[]).forEach(b=>{
        const btn=document.createElement('button');btn.className='gk-btn'+(b.primary?' primary':'');
        btn.innerHTML=`${b.zh}${b.vi?`<span class="vn">${b.vi}</span>`:''}`;
        btn.onclick=()=>{SFX.tap();if(b.keepOpen!==true)kit.closeModal();b.onClick&&b.onClick();};
        row.appendChild(btn);
      });
      $('gkModal').classList.add('show');
    };
    kit.closeModal=()=>{$('gkModal').classList.remove('show');};
    kit.modalOpen=()=>$('gkModal').classList.contains('show');

    /* quiz: {zh,vi,options:[{zh,vi,correct}],explainZh,explainVi,points} → Promise<boolean> */
    kit.quiz=(o)=>new Promise(resolve=>{
      const opts=o.keepOrder?o.options:shuffle(o.options);
      const card=$('gkCard');
      card.innerHTML=`<h2>${o.titleZh||'想一想'}</h2><span class="vn">${o.titleVi||'Suy nghĩ'}</span>
        <p><b>${o.zh}</b>${o.vi?`<span class="vn">${o.vi}</span>`:''}</p><div class="gk-choices"></div><div id="gkExplain"></div><div class="row" id="gkRow"></div>`;
      const box=card.querySelector('.gk-choices');let done=false;
      opts.forEach(op=>{
        const b=document.createElement('button');b.className='gk-choice';
        b.innerHTML=`${op.zh}${op.vi?`<span class="vn">${op.vi}</span>`:''}`;
        b.onclick=()=>{
          if(done)return;done=true;const ok=!!op.correct;
          b.classList.add(ok?'ok':'no');
          if(!ok)[...box.children].forEach((c,i)=>{if(opts[i].correct)c.classList.add('ok');});
          ok?SFX.good():SFX.bad();
          if(ok&&o.points)kit.addScore(o.points);
          kit.log({quiz:o.id||o.zh,ok});
          card.querySelector('#gkExplain').innerHTML=(o.explainZh?`<p>${ok?'✅':'💡'} ${o.explainZh}${o.explainVi?`<span class="vn">${o.explainVi}</span>`:''}</p>`:'');
          const nb=document.createElement('button');nb.className='gk-btn primary';nb.innerHTML='繼續<span class="vn">Tiếp tục</span>';
          nb.onclick=()=>{SFX.tap();kit.closeModal();resolve(ok);};
          card.querySelector('#gkRow').appendChild(nb);
        };
        box.appendChild(b);
      });
      $('gkModal').classList.add('show');
    });

    /* finish: {score,total,wrong,stars(0-3),review:[{zh,vi}],meta,onReplay} */
    kit.finish=(o)=>{
      kit.state.phase='finished';
      const stars=o.stars!=null?o.stars:(o.score>=o.total*.85?3:o.score>=o.total*.6?2:o.score>0?1:0);
      SFX.win();
      const review=(o.review||[]).map(r=>`<li>${r.zh}${r.vi?`<span class="vn">${r.vi}</span>`:''}</li>`).join('');
      kit.modal({zh:'完成！',vi:'Hoàn thành!',html:`
        <div class="gk-stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div>
        <p><b>${o.score} / ${o.total} 分</b></p>
        ${review?`<div class="gk-review"><b>今天記住 · Ghi nhớ</b><ul>${review}</ul></div>`:''}
        <p class="gk-cloud" id="gkCloud">${NOLOG?'🧪 測試模式：成績不上傳':'☁️ 上傳中… Đang gửi…'}</p>`,
        buttons:[{zh:'再玩一次',vi:'Chơi lại',primary:true,onClick:()=>{o.onReplay?o.onReplay():location.reload();}}]});
      kit.record({score:o.score,total:o.total,wrong:o.wrong||0,meta:{stars,...(o.meta||{})}});
    };
    kit.record=(r)=>{
      if(NOLOG){console.info('[GameKit] nolog record',r);kit.state.lastRecord=r;return;}
      let stu;try{stu=getStudent(true);}catch(e){stu={name:'',id:'anon'};}
      nameRefresh();
      const p={studentId:stu.id,studentName:stu.name,
        sessionId:'biovi_w'+pad2(cfg.week)+'_'+new Date().toISOString().slice(0,10).replace(/-/g,''),
        gameId:cfg.gameId||('w'+pad2(cfg.week)+'_game'),gameName:cfg.gameName||('遊戲：'+cfg.titleZh),
        score:r.score,total:r.total,wrong:r.wrong,durationMs:Date.now()-t0,meta:{week:cfg.week,kind:'phaser-game',...(r.meta||{})}};
      Promise.allSettled([fbRecord(p),sbRecord(p)]).then(([f,s])=>{
        const ok=(f.status==='fulfilled'&&f.value)||(s.status==='fulfilled'&&s.value);
        const el=$('gkCloud');if(el)el.textContent=ok?'☁️✓ 成績已上傳 Đã gửi điểm':'📴 離線：成績沒有上傳 Chưa gửi được';
      });
    };

    /* 美術替換：art/<key>.png 存在就用 PNG，否則用 drawFallback(graphics) 產生貼圖 */
    kit.artKey=(scene,key,w,h,drawFallback)=>{
      if(scene.textures.exists(key))return key;
      const g=scene.make.graphics({x:0,y:0,add:false});drawFallback(g,w,h);g.generateTexture(key,w,h);g.destroy();return key;
    };
    kit.preloadArt=(scene,keys)=>{
      // 只在 art/manifest.json 列出的檔名才載入，避免 404 噪音
      (kit.artManifest||[]).filter(k=>keys.includes(k)).forEach(k=>scene.load.image(k,`art/${k}.png`));
    };

    kit.start=async(scenes)=>{
      try{const r=await fetch('art/manifest.json',{cache:'no-store'});if(r.ok)kit.artManifest=await r.json();}catch(e){}
      try{await ensurePhaser();}catch(e){
        kit.hud('遊戲引擎載入失敗，請檢查網路。','Không tải được trò chơi. Kiểm tra mạng.');return;
      }
      if(typeof scenes==='function')scenes=scenes();
      const stage=$('gkStage');
      kit.game=new Phaser.Game({
        type:Phaser.AUTO,parent:stage,backgroundColor:cfg.bg||'#0d232c',
        width:cfg.width||720,height:cfg.height||960,
        scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
        input:{activePointers:3},render:{antialias:true},
        scene:scenes
      });
      kit.game.registry.set('kit',kit);
      window.__game=kit; // 測試用：讀 window.__game.state
    };
    window.__game=kit;
    return kit;
  }
  window.GameKit={create,shuffle,esc,NOLOG};
})();
