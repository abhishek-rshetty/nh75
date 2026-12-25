"""Build the standalone game from local assets with Python 3."""
import base64
import json
from pathlib import Path

root = Path(__file__).resolve().parent

def read(name):
    return (root / name).read_text(encoding="utf-8")

def encode(name):
    return base64.b64encode((root / "assets" / name).read_bytes()).decode("ascii")

names = ["dusk", *[f"plant{i}" for i in range(6)], "tarmac", "roadN",
         "earth", "basalt", "stoneN", "slick", "boards"]
images = ["data:image/webp;base64," + encode(name + ".webp") for name in names]
images.append("data:image/png;base64," + encode("ridges.png"))
forest = ["rock_face_02", "rock_moss_set_01", "island_tree_01", "fern_02",
          "grass_medium_01", "island_tree_01_leaves"]
images.extend("data:image/webp;base64," + encode(name + ".webp") for name in forest)
scripts = ["route", "materials", "coachwork", "heavy", "models", "districts", "effects", "roadside", "forest", "highway", "commuters", "busStops", "impact", "traffic", "drive", "events", "cockpit", "garage", "photos", "play"]
game = "\n".join(read(f"src/{name}.js") for name in scripts)
page = (
    read("src/ui.html") + "\n<script>/*" + read("vendor/THREE-LICENSE.txt") +
    "\nPoly Haven CC0 models: " + ", ".join(forest[:5]) + ". Poly Haven CC0 textures and lighting: asphalt_02, forest_ground_04, "
    "rocky_terrain_02, kloppenheim_06. https://polyhaven.com/license. Ridge profiles from Mapzen Terrain Tiles via AWS, tile 9/363/237, accessed 2026-12-12. https://registry.opendata.aws/terrain-tiles/ */\n" +
    read("vendor/three.min.js") + "\n</script><script>\nconst images=" +
    json.dumps(images) + ';const hdrBytes="' + encode("env.bin") + '";\n' +
    'const forestBytes="' + encode("shiradi.bin") + '";\n' +
    game + "\n</script></body></html>"
)
(root / "index.html").write_bytes(page.encode("utf-8"))
