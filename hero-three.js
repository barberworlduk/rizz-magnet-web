import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

const canvas = document.getElementById('rizzCanvas');
const card = canvas?.closest('.model-card');

if (!canvas || !card) {
  throw new Error('Rizz Three.js canvas not found');
}

RectAreaLightUniformsLib.init();


// =========================================================
// SCENE / RENDERER
// =========================================================

const scene = new THREE.Scene();

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setClearColor(0x000000, 0);

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio || 1, 2)
);

renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 0.92;

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;


// =========================================================
// CAMERA
// =========================================================

const camera = new THREE.PerspectiveCamera(
  29,
  1,
  0.01,
  20
);


// =========================================================
// PRODUCT PIVOT
// Rotation happens around centre of product
// =========================================================

const productPivot = new THREE.Group();

scene.add(productPivot);

let targetY = -0.20;
let targetX = 0.035;

productPivot.rotation.y = targetY;
productPivot.rotation.x = targetX;


// =========================================================
// PHOTO-MATCHED LIGHTING
//
// Camera is +Z
// Barbershop lights visible in photograph sit BEHIND product.
// This prevents the whole model becoming yellow.
// =========================================================


// Very low overall room illumination
const hemi = new THREE.HemisphereLight(
  0xdce7f1,
  0x60452f,
  0.24
);

scene.add(hemi);


// ---------------------------------------------------------
// LEFT VERTICAL WARM LIGHT
// Mimics illuminated strip visible behind-left
// ---------------------------------------------------------

const leftBar = new THREE.RectAreaLight(
  0xffc78f,
  7.0,
  0.055,
  0.48
);

leftBar.position.set(
  -0.39,
  0.37,
  -0.28
);

leftBar.lookAt(
  0,
  0.13,
  0
);

scene.add(leftBar);


// ---------------------------------------------------------
// RIGHT / CENTRE VERTICAL WARM LIGHT
// Stronger visible light in background
// ---------------------------------------------------------

const rightBar = new THREE.RectAreaLight(
  0xffb873,
  9.0,
  0.065,
  0.54
);

rightBar.position.set(
  0.38,
  0.41,
  -0.24
);

rightBar.lookAt(
  0,
  0.13,
  0
);

scene.add(rightBar);


// ---------------------------------------------------------
// FAR RIGHT WARM RIM
// Very subtle
// ---------------------------------------------------------

const farRightRim = new THREE.RectAreaLight(
  0xffd2a3,
  3.0,
  0.07,
  0.38
);

farRightRim.position.set(
  0.61,
  0.33,
  -0.14
);

farRightRim.lookAt(
  0,
  0.14,
  0
);

scene.add(farRightRim);


// ---------------------------------------------------------
// FRONT NEUTRAL FILL
//
// This is why WHITE stays white.
// Much weaker than a studio environment.
// ---------------------------------------------------------

const frontFill = new THREE.RectAreaLight(
  0xeaf1f7,
  2.0,
  0.52,
  0.36
);

frontFill.position.set(
  -0.09,
  0.28,
  0.58
);

frontFill.lookAt(
  0,
  0.13,
  0
);

scene.add(frontFill);


// ---------------------------------------------------------
// VERY SOFT LEFT FRONT FILL
// Prevents dead-black side
// ---------------------------------------------------------

const leftFill = new THREE.RectAreaLight(
  0xd7e4ef,
  0.75,
  0.28,
  0.30
);

leftFill.position.set(
  -0.43,
  0.24,
  0.30
);

leftFill.lookAt(
  0,
  0.12,
  0
);

scene.add(leftFill);


// ---------------------------------------------------------
// MARBLE COUNTER BOUNCE
// Warm but deliberately weak
// ---------------------------------------------------------

const marbleBounce = new THREE.RectAreaLight(
  0xffe1bb,
  0.65,
  0.46,
  0.13
);

marbleBounce.position.set(
  0,
  0.018,
  0.09
);

marbleBounce.lookAt(
  0,
  0.16,
  0
);

scene.add(marbleBounce);


// =========================================================
// SHADOW KEY
//
// RectAreaLights don't cast WebGL shadows.
// This invisible SpotLight approximates the background
// light source for the counter shadow.
// =========================================================

const shadowTarget = new THREE.Object3D();

shadowTarget.position.set(
  0,
  0.07,
  0
);

scene.add(shadowTarget);


const shadowKey = new THREE.SpotLight(
  0xffc58b,
  18,
  3,
  THREE.MathUtils.degToRad(38),
  0.88,
  2
);

shadowKey.position.set(
  0.33,
  0.61,
  -0.33
);

shadowKey.target = shadowTarget;

shadowKey.castShadow = true;

shadowKey.shadow.mapSize.set(
  2048,
  2048
);

shadowKey.shadow.bias = -0.00015;
shadowKey.shadow.normalBias = 0.012;

shadowKey.shadow.camera.near = 0.05;
shadowKey.shadow.camera.far = 2;

scene.add(shadowKey);


// =========================================================
// SHADOW CATCHER
// Transparent plane over the photographed marble
// =========================================================

const shadowPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(
    0.85,
    0.58
  ),
  new THREE.ShadowMaterial({
    color: 0x000000,
    opacity: 0.19
  })
);

shadowPlane.rotation.x = -Math.PI / 2;

shadowPlane.position.set(
  0,
  -0.003,
  0.03
);

shadowPlane.receiveShadow = true;

scene.add(shadowPlane);


// =========================================================
// LOADER
// =========================================================

const loaderUI =
  document.getElementById('threeLoader');

const ring =
  document.getElementById('threeLoadingRing');

const percent =
  document.getElementById('threeLoadingPercent');


function setProgress(value) {

  const p = THREE.MathUtils.clamp(
    value,
    0,
    1
  );

  ring?.style.setProperty(
    '--progress',
    `${p * 360}deg`
  );

  if (percent) {
    percent.textContent =
      `${Math.round(p * 100)}%`;
  }
}


function hideLoader() {

  if (!loaderUI) return;

  loaderUI.style.opacity = '0';
  loaderUI.style.visibility = 'hidden';
  loaderUI.style.pointerEvents = 'none';
}


// =========================================================
// FRAME MODEL
// =========================================================

function frameProduct() {

  productPivot.updateMatrixWorld(true);

  const box =
    new THREE.Box3().setFromObject(productPivot);

  const size =
    box.getSize(new THREE.Vector3());

  const verticalFov =
    THREE.MathUtils.degToRad(camera.fov);

  const horizontalFov =
    2 * Math.atan(
      Math.tan(verticalFov / 2) *
      camera.aspect
    );

  const fitHeight =
    size.y /
    (2 * Math.tan(verticalFov / 2));

  const fitWidth =
    size.x /
    (2 * Math.tan(horizontalFov / 2));


  /*
   * Bigger number = smaller product on screen.
   * 1.90 chosen because previous product was too large.
   */
  const distance =
    Math.max(
      fitHeight,
      fitWidth
    ) * 1.48;


  camera.position.set(
    0,
    size.y * 0.57,
    distance
  );

  camera.lookAt(
    0,
    size.y * 0.47,
    0
  );

  camera.near =
    Math.max(
      0.005,
      distance / 100
    );

  camera.far =
    distance * 25;

  camera.updateProjectionMatrix();
}


// =========================================================
// LOAD GLB
// =========================================================

const loader = new GLTFLoader();

loader.load(

  'assets/rizz-magnet-from-3mf.glb',

  (gltf) => {

    const model = gltf.scene;


    model.traverse((obj) => {

      if (!obj.isMesh) return;

      obj.castShadow = true;
      obj.receiveShadow = true;

      obj.frustumCulled = false;

      const materials =
        Array.isArray(obj.material)
          ? obj.material
          : [obj.material];

      materials.forEach((material) => {

        if (!material) return;

        /*
         * No global yellow filter.
         * Preserve original material colours.
         */
        material.side = THREE.DoubleSide;

        if (
          material.isMeshStandardMaterial ||
          material.isMeshPhysicalMaterial
        ) {

          /*
           * Slightly soften 3D-print / plastic highlights.
           * Do not destroy original roughness.
           */
          material.roughness =
            Math.max(
              material.roughness ?? 0.45,
              0.38
            );

        }

        material.needsUpdate = true;

      });

    });


    // -----------------------------------------------------
    // NORMALISE PRODUCT TO REAL WIDTH = 28.1 CM
    // -----------------------------------------------------

    model.updateMatrixWorld(true);

    let box =
      new THREE.Box3().setFromObject(model);

    let size =
      box.getSize(new THREE.Vector3());


    const REAL_WIDTH = 0.281;

    const scale =
      REAL_WIDTH / size.x;

    model.scale.setScalar(scale);

    model.updateMatrixWorld(true);


    box =
      new THREE.Box3().setFromObject(model);

    const center =
      box.getCenter(new THREE.Vector3());

    size =
      box.getSize(new THREE.Vector3());


    /*
     * Put model centre at pivot centre.
     * Pivot itself sits at half product height.
     *
     * This makes X/Y rotation feel natural instead of
     * rotating around the bottom-left corner.
     */
    model.position.x -= center.x;
    model.position.y -= center.y;
    model.position.z -= center.z;


    productPivot.position.set(
      0,
      size.y / 2,
      0
    );


    productPivot.add(model);

    resize();
    frameProduct();

    setProgress(1);
    hideLoader();

  },


  (xhr) => {

    if (xhr.total > 0) {
      setProgress(
        xhr.loaded / xhr.total
      );
    }

  },


  (error) => {

    console.error(
      'Rizz GLB error:',
      error
    );

    if (percent) {
      percent.textContent =
        'ERROR';
    }

  }

);


// =========================================================
// TWO-AXIS DRAG
// =========================================================

let dragging = false;

let lastX = 0;
let lastY = 0;


canvas.addEventListener(
  'pointerdown',
  (event) => {

    dragging = true;

    lastX = event.clientX;
    lastY = event.clientY;

    canvas.setPointerCapture?.(
      event.pointerId
    );

    canvas.classList.add(
      'is-dragging'
    );
  }
);


canvas.addEventListener(
  'pointermove',
  (event) => {

    if (!dragging) return;


    const dx =
      event.clientX - lastX;

    const dy =
      event.clientY - lastY;


    lastX = event.clientX;
    lastY = event.clientY;


    // Horizontal rotation = full 360
    targetY +=
      dx * 0.008;


    // Vertical rotation = deliberately limited
    targetX +=
      dy * 0.009;


    targetX =
      THREE.MathUtils.clamp(
        targetX,
        THREE.MathUtils.degToRad(-35),
        THREE.MathUtils.degToRad(35)
      );
  }
);


function endDrag(event) {

  dragging = false;

  canvas.releasePointerCapture?.(
    event.pointerId
  );

  canvas.classList.remove(
    'is-dragging'
  );
}


canvas.addEventListener(
  'pointerup',
  endDrag
);

canvas.addEventListener(
  'pointercancel',
  endDrag
);


// =========================================================
// RESPONSIVE
// =========================================================

function resize() {

  const width =
    Math.max(
      card.clientWidth,
      1
    );

  const height =
    Math.max(
      card.clientHeight,
      1
    );


  renderer.setSize(
    width,
    height,
    false
  );


  camera.aspect =
    width / height;

  camera.updateProjectionMatrix();


  if (productPivot.children.length) {
    frameProduct();
  }
}


new ResizeObserver(
  resize
).observe(card);

resize();


// =========================================================
// RENDER LOOP
// =========================================================

function animate() {

  requestAnimationFrame(
    animate
  );


  productPivot.rotation.y +=
    (
      targetY -
      productPivot.rotation.y
    ) * 0.105;


  productPivot.rotation.x +=
    (
      targetX -
      productPivot.rotation.x
    ) * 0.105;


  renderer.render(
    scene,
    camera
  );
}


animate();
