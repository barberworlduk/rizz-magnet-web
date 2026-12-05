RIZZ MAGNET — SITE V2 / REAL 3D PROTOTYPE

This version uses BERBERtarikakkaya.3mf as the source for the live 3D product.
The 3MF was converted into a browser-ready GLB while retaining the four Bambu filament colours as closely as possible.

3D TEST METRICS
- GLB size: ~11.76 MB
- Triangles: 684,860
- Source geometry: 394,482 vertices across exported meshes
- Materials: porcelain white, graphite/black, barber red, barber blue
- Negative-volume slicer mesh omitted intentionally

ASSEMBLY
The 3MF contains print parts rather than a ready-made web scene, so the model was reassembled from the component geometry:
- main white body
- blue barber-pole spiral parts
- red barber-pole spiral parts
- lower insert
- upper multicolour rail/sign

IMPORTANT
This is a performance/proof-of-concept build. 684k triangles is high for a commerce landing page, especially on older phones. If the visual result is good but mobile performance is weak, ask the 3D designer for GLB/GLTF or the original CAD/Blender source so a proper low-poly web model can be produced.

PERSONALISATION
The current 3MF does not expose a clean editable text/name object for browser-side customisation. The name field therefore updates the 2D product preview only. With a source model where the name plate/text is a separate object, it can be connected to the 3D model later.

HOW TO PREVIEW LOCALLY
Because browsers restrict loading 3D files from file:// URLs, run a small local server from this folder:

Python 3:
  python3 serve.py

Then open:
  http://localhost:8080

The page loads <model-viewer> from its public CDN. For a production deployment it can be pinned/bundled during the final build.
