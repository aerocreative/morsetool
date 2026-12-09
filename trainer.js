// Trainer page: decoded letters build up a line of text.
{
const M=Morse, $=id=>document.getElementById(id), out=$('out');
let text='';
const render=()=>{out.classList.toggle('empty',!text);out.textContent=text||M.t('empty');};
const addSpace=()=>{if(text&&!text.endsWith(' ')){text+=' ';render();}};

M.onLetter=(l,c)=>{
  if(l){text+=l;M.say(M.t('is',{l}),false,c);}
  else{text+='?';M.say(M.t('bad'),true,c);}
  render();
};
M.onGap=addSpace;
M.onDelete=()=>{text=text.slice(0,-1);render();M.say('');};
M.onLang=()=>{render();M.say('');};

$('del').onclick=()=>{if(M.code())M.clearCode();else M.onDelete();};
$('space').onclick=addSpace;
$('clr').onclick=()=>{text='';M.clearCode();render();M.say('');};

M.init();
// open mid-use so the board shows a lit path
M.light('.-.');M.show('.-.');M.say(M.t('start',{l:'R'}),false,'.-.');
setTimeout(()=>{if(!M.code()){M.light('');M.show('');}},2200);
}
