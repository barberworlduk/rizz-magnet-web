import trimesh
import numpy as np
from pathlib import Path
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals

src = Path("assets/rizz-magnet-from-3mf.glb")
dst = Path("assets/rizz-magnet-personalised.glb")

scene = trimesh.load(src, force="scene")

# Name decal plane on the front face of the top rail.
# Dimensions derived from the current Rizz Magnet GLB.
vertices = np.array([
    [-0.092, 0.2225, 0.0327],
    [ 0.092, 0.2225, 0.0327],
    [ 0.092, 0.2332, 0.0327],
    [-0.092, 0.2332, 0.0327],
], dtype=float)

faces = np.array([
    [0, 1, 2],
    [0, 2, 3],
])

uv = np.array([
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
], dtype=float)

# Initially invisible. JS will add the live canvas texture after model load.
material = PBRMaterial(
    name="PersonalisationLabel",
    baseColorFactor=[255, 255, 255, 0],
    metallicFactor=0.0,
    roughnessFactor=0.9,
    alphaMode="BLEND",
    doubleSided=True,
)

plane = trimesh.Trimesh(
    vertices=vertices,
    faces=faces,
    process=False
)

plane.visual = TextureVisuals(
    uv=uv,
    material=material
)

scene.add_geometry(
    plane,
    geom_name="PersonalisationPlane",
    node_name="PersonalisationPlane"
)

scene.export(dst)

print(f"Created: {dst}")
print(f"Size: {dst.stat().st_size / 1024 / 1024:.2f} MB")
