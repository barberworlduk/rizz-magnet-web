
// On page reload, always start from the top instead of restoring an anchor section.
window.history.scrollRestoration = 'manual';

const navigation = performance.getEntriesByType('navigation')[0];

if (navigation && navigation.type === 'reload') {
  if (window.location.hash) {
    history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search
    );
  }

  window.scrollTo(0, 0);

  requestAnimationFrame(() => {
    window.scrollTo(0, 0);
  });
}

const nameInput = document.getElementById('nameInput');
const nameOverlay = document.getElementById('nameOverlay');
const clearName = document.getElementById('clearName');
const model = document.getElementById('rizzModel');

function syncName(){
  const value = (nameInput.value || 'YOUR BARBER').trim().toUpperCase().slice(0,18);
  nameOverlay.textContent = value || 'YOUR BARBER';
}
nameInput.addEventListener('input', syncName);
clearName.addEventListener('click', ()=>{ nameInput.value=''; syncName(); nameInput.focus(); });
syncName();

if(model){
  model.addEventListener('progress', (event)=>{
    const bar = model.querySelector('.progress-bar');
    if(bar) bar.style.setProperty('--progress', `${Math.round(event.detail.totalProgress*100)}%`);
  });
  model.addEventListener('load', ()=>{
    const wrap = model.querySelector('.progress-wrap');
    if(wrap) wrap.style.opacity='0';
  });
}
