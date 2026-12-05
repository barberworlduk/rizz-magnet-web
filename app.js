window.history.scrollRestoration = 'manual';

const navigation =
  performance.getEntriesByType('navigation')[0];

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


const nameInput =
  document.getElementById('nameInput');

const nameOverlay =
  document.getElementById('nameOverlay');

const clearName =
  document.getElementById('clearName');

const model =
  document.getElementById('rizzModel');


function syncName() {

  const value =
    (nameInput.value || 'YOUR BARBER')
      .trim()
      .toUpperCase()
      .slice(0,18);

  nameOverlay.textContent =
    value || 'YOUR BARBER';
}


nameInput.addEventListener(
  'input',
  syncName
);


clearName.addEventListener(
  'click',
  () => {

    nameInput.value = '';

    syncName();

    nameInput.focus();
  }
);


syncName();


if (model) {

  const loader =
    model.querySelector('.model-loading');

  const ring =
    model.querySelector('.loading-ring');

  const percent =
    model.querySelector('.loading-percent');


  model.addEventListener(
    'progress',
    (event) => {

      const progress =
        Math.min(
          1,
          Math.max(
            0,
            event.detail.totalProgress
          )
        );

      const pct =
        Math.round(progress * 100);

      if (ring) {
        ring.style.setProperty(
          '--progress',
          `${progress * 360}deg`
        );
      }

      if (percent) {
        percent.textContent =
          `${pct}%`;
      }
    }
  );


  model.addEventListener(
    'load',
    () => {

      if (ring) {
        ring.style.setProperty(
          '--progress',
          '360deg'
        );
      }

      if (percent) {
        percent.textContent =
          '100%';
      }

      setTimeout(() => {

        if (loader) {
          loader.classList.add(
            'loaded'
          );
        }

      }, 250);
    }
  );
}
