// Always open a refreshed page from the top.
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

let nameTexture = null;


function getName() {
  return (nameInput.value || 'YOUR BARBER')
    .trim()
    .toUpperCase()
    .slice(0, 18) || 'YOUR BARBER';
}


function draw3DName() {
  if (!nameTexture) return;

  const canvas = nameTexture.source.element;
  const ctx = canvas.getContext('2d');

  const text = getName();

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#101216';

  let fontSize = 78;

  do {
    ctx.font = `700 ${fontSize}px Georgia, "Times New Roman", serif`;

    if (ctx.measureText(text).width <= canvas.width * 0.88) {
      break;
    }

    fontSize -= 2;
  } while (fontSize > 38);

  ctx.fillText(
    text,
    canvas.width / 2,
    canvas.height / 2 + 2
  );

  // Tell model-viewer that the canvas has changed.
  nameTexture.source.update();
}


function syncName() {
  const value = getName();

  // Existing 2D detail preview
  if (nameOverlay) {
    nameOverlay.textContent = value;
  }

  // Real 3D decal
  draw3DName();
}


nameInput.addEventListener('input', syncName);

clearName.addEventListener('click', () => {
  nameInput.value = '';
  syncName();
  nameInput.focus();
});

syncName();


if (model) {
  model.addEventListener('progress', (event) => {
    const bar = model.querySelector('.progress-bar');

    if (bar) {
      bar.style.setProperty(
        '--progress',
        `${Math.round(event.detail.totalProgress * 100)}%`
      );
    }
  });


  model.addEventListener('load', () => {
    const wrap = model.querySelector('.progress-wrap');

    if (wrap) {
      wrap.style.opacity = '0';
    }


    const material =
      model.model?.getMaterialByName('PersonalisationLabel');

    if (!material) {
      console.warn(
        'PersonalisationLabel material not found in GLB'
      );
      return;
    }

    material.setAlphaMode('BLEND');
    material.setDoubleSided(true);

    const pbr = material.pbrMetallicRoughness;

    // Make the previously invisible decal visible.
    pbr.setBaseColorFactor([1, 1, 1, 1]);
    pbr.setMetallicFactor(0);
    pbr.setRoughnessFactor(0.9);


    // Create a live canvas texture.
    nameTexture = model.createCanvasTexture();

    const canvas = nameTexture.source.element;

    // Very wide canvas to match the physical name rail.
    canvas.width = 2048;
    canvas.height = 128;


    if (pbr.baseColorTexture) {
      pbr.baseColorTexture.setTexture(nameTexture);
    } else {
      console.warn('Base color texture channel not available');
      return;
    }


    draw3DName();
  });
}
