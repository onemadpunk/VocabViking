// An isolated practice board: never touches a campaign run, rewards or storage.
export function setupWelcomeDemo(tone=()=>{}){
  const board=document.querySelector('#demo-board'),panel=document.querySelector('#welcome-demo');
  const message=document.querySelector('#demo-message'),word=document.querySelector('#demo-word'),replay=document.querySelector('#demo-replay');
  const initial='STORNEAD',colours=['ruby','amethyst','sapphire','emerald','amber','sapphire','amber','ruby'];
  let selected=null,running=false,sequence=0,pointer=null;
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function setLetter(index,letter){const tile=board.querySelector(`[data-demo-cell="${index}"]`);tile.querySelector('span').textContent=letter;tile.setAttribute('aria-label',letter);}
  function reset(){
    sequence++;selected=null;running=false;pointer=null;panel.dataset.phase='ready';word.textContent='';replay.hidden=true;
    board.innerHTML=[...initial].map((letter,i)=>`<button class="demo-stone ${colours[i]} ${i===2||i===6?'demo-target':''}" data-demo-cell="${i}" aria-label="${letter}${i===2?', swap with the A below':i===6?', swap with the O above':''}" aria-pressed="false"><span>${letter}</span>${i===2?'<small aria-hidden="true">↕</small>':''}</button>`).join('');
    message.innerHTML='Tap the glowing <b>O</b>, then the <b>A</b>.';
  }
  async function play(){
    running=true;const run=++sequence,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    board.querySelectorAll('button').forEach(b=>b.disabled=true);
    panel.dataset.phase='swap';tone();message.textContent='One swap makes a word…';
    await pause(reduced?30:360);if(run!==sequence)return;
    setLetter(2,'A');setLetter(6,'O');
    panel.dataset.phase='glow';word.textContent='STAR! +140';message.textContent='STAR! The letters glow…';tone('match');
    await pause(reduced?120:800);if(run!==sequence)return;
    panel.dataset.phase='break';message.textContent='The stones smash. Fresh letters fall in!';
    await pause(reduced?30:420);if(run!==sequence)return;
    [...'WAVE'].forEach((letter,i)=>setLetter(i,letter));
    panel.dataset.phase='fall';word.textContent='WAVE! ×2 CASCADE';tone('match');
    await pause(reduced?120:850);if(run!==sequence)return;
    panel.dataset.phase='done';message.textContent='That’s a cascade! Big words forge powerful runes.';replay.hidden=false;running=false;
  }
  function choose(index){
    if(running)return;
    if(panel.dataset.phase==='done'){reset();return;}
    if(index!==2&&index!==6){message.textContent='Try the glowing O and A. Swap them to spell STAR.';return;}
    if(selected!==null&&selected!==index){play();return;}
    selected=selected===index?null:index;
    board.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.demoCell)===selected)));
    message.textContent=selected===null?'Tap O, then A — or swipe between them.':`Now tap the ${index===2?'A below':'O above'} to swap.`;
    tone();
  }
  board.addEventListener('pointerdown',e=>{const cell=e.target.closest('[data-demo-cell]');if(cell)pointer={index:Number(cell.dataset.demoCell),id:e.pointerId};});
  window.addEventListener('pointerup',e=>{
    if(!pointer||e.pointerId!==pointer.id)return;const start=pointer;pointer=null;
    const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-demo-cell]');if(!cell)return;
    const end=Number(cell.dataset.demoCell);
    if(!running&&((start.index===2&&end===6)||(start.index===6&&end===2))){selected=start.index;choose(end);}else if(start.index===end)choose(end);
  });
  board.addEventListener('pointercancel',()=>pointer=null);
  board.addEventListener('click',e=>{const cell=e.target.closest('[data-demo-cell]');if(e.detail===0&&cell)choose(Number(cell.dataset.demoCell));});
  replay.addEventListener('click',reset);reset();return reset;
}
