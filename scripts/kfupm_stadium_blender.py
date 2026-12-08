"""
KFUPath — Blender 3D Scene Setup Script for KFUPM Stadium (Building 36)
=======================================================================
HOW TO USE IN BLENDER (3.6 / 4.x):
  1. Open Blender -> click the 'Scripting' workspace tab at the top.
  2. Click 'Open' and select this file (kfupm_stadium_blender.py), OR paste it in.
  3. Make sure 'kfupm_stadium_accurate.glb' (and/or 'kfupm_campus_map.glb') is in
     the same folder (or set GLB_PATH below to its exact path).
  4. Click the Play button (Run Script).
  5. Switch Viewport Shading to 'Material Preview' or 'Rendered' (Z -> Rendered)
     to see the night ceremony LEDs, spotlights, and all 3D chairs!
  6. Edit anything you like, then File -> Export -> glTF 2.0 (.glb) to update KFUPath!
"""

import os
import math
import bpy

# Change this path if you move the .glb file elsewhere on your PC:
SCRIPT_DIR = os.path.dirname(bpy.data.filepath) if bpy.data.filepath else os.path.dirname(os.path.abspath(__file__))
DEFAULT_CANDIDATES = [
    os.path.join(SCRIPT_DIR, "kfupm_stadium_accurate.glb"),
    os.path.join(SCRIPT_DIR, "..", "assets", "kfupm_stadium_accurate.glb"),
]
GLB_PATH = next((p for p in DEFAULT_CANDIDATES if os.path.exists(p)), DEFAULT_CANDIDATES[0])


def clear_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)


def setup_night_ceremony_world():
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items else 'BLENDER_EEVEE'
    if not scene.world:
        scene.world = bpy.data.worlds.new("KFUPM_Night_Sky")
    scene.world.use_nodes = True
    nt = scene.world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.015, 0.045, 0.028, 1.0)
        bg.inputs[1].default_value = 0.65


def add_stadium_lights():
    # 4 corner stadium floodlights
    for idx, (lx, ly, lz) in enumerate([(-34, -30, 27), (34, -30, 27), (-34, 30, 27), (34, 30, 27)], 1):
        ldata = bpy.data.lights.new(name=f"Stadium_Floodlight_{idx}", type='POINT')
        ldata.energy = 18000
        ldata.color = (1.0, 0.96, 0.86)
        ldata.shadow_soft_size = 2.5
        lobj = bpy.data.objects.new(name=f"Stadium_Floodlight_{idx}", object_data=ldata)
        lobj.location = (lx, ly, lz)
        bpy.context.collection.objects.link(lobj)

    # Stage hero cyan/purple ceremony glow
    sdata = bpy.data.lights.new(name="Stage_LED_Glow", type='AREA')
    sdata.energy = 24000
    sdata.size = 18.0
    sdata.color = (0.28, 0.85, 1.0)
    sobj = bpy.data.objects.new(name="Stage_LED_Glow", object_data=sdata)
    sobj.location = (-20.0, 0.0, 7.5)
    sobj.rotation_euler = (0.0, math.radians(78), 0.0)
    bpy.context.collection.objects.link(sobj)


def add_hero_camera():
    cdata = bpy.data.cameras.new("KFUPM_Hero_Camera")
    cdata.lens = 32
    cobj = bpy.data.objects.new("KFUPM_Hero_Camera", cdata)
    cobj.location = (38.0, -34.0, 28.0)
    # Point at stadium center
    direction = (-38.0, 34.0, -25.0)
    cobj.rotation_euler = (math.radians(60), 0.0, math.radians(48))
    bpy.context.collection.objects.link(cobj)
    bpy.context.scene.camera = cobj


def main():
    clear_scene()
    setup_night_ceremony_world()
    if os.path.exists(GLB_PATH):
        bpy.ops.import_scene.gltf(filepath=GLB_PATH)
        print(f"Imported KFUPM Stadium GLB from: {GLB_PATH}")
    else:
        print(f"WARNING: Could not find {GLB_PATH}. Set GLB_PATH to kfupm_stadium_accurate.glb and re-run.")
    add_stadium_lights()
    add_hero_camera()
    print("KFUPM Stadium Blender scene ready!")


if __name__ == "__main__":
    main()
