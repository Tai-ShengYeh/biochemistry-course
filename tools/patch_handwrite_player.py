"""Classroom fixes for a handwrite player.html (used by integrate_handwrite.py for polished weeks).

- removes the decorative washi tape / star / spiral drawings from the scene paper;
- at a question pause the student types an answer before 繼續, and sees it again on the next scene;
- 上一幕／下一幕 start playing the chosen scene instead of leaving a blank, paused frame.

patch(text) is idempotent: running it on an already patched player changes nothing.
Run alone to patch files in place: python tools/patch_handwrite_player.py site/handwrite/w14-0*/player.html
"""
import re,sys
from pathlib import Path

GATEBOX=('<div id="gatebox" hidden style="margin:8px 0;padding:12px 14px;border:2px solid #2173bb;border-radius:10px;background:#fff">'
 '<label for="gateans" style="font-weight:700">先寫下你的答案，再按「繼續」 <span style="font-weight:400;color:#526174">Viết câu trả lời rồi bấm 繼續</span></label>'
 '<input id="gateans" type="text" autocomplete="off" style="display:block;width:100%;margin-top:6px;padding:10px;border:1px solid #aab4c1;border-radius:8px;font:inherit;accent-color:auto" placeholder="例如：B，因為…（只留在這個畫面，不會送出）"></div>\n'
 '<p id="myans" hidden style="margin:6px 0;color:#233145"></p>\n'
 '<small id="hint">題目停下來時，先寫答案，再按「繼續」。可隨時暫停、重播或切換幕次。</small>')
GATE_JS=("const gatebox=document.querySelector('#gatebox'),gateans=document.querySelector('#gateans'),myans=document.querySelector('#myans');\n"
 "function openGate(){gateOpen=true;gateans.value='';gatebox.hidden=false;myans.hidden=true;gateans.focus()}\n"
 "function closeGate(){gateOpen=false;gatebox.hidden=true;if(gateans.value.trim()){myans.textContent='你的答案：'+gateans.value.trim()+'　→ 對照下一幕的說明。';myans.hidden=false}}")
SWAPS=[
 ('<small id="hint">題目停下來時，先想答案，再按「繼續」。可隨時暫停、重播或切換幕次。</small>',GATEBOX),
 ('let doc,tl, time=0, playing=false, last=null, answered=new Set(), ready=false;',
  'let doc,tl, time=0, playing=false, last=null, answered=new Set(), ready=false, gateOpen=false;\n'+GATE_JS),
 ("status.textContent+='　先想一想，再繼續';return;}","status.textContent+='　先寫答案，再繼續';openGate();return;}"),
 ("if(playing){stop();return;}if(time>=META.duration)",
  "if(playing){stop();return;}if(gateOpen){if(!gateans.value.trim()){gateans.focus();status.textContent='先寫一個答案（猜的也可以），再按「繼續」。';return;}closeGate();}if(time>=META.duration)"),
 ("document.querySelector('#prev').onclick=()=>jump(META.scenes[Math.max(0,sceneAt(time)-1)].start);",
  "function go(i){if(gateOpen){gateOpen=false;gatebox.hidden=true;}jump(META.scenes[i].start);play.onclick();}\n"
  "document.querySelector('#prev').onclick=()=>go(Math.max(0,sceneAt(time)-1));"),
 ("document.querySelector('#next').onclick=()=>jump(META.scenes[Math.min(META.scenes.length-1,sceneAt(time)+1)].start);",
  "document.querySelector('#next').onclick=()=>go(Math.min(META.scenes.length-1,sceneAt(time)+1));"),
 ("document.querySelector('#reset').onclick=()=>jump(0);",
  "document.querySelector('#reset').onclick=()=>{gateOpen=false;gatebox.hidden=true;myans.hidden=true;jump(0)};"),
]
DECO=[r'&lt;div class=&quot;deco-tape&quot;.*?&lt;/div&gt;',r'&lt;svg class=&quot;deco&quot;.*?&lt;/svg&gt;']

HINT=re.compile(r'<small id="hint">題目停下來時，先想答案，再按「繼續」。[^<]*</small>')

def patch(text):
    for pat in DECO:text=re.sub(pat,'',text,flags=re.S)
    # older players (W01/W02) carry extra words after the hint; normalise them first
    if GATEBOX not in text and len(HINT.findall(text))==1:
        text=HINT.sub(lambda m:GATEBOX,text)
    for old,new in SWAPS:
        if new in text:continue
        assert text.count(old)==1,f'player layout changed, cannot find: {old[:60]}'
        text=text.replace(old,new)
    return text

if __name__=='__main__':
    for name in sys.argv[1:]:
        path=Path(name);old=path.read_text(encoding='utf-8');new=patch(old)
        if new!=old:path.write_text(new,encoding='utf-8')
        print(('patched ' if new!=old else 'unchanged ')+name)
