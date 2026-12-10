// Shared Morse engine: board, key, tone and settings. Pages set hooks, then call Morse.init().
{
const $=id=>document.getElementById(id), M={};
window.Morse=M;

// settings, remembered per browser when storage is allowed (values are checked, never trusted)
const S={dashMs:220,sound:true,shortcuts:true,guide:true,manual:false,mode:'w'};
try{
  const s=JSON.parse(localStorage.getItem('morseTree')||'{}'), d=Number(s.dashMs);
  if(d>=120&&d<=500)S.dashMs=d;
  for(const k of ['sound','shortcuts','guide','manual'])if(typeof s[k]==='boolean')S[k]=s[k];
  if(s.mode==='w'||s.mode==='p')S.mode=s.mode;
}catch(e){}
M.S=S;
M.save=()=>{try{localStorage.setItem('morseTree',JSON.stringify(S))}catch(e){}};
const EN={"empty": "Your letters show up here", "start": "Hold the key to start. Example: {l} is", "is": "{l} is", "bad": "Not a letter, try again:", "dot": "dot", "dash": "dash", "play": "Play {l}, {code}", "target": "Key this", "next": "Next letter: {l}", "done": "Correct! Next one coming up.", "wrong": "{l} isn't the next letter. Try again.", "score": "{n} done, {a}% right"};
M.t=(k,v={})=>EN[k].replace(/\{(\w+)\}/g,(m,n)=>v[n]??m);

const MORSE={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..'};
// [letter, column, row, label side] laid out like the pocket board
const LAYOUT=[['E',4,0,'t'],['I',5,0,'t'],['S',6,0,'t'],['H',7,0,'t'],['T',2,0,'t'],['M',1,0,'t'],['O',0,0,'t'],
['U',5,1.2,'l'],['V',6,1.2,'r'],['F',5,2.3,'r'],['G',1,1.2,'r'],['Q',0,1.2,'b'],['Z',1,2.3,'r'],
['N',2,3.4,'r'],['K',1,3.4,'t'],['Y',0,3.4,'t'],['C',1,4.5,'r'],['A',4,3.4,'l'],['R',5,3.4,'b'],['L',6,3.4,'r'],
['D',2,5.4,'r'],['X',1,5.4,'l'],['B',2,6.5,'l'],['W',4,5.4,'l'],['P',5,5.4,'r'],['J',4,6.5,'r']];
const px=c=>62+c*68, py=r=>150+r*64;
const BY_CODE={}, POS={'':[px(3),py(0)]};
for(const [l,c,r] of LAYOUT){BY_CODE[MORSE[l]]=l;POS[MORSE[l]]=[px(c),py(r)];}
// self-check: every letter has a placed parent, so the tree is connected
console.assert(LAYOUT.length===26&&LAYOUT.every(([l])=>POS[MORSE[l].slice(0,-1)]),'Morse tree layout broken');
M.MORSE=MORSE;M.BY_CODE=BY_CODE;

const words=c=>[...c].map(x=>M.t(x==='.'?'dot':'dash')).join(' ');
const pretty=c=>c.replace(/\./g,'•').replace(/-/g,'–');

// board (only on pages that have one)
const tree=$('tree');
let nodes=[], edges=[], ant=null;
if(tree){
  let svg='';
  for(const [l] of LAYOUT){const c=MORSE[l],[x1,y1]=POS[c.slice(0,-1)],[x2,y2]=POS[c];svg+=`<line class="edge${c.endsWith('-')?' dash':''}" data-c="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;}
  const [ax,ay]=POS[''];
  svg+=`<path id="ant" d="M${ax} ${ay}V${ay-30}M${ax-20} ${ay-62}L${ax+20} ${ay-62}L${ax} ${ay-24}ZM${ax} ${ay-62}V${ay-34}M${ax-9} ${ay-62}L${ax} ${ay-42}L${ax+9} ${ay-62}"/>`;
  const OFF={t:[0,-30,'middle'],b:[0,46,'middle'],l:[-28,9,'end'],r:[28,9,'start']};
  for(const [l,,,side] of LAYOUT){
    const c=MORSE[l],[x,y]=POS[c],[,py0]=POS[c.slice(0,-1)];
    const flat=Math.abs(py0-y)<1, dot=c.endsWith('.');
    const shape=dot?`<circle class="shape" cx="${x}" cy="${y}" r="16"/>`
      :flat?`<rect class="shape" x="${x-22}" y="${y-11}" width="44" height="22" rx="3"/>`
           :`<rect class="shape" x="${x-11}" y="${y-22}" width="22" height="44" rx="3"/>`;
    let [dx,dy,anc]=OFF[side];
    if(!dot&&!flat&&(side==='l'||side==='r'))dx+=dx>0?-6:6;
    // invisible 30px-radius hit area so letters are easy to tap on a phone
    svg+=`<g class="n${dot?'':' dash'}" data-c="${c}" tabindex="0" role="button"><circle class="hit" cx="${x}" cy="${y}" r="30"/>${shape}<text class="lbl" x="${x+dx}" y="${y+dy}" text-anchor="${anc}" aria-hidden="true">${l}</text></g>`;
  }
  tree.innerHTML=svg;
  nodes=[...tree.querySelectorAll('.n')];edges=[...tree.querySelectorAll('.edge')];ant=$('ant');
  tree.addEventListener('click',e=>{const n=e.target.closest('.n');if(n)play(n.dataset.c);});
}
function light(c,bad){
  if(!tree)return;
  ant.classList.toggle('on',c.length>0);
  for(const el of [...nodes,...edges]){const d=el.dataset.c;el.classList.toggle('on',d.length<=c.length&&c.startsWith(d));el.classList.remove('bad');}
  if(bad){const last=nodes.find(n=>n.dataset.c===c.slice(0,-1));if(last)last.classList.add('bad');}
}
M.light=light;

// readout and status line: symbols on screen, words for screen readers ("•–•" reads badly aloud)
const codeEl=$('code'), status=$('status'), key=$('key');
M.show=c=>{if(codeEl)codeEl.innerHTML=[...c].map(x=>x==='-'?'<span class="d">–</span>':'•').join('');};
M.sym=(el,c)=>{const v=document.createElement('span'),s=document.createElement('span');v.className='sym';v.setAttribute('aria-hidden','true');v.textContent=pretty(c);s.className='sr';s.textContent=' '+words(c);el.append(v,s);};
M.say=(msg,err,c)=>{status.textContent=msg;status.classList.toggle('err',!!err);if(c)M.sym(status,c);};

// tone
let ac,osc,gain;
function toneOn(){
  if(!S.sound)return;
  try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state==='suspended')ac.resume();
    toneOff();
    osc=ac.createOscillator();gain=ac.createGain();osc.frequency.value=600;
    gain.gain.setValueAtTime(0,ac.currentTime);gain.gain.linearRampToValueAtTime(.2,ac.currentTime+.005);
    osc.connect(gain).connect(ac.destination);osc.start();
  }catch(e){}
}
function toneOff(){if(osc&&ac){const o=osc,g=gain;g.gain.setTargetAtTime(0,ac.currentTime,.004);o.stop(ac.currentTime+.03);osc=null;}}

// keyer: pages get M.onLetter(letter or null, code), M.onGap(), M.onDelete()
let code='', t0=0, down=false, letterT, wordT, playing=false, pend=null;
M.code=()=>code;
M.clearCode=()=>{code='';clearTimeout(letterT);M.show('');light('');};
// in the iPhone app, each symbol also gives a haptic tap (this does nothing on the website)
const buzz=s=>{try{window.webkit.messageHandlers.haptic.postMessage(s)}catch(e){}};
function addSym(s){
  if(playing)return;
  buzz(s);
  clearTimeout(letterT);clearTimeout(wordT);
  code+=s;
  light(code,!Object.keys(BY_CODE).some(c=>c.startsWith(code)));
  M.show(code);
  // manual mode: no time limit, the person ends each letter (WCAG 2.2.1)
  if(!S.manual)letterT=setTimeout(commit,S.dashMs*3.5);
}
function commit(){
  if(!code)return;
  const c=code;code='';M.show('');
  M.onLetter&&M.onLetter(BY_CODE[c]||null,c);
  setTimeout(()=>{if(!code&&!playing)light('')},450);
  if(!S.manual)wordT=setTimeout(()=>M.onGap&&M.onGap(),S.dashMs*5);
}
// tap input for people who can't hold a key: one tap is one symbol
let tapT;
function tap(s){
  if(playing)return;
  toneOn();clearTimeout(tapT);tapT=setTimeout(toneOff,s==='.'?S.dashMs/2:S.dashMs*1.5);
  addSym(s);
}
// some browsers split one long hold into release+press pairs (iOS long-press gestures,
// key auto-repeat on some systems); a re-press within 60 ms continues the same hold
function press(){
  if(down||playing)return;
  down=true;key.classList.add('down');toneOn();
  if(pend){clearTimeout(pend);pend=null;return;}
  t0=performance.now();clearTimeout(letterT);clearTimeout(wordT);
}
function release(){
  if(!down)return;
  down=false;key.classList.remove('down');toneOff();
  const held=performance.now()-t0;
  pend=setTimeout(()=>{pend=null;addSym(held<S.dashMs?'.':'-');},60);
}
key.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();key.setPointerCapture(e.pointerId);press();});
key.addEventListener('pointerup',release);
key.addEventListener('pointercancel',release);
key.addEventListener('contextmenu',e=>e.preventDefault());

// remember whether focus arrived by pointer or by keyboard (Chrome's :focus-visible flips on any key press)
let ptr=false, ptrFocus=false;
document.addEventListener('pointerdown',()=>{ptr=true},true);
document.addEventListener('keydown',()=>{ptr=false},true);
document.addEventListener('focusin',()=>{ptrFocus=ptr},true);
document.addEventListener('keydown',e=>{
  const t=e.target instanceof Element?e.target:document.body;
  const n=t.closest('.n');
  if(n){if(e.key==='Enter'||e.code==='Space'){e.preventDefault();play(n.dataset.c);}return;}
  // native controls keep their keys when reached with Tab; after a mouse click or tap,
  // Space keys Morse instead of pressing that button again
  const el=t.closest('input,select,button,a,summary');
  if(el&&el!==key&&(el.matches('select,input[type=range]')||!ptrFocus))return;
  if(e.code==='Space'){
    if(!S.shortcuts&&t!==key)return;
    e.preventDefault();if(!e.repeat)press();return;
  }
  if(!S.shortcuts)return;  // WCAG 2.1.4: single-key shortcuts can be turned off
  if(e.key==='ArrowRight'||e.key==='.'){e.preventDefault();addSym('.');}
  else if(e.key==='ArrowLeft'||e.key==='-'){e.preventDefault();addSym('-');}
  else if(e.key==='Enter'&&code){e.preventDefault();clearTimeout(letterT);commit();}
  else if(e.key==='Backspace'){e.preventDefault();if(code)M.clearCode();else M.onDelete&&M.onDelete();}
});
document.addEventListener('keyup',e=>{if(e.code==='Space'&&down){e.preventDefault();release();}});
window.addEventListener('blur',release);

// play a letter on the board
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function play(c){
  if(playing||down)return;
  playing=true;M.clearCode();
  const u=S.dashMs/2;
  for(let i=1;i<=c.length;i++){
    light(c.slice(0,i));M.show(c.slice(0,i));
    toneOn();await sleep(c[i-1]==='.'?u:u*3);toneOff();await sleep(u);
  }
  M.say(M.t('is',{l:BY_CODE[c]}),false,c);
  await sleep(700);light('');M.show('');playing=false;
}


M.init=()=>{
  const sp=$('speed'), sv=$('speedV');
  sp.value=S.dashMs;sv.textContent=S.dashMs+' ms';
  sp.oninput=()=>{S.dashMs=+sp.value;sv.textContent=S.dashMs+' ms';M.save();};
  const endB=$('endB');
  for(const k of ['sound','shortcuts','manual']){const b=$(k);b.checked=S[k];b.onchange=()=>{S[k]=b.checked;M.save();endB.hidden=!S.manual;};}
  endB.hidden=!S.manual;
  $('dotB').onclick=()=>tap('.');$('dashB').onclick=()=>tap('-');
  endB.onclick=()=>{clearTimeout(letterT);commit();};
  for(const n of nodes)n.setAttribute('aria-label',M.t('play',{l:BY_CODE[n.dataset.c],code:words(n.dataset.c)}));
  M.onStart&&M.onStart();
};
}
