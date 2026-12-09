// Practice page: key the shown word letter by letter, with the tree guide shown or hidden.
{
const M=Morse, $=id=>document.getElementById(id), W=window.MORSE_WORDS;
const LATIN=['en','es','fr','de','pt'];  // languages whose words fit the A-Z board
let target='', pos=0, doneN=0, tries=0, hits=0, next, lastList=null;

const list=()=>W[LATIN.includes(M.S.lang)?M.S.lang:'en'];
function pick(){
  const w=list(), n=M.S.mode==='p'?3:1, out=[];
  while(out.length<n){const x=w[Math.floor(Math.random()*w.length)];if(!out.includes(x))out.push(x);}
  return out.join(' ').toUpperCase();
}
const skipGaps=()=>{while(target[pos]===' ')pos++;};

function renderWord(){
  const box=$('word');box.textContent='';
  [...target].forEach((ch,i)=>{
    const s=document.createElement('span');
    if(ch===' ')s.className='gap';
    else{s.textContent=ch;if(i<pos)s.className='ok';else if(i===pos)s.className='cur';}
    box.append(s);
  });
  const hint=$('hint'), l=target[pos];
  hint.textContent='';
  hint.hidden=!M.S.guide||!l;
  if(l&&M.S.guide){hint.textContent=M.t('next',{l});M.sym(hint,M.MORSE[l]);}
}
function score(){$('score').textContent=tries?M.t('score',{n:doneN,a:Math.round(hits/tries*100)}):'';}
function newWord(){
  clearTimeout(next);
  target=pick();pos=0;skipGaps();M.clearCode();renderWord();
  M.say(M.t('target')+': '+target);
}

M.onLetter=(l,c)=>{
  if(pos>=target.length)return;
  tries++;
  if(l===target[pos]){
    hits++;pos++;skipGaps();renderWord();
    if(pos>=target.length){doneN++;M.say(M.t('done'));next=setTimeout(newWord,1200);}
    else M.say(M.t('is',{l}),false,c);
  }else M.say(l?M.t('wrong',{l}):M.t('bad'),true,c);
  score();
};
M.onLang=()=>{
  const note=$('note');
  note.hidden=LATIN.includes(M.S.lang);note.textContent=M.t('latinNote');
  if(list()!==lastList){lastList=list();newWord();}else{renderWord();M.say(M.t('target')+': '+target);}
  score();
};

// guide on/off: hides the board and the next-letter hint
const g=$('guide');
const applyGuide=()=>{$('board').toggleAttribute('hidden',!M.S.guide);renderWord();};
g.checked=M.S.guide;
g.onchange=()=>{M.S.guide=g.checked;M.save();applyGuide();};

for(const r of document.querySelectorAll('input[name=mode]')){
  r.checked=r.value===M.S.mode;
  r.onchange=()=>{M.S.mode=r.value;M.save();newWord();};
}
$('skip').onclick=newWord;

M.init();
applyGuide();
}
