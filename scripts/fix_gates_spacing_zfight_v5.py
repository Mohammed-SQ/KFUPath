#!/usr/bin/env python3
"""
KFUPath — Critical Gate, Campus Spacing & Ground Z-Fighting Fix (Direct In-Place Blender v5)
============================================================================================
Preserves 100% of the approved 24-block seating layout, KFUPath CLASS OF 57 stage LED,
KFUPM Water Tower, 4-floor parking, outdoor parking P2, 3 glass bus shelters, green trees,
campus buildings, Shuttle Bus, Graduate Character, and hidden navigation curves.

Fixes ONLY the 3 critical issues:
  1. CLEAN HUMAN-SIZED OPEN STADIUM GATES (ALL 5):
     - Restores the clean pre-boolean stadium bowl geometry (removing all giant pink/gray
       boolean-artifact boxes!) and carves crisp, human-sized walk-through openings via
       bmesh.ops.bisect_plane + face removal strictly within the exterior wall & outer
       stands (zero intrusion into the running track, pitch, or seating!).
     - Verifies every single gate (1 through 5) with a first-person raycast at walking
       height (Z = 1.6m and Z = 2.8m) to guarantee 100% unobstructed passage.
     - Builds realistic short pedestrian passageways & exterior portals with readable signs.
  2. COMPACT CAMPUS SPACING (~33% CLOSER):
     - Brings roads, buildings, parking facilities, bus stations, Water Tower, trees, and
       navigation waypoints ~33% closer to the stadium while keeping a balanced pedestrian
       plaza all around.
  3. ZERO GROUND / CARPET Z-FIGHTING:
     - Strict non-overlapping vertical separation across Desert (-0.60), Lawn (0.00),
       Plaza (0.12), Roads (0.22), Road Dashes (0.26), Pitch Grass (0.30),
       Male/Female Carpets (0.34), and Central Red Carpet (0.395), with outward normals
       and camera clip_start = 0.5m.
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector, Euler

IN_BLEND     = "/working_dir/c_5e1f2ecafa584c38/artifacts/file_generation/ttl=63d/output/KFUPM_Campus_Map_v4.blend"
CLEAN_STAD   = "/working_dir/c_5e1f2ecafa584c38/artifacts/file_generation/ttl=63d/output/KFUPM_Campus_Map.blend"
OUT_BLEND    = "/working_dir/c_5e1f2ecafa584c38/artifacts/file_generation/ttl=63d/output/KFUPM_Campus_Map_v5.blend"
OUT_GLB      = "/working_dir/c_5e1f2ecafa584c38/KFUPath/assets/kfupm_campus_map.glb"

SX, SY = -2.0, 14.0


def ensure_col(name):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c


def remove_col(name):
    if name not in bpy.data.collections:
        return
    c = bpy.data.collections[name]
    for o in list(c.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.collections.remove(c)


def create_box(name, size, loc, col, mat, rot=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot)
    if mat:
        obj.data.materials.append(mat)
    col.objects.link(obj)
    return obj


def create_readable_text(name, text_str, loc, outward_yaw, size, col, mat):
    fc = bpy.data.curves.new(type="FONT", name="_tmp_" + name)
    fc.body = text_str
    fc.size = size
    fc.extrude = size * 0.08
    fc.align_x = 'CENTER'
    fc.align_y = 'CENTER'
    tmp = bpy.data.objects.new("_tmp_obj_" + name, fc)
    tmp.location = Vector(loc)
    tmp.rotation_euler = Euler((math.pi / 2, 0.0, outward_yaw + math.pi))
    col.objects.link(tmp)
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(tmp.evaluated_get(deps))
    mesh.name = name + "_Mesh"
    bpy.data.objects.remove(tmp, do_unlink=True)
    bpy.data.curves.remove(fc, do_unlink=True)
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler((math.pi / 2, 0.0, outward_yaw + math.pi))
    if mat:
        obj.data.materials.append(mat)
    col.objects.link(obj)
    return obj


def carve_bmesh_opening(obj, xmin, xmax, ymin, ymax, zmin, zmax, bisect=True):
    """
    Bisects long wall/bleacher faces along the 6 doorway boundary planes (so even
    full-length North/South straightaway quads are cleanly sliced!) and deletes ONLY
    the faces whose center lies inside [xmin..xmax, ymin..ymax, zmin..zmax] in world space.
    Produces crisp, human-sized open doorways with ZERO boolean artifacts or added boxes.
    """
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    mw = obj.matrix_world
    mw_inv = mw.inverted()
    rot_inv = mw_inv.to_3x3()

    if bisect:
        planes = [
            (Vector((xmin, 0.0, 0.0)), Vector((1.0, 0.0, 0.0))),
            (Vector((xmax, 0.0, 0.0)), Vector((1.0, 0.0, 0.0))),
            (Vector((0.0, ymin, 0.0)), Vector((0.0, 1.0, 0.0))),
            (Vector((0.0, ymax, 0.0)), Vector((0.0, 1.0, 0.0))),
            (Vector((0.0, 0.0, zmin)), Vector((0.0, 0.0, 1.0))),
            (Vector((0.0, 0.0, zmax)), Vector((0.0, 0.0, 1.0))),
        ]
        for p_co_w, p_no_w in planes:
            p_co = mw_inv @ p_co_w
            p_no = (rot_inv @ p_no_w).normalized()
            geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
            bmesh.ops.bisect_plane(
                bm,
                geom=geom,
                dist=1e-4,
                plane_co=p_co,
                plane_no=p_no,
                use_snap_center=False,
                clear_inner=False,
                clear_outer=False,
            )

    eps = 1e-3
    del_faces = []
    for f in bm.faces:
        c = mw @ f.calc_center_median()
        if (xmin - eps) <= c.x <= (xmax + eps) and (ymin - eps) <= c.y <= (ymax + eps) and (zmin - eps) <= c.z <= (zmax + eps):
            del_faces.append(f)
    if del_faces:
        bmesh.ops.delete(bm, geom=del_faces, context='FACES')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
    return len(del_faces)


def main():
    bpy.ops.wm.open_mainfile(filepath=IN_BLEND)

    # ==================== 1. RESTORE CLEAN PRE-BOOLEAN STADIUM & CARVE 5 CLEAN OPENINGS ====================
    col_bld = ensure_col("02_Buildings_Tower_Stadium")
    for old_n in ("KFUPM_Stadium", "Stadium_Grandstand_Chairs"):
        if old_n in bpy.data.objects:
            bpy.data.objects.remove(bpy.data.objects[old_n], do_unlink=True)

    with bpy.data.libraries.load(CLEAN_STAD, link=False) as (data_from, data_to):
        data_to.objects = [n for n in ("KFUPM_Stadium", "Stadium_Grandstand_Chairs") if n in data_from.objects]

    for new_o in data_to.objects:
        if new_o is not None:
            col_bld.objects.link(new_o)

    stad = bpy.data.objects["KFUPM_Stadium"]
    gchairs = bpy.data.objects["Stadium_Grandstand_Chairs"]

    # Clean old pitch carpet/pink floor from restored stadium & set strict pitch Z = 0.30 (zero track overlap!)
    bm = bmesh.new()
    bm.from_mesh(stad.data)
    del_idxs = {i for i, m in enumerate(stad.data.materials) if m and ("CeremonyCarpet" in m.name or "Pink" in m.name)}
    grass_idxs = {i for i, m in enumerate(stad.data.materials) if m and "PitchGrass" in m.name}
    del_faces = [f for f in bm.faces if f.material_index in del_idxs]
    if del_faces:
        bmesh.ops.delete(bm, geom=del_faces, context='FACES')
    for f in bm.faces:
        if f.material_index in grass_idxs:
            for v in f.verts:
                if v.co.z > 0.05:
                    v.co.z = 0.30
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(stad.data)
    bm.free()
    stad.data.update()

    # Sync viewport colors on restored stadium materials
    for mat in list(stad.data.materials) + list(gchairs.data.materials):
        if mat and mat.use_nodes:
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            if bsdf:
                bc = bsdf.inputs["Base Color"].default_value
                mat.diffuse_color = (bc[0], bc[1], bc[2], 1.0)
                if "PitchGrassLight" in mat.name:
                    bsdf.inputs["Base Color"].default_value = (0.11, 0.42, 0.16, 1.0)
                    mat.diffuse_color = (0.11, 0.42, 0.16, 1.0)
                elif "PitchGrassDark" in mat.name:
                    bsdf.inputs["Base Color"].default_value = (0.075, 0.32, 0.125, 1.0)
                    mat.diffuse_color = (0.075, 0.32, 0.125, 1.0)

    # Pure bmesh human-sized doorway carve-outs strictly through outer wall & stands (NEVER touching pitch/track!)
    doorway_cuts = [
        # (name, xmin, xmax, ymin, ymax, zmin, zmax, ray_start, ray_end)
        ("Gate1_West",  SX - 55.0, SX - 37.5, SY - 3.0,  SY + 3.0,  0.28, 6.2,
         Vector((SX - 56.0, SY, 0.0)),        Vector((SX - 38.0, SY, 0.0))),
        ("Gate2_North", SX + 11.0, SX + 17.0, SY + 20.5, SY + 37.0, 0.28, 6.2,
         Vector((SX + 14.0, SY + 38.0, 0.0)), Vector((SX + 14.0, SY + 21.0, 0.0))),
        ("Gate3_East",  SX + 37.5, SX + 55.0, SY - 3.2,  SY + 3.2,  0.28, 6.2,
         Vector((SX + 56.0, SY, 0.0)),        Vector((SX + 38.0, SY, 0.0))),
        ("Gate4_South", SX - 13.0, SX - 7.0,  SY - 37.0, SY - 20.5, 0.28, 6.2,
         Vector((SX - 10.0, SY - 38.0, 0.0)), Vector((SX - 10.0, SY - 21.0, 0.0))),
        ("Gate5_South", SX + 13.0, SX + 19.0, SY - 37.0, SY - 20.5, 0.28, 6.2,
         Vector((SX + 16.0, SY - 38.0, 0.0)), Vector((SX + 16.0, SY - 21.0, 0.0))),
    ]
    bpy.context.view_layer.update()
    for dname, x0, x1, y0, y1, z0, z1, r_start, r_end in doorway_cuts:
        c1 = carve_bmesh_opening(stad,    x0, x1, y0, y1, z0, z1, bisect=True)
        c2 = carve_bmesh_opening(gchairs, x0, x1, y0, y1, z0, z1, bisect=False)
        print(f"Carved {dname}: removed {c1} stadium faces, {c2} grandstand chair faces")
        assert c1 > 10, f"FAILED: {dname} removed only {c1} stadium faces!"

        # First-person walk-through raycast verification at Z = 1.6m and Z = 2.8m
        for test_z in (1.6, 2.8):
            orig = Vector((r_start.x, r_start.y, test_z))
            targ = Vector((r_end.x,   r_end.y,   test_z))
            direction = (targ - orig).normalized()
            dist = (targ - orig).length
            for check_obj in (stad, gchairs):
                inv = check_obj.matrix_world.inverted()
                hit, loc, norm, idx = check_obj.ray_cast(inv @ orig, (inv.to_3x3() @ direction).normalized(), distance=dist)
                assert not hit, f"BLOCKED WALK-THROUGH on {dname} at Z={test_z} by {check_obj.name} at {check_obj.matrix_world @ loc}"
        print(f"  -> RAYCAST PASSED for {dname}: 100% open walk-through from plaza into stadium at Z=1.6m & Z=2.8m!")

    # Rebuild 5 sleek, human-sized architectural exterior perimeter gates (short walkway, zero intrusion!)
    remove_col("05_Stadium_Gates")
    col_gates = ensure_col("05_Stadium_Gates")
    m_beige_conc  = bpy.data.materials["KFUPM_BeigeConcrete"]
    m_gate_green  = bpy.data.materials["Sign_DarkGreen"]
    m_gate_lime   = bpy.data.materials["Sign_LimeAccent"]
    m_gate_yellow = bpy.data.materials["Sign_YellowAccent"]
    m_stage_white = bpy.data.materials["StageLED_LogoWhite"]
    m_dark_text   = bpy.data.materials["Sign_DarkText"]
    m_tunnel_flr  = bpy.data.materials["Tunnel_PavedFloor"]

    gates_spec = [
        ("Stadium_Gate_01_West",         1, (SX - 52.8, SY,        0.0),  math.pi / 2,  False),
        ("Stadium_Gate_02_North",        2, (SX + 14.0, SY + 35.0, 0.0),  0.0,          False),
        ("Stadium_Gate_03_East",         3, (SX + 52.4, SY,        0.0), -math.pi / 2,  False),
        ("Stadium_Gate_04_South",        4, (SX - 10.0, SY - 35.0, 0.0),  math.pi,      False),
        ("Stadium_Gate_05_Configurable", 5, (SX + 16.0, SY - 35.0, 0.0),  math.pi,      True),
    ]
    for gname, gnum, gloc, oyaw, is_conf in gates_spec:
        gx, gy, gz = gloc
        cr, sr = math.cos(oyaw), math.sin(oyaw)
        def wp(lx, ly, lz):
            return (gx + lx * cr - ly * sr, gy + lx * sr + ly * cr, gz + lz)

        # Compact, human-sized architectural portal piers & canopy strictly on exterior perimeter
        for sx_p in (-3.1, 3.1):
            create_box(f"{gname}_Pier_{'L' if sx_p < 0 else 'R'}", (1.1, 1.8, 5.4), wp(sx_p, 0.2, 2.7), col_gates, m_beige_conc, (0, 0, oyaw))
        create_box(f"{gname}_Canopy", (8.2, 2.8, 0.75), wp(0, 0.3, 5.65), col_gates, m_beige_conc, (0, 0, oyaw))
        # Short paved pedestrian walkway connecting exterior plaza through the carved opening to the inner concourse edge
        create_box(f"{gname}_Walkway", (5.4, 18.0, 0.06), wp(0, -4.2, 0.16), col_gates, m_tunnel_flr, (0, 0, oyaw))
        # Large readable outward-facing signage
        badge_mat = m_gate_yellow if is_conf else m_gate_lime
        create_box(f"{gname}_SignBoard",   (6.8, 0.32, 1.75), wp(0,    1.72, 5.75), col_gates, m_gate_green, (0, 0, oyaw))
        create_box(f"{gname}_NumberBadge", (1.80, 0.38, 1.48), wp(2.15, 1.76, 5.75), col_gates, badge_mat,    (0, 0, oyaw))
        create_readable_text(f"{gname}_LabelText",  "GATE",    wp(-0.85, 1.98, 5.75), oyaw, 1.05, col_gates, m_stage_white)
        create_readable_text(f"{gname}_NumberText", str(gnum), wp( 2.15, 2.04, 5.75), oyaw, 1.15, col_gates, m_dark_text)

    # ==================== 4. PRESERVE APPROVED 24-BLOCK SEATING (FIX ONLY CARPET Z-SEPARATION!) ====================
    if "Stadium_Male_Blue_Carpet" in bpy.data.objects:
        bpy.data.objects["Stadium_Male_Blue_Carpet"].location.z = 0.34
    if "Stadium_Female_Pink_Carpet" in bpy.data.objects:
        bpy.data.objects["Stadium_Female_Pink_Carpet"].location.z = 0.34
    if "Stadium_Central_Red_Carpet" in bpy.data.objects:
        bpy.data.objects["Stadium_Central_Red_Carpet"].location.z = 0.395
    if "04_Stadium_Seating_Official" in bpy.data.collections:
        for obj in bpy.data.collections["04_Stadium_Seating_Official"].objects:
            if obj.name.startswith("Seats_"):
                obj.location.z = 0.03
            elif obj.name.startswith("LabelBG_"):
                obj.location.z = 0.39
            elif obj.name.startswith("Label_"):
                obj.location.z = 0.43

    # ==================== 2. REDUCE CAMPUS SPACING BY ~33% (PULL BUILDINGS, PARKING, BUS STOPS & ROADS CLOSER!) ====================
    pull_in_map = {
        "Building_59": ( 8.0,  0.0),
        "Building_54": (-9.0,  0.0),
        "Building_54_RoofScreen": (-9.0, 0.0),
        "Building_60": (-8.0,  6.0),
        "Building_60_EntryCanopy": (-8.0, 6.0),
        "Building_24": ( 0.0, -9.0),
        "Building_24_CrownFrame": (0.0, -9.0),
        "Building_Admin": (0.0, 8.0),
        "KFUPM_WaterTower_Iconic": (7.0, -7.0),
        "KFUPM_WaterTower_PlazaPlinth": (7.0, -7.0),
    }
    for bname, (ox, oy) in pull_in_map.items():
        if bname in bpy.data.objects:
            bpy.data.objects[bname].location.x += ox
            bpy.data.objects[bname].location.y += oy

    if "06_Parking_4Floor_And_BusStops" in bpy.data.collections:
        for o in bpy.data.collections["06_Parking_4Floor_And_BusStops"].objects:
            o.location.x += 8.0; o.location.y += 7.0
    if "12_Parking_Area_02_Outdoor" in bpy.data.collections:
        for o in bpy.data.collections["12_Parking_Area_02_Outdoor"].objects:
            o.location.x -= 8.0; o.location.y += 7.0
    if "13_Bus_Waiting_Stations" in bpy.data.collections:
        for o in bpy.data.collections["13_Bus_Waiting_Stations"].objects:
            if "BusStation_01" in o.name:
                o.location.x += 8.0; o.location.y += 7.0
            elif "BusStation_02" in o.name:
                o.location.x -= 8.0; o.location.y += 7.0
            elif "BusStation_03" in o.name:
                o.location.x -= 9.0
    for veh in ("Shuttle_Bus", "Graduate_Character"):
        if veh in bpy.data.objects:
            bpy.data.objects[veh].location.x += 8.0
            bpy.data.objects[veh].location.y += 7.0

    # Pull outer navigation waypoints inward proportionally with the compacted campus
    if "11_Navigation_Waypoints" in bpy.data.collections:
        for o in bpy.data.collections["11_Navigation_Waypoints"].objects:
            if "Parking_01" in o.name or "BusStation_01" in o.name:
                o.location.x += 8.0; o.location.y += 7.0
            elif "Parking_02" in o.name or "BusStation_02" in o.name:
                o.location.x -= 8.0; o.location.y += 7.0
            elif "BusStation_03" in o.name:
                o.location.x -= 9.0

    # Pull outer trees/furniture inward by 8m (keeping all outside the stadium plaza!)
    if "03_Landscaping_Trees_And_Furniture" in bpy.data.collections:
        for o in bpy.data.collections["03_Landscaping_Trees_And_Furniture"].objects:
            dx, dy = o.location.x - SX, o.location.y - SY
            d = math.hypot(dx, dy)
            if d > 58.0:
                o.location.x -= (dx / d) * 8.0
                o.location.y -= (dy / d) * 8.0

    # ==================== 3. REBUILD COMPACT, ZERO-Z-FIGHTING GROUND, PLAZA & BOULEVARD ====================
    remove_col("01_Campus_Roads_And_Trees")
    col_ground = ensure_col("01_Campus_Roads_And_Trees")

    m_desert_out  = bpy.data.materials["Campus_OuterDesert"]
    m_ground_lawn = bpy.data.materials["Campus_WideLawn"]
    m_plaza_stone = bpy.data.materials["Stadium_Plaza_Sandstone"]
    m_road_dark   = bpy.data.materials["Boulevard_Asphalt"]
    m_line_w      = bpy.data.materials["Boulevard_DashWhite"]

    create_box("Campus_OuterDesert_Plane",    (320.0, 270.0, 1.00), (0.0, 10.0, -1.10), col_ground, m_desert_out)
    create_box("Campus_MainLawn_Plane",       (260.0, 220.0, 0.50), (0.0, 10.0, -0.25), col_ground, m_ground_lawn)
    create_box("Stadium_OpenPedestrianPlaza", (124.0,  90.0, 0.10), (SX,  SY,    0.07), col_ground, m_plaza_stone)

    # Compact Outer Boulevard Ring (~10-12m clear plaza between stadium walls & road — balanced and realistic!)
    create_box("Boulevard_South", (146.0, 8.0, 0.08), (-3.0, -36.0, 0.18), col_ground, m_road_dark)
    create_box("Boulevard_North", (146.0, 8.0, 0.08), (-3.0,  64.0, 0.18), col_ground, m_road_dark)
    create_box("Boulevard_West",  (8.0, 108.0, 0.08), (-72.0, 14.0, 0.18), col_ground, m_road_dark)
    create_box("Boulevard_East",  (8.0, 108.0, 0.08), ( 66.0, 14.0, 0.18), col_ground, m_road_dark)
    for x in range(-64, 60, 8):
        create_box(f"Dash_S_{x}", (3.0, 0.26, 0.02), (x, -36.0, 0.25), col_ground, m_line_w)
        create_box(f"Dash_N_{x}", (3.0, 0.26, 0.02), (x,  64.0, 0.25), col_ground, m_line_w)
    for y in range(-28, 58, 8):
        create_box(f"Dash_W_{y}", (0.26, 3.0, 0.02), (-72.0, y, 0.25), col_ground, m_line_w)
        create_box(f"Dash_E_{y}", (0.26, 3.0, 0.02), ( 66.0, y, 0.25), col_ground, m_line_w)

    # Improve camera clip_start (0.5m) on all cameras for razor-sharp depth buffer precision
    for cam in bpy.data.cameras:
        cam.clip_start = 0.5
        cam.clip_end = 600.0

    # ==================== SAVE v5 .BLEND & EXPORT VERIFIED .GLB ====================
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND, compress=True)
    print("SAVED v5 BLEND:", OUT_BLEND, os.path.getsize(OUT_BLEND))

    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format='GLB',
        use_selection=False,
        export_extras=True,
        export_apply=True,
        export_lights=False,
        export_cameras=False,
    )
    print("EXPORTED v5 GLB:", OUT_GLB, os.path.getsize(OUT_GLB))

    # Self-verify exported GLB
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=OUT_GLB)
    names = set(o.name for o in bpy.data.objects)
    male_b = [n for n in names if n.startswith("Seats_Male_") and "_Block" in n]
    fem_b  = [n for n in names if n.startswith("Seats_Female_") and "_Block" in n]
    assert len(male_b) == 12 and len(fem_b) == 12, "Seating blocks changed!"
    print(f"VERIFIED v5 GLB: {len(names)} objects | 12 Male + 12 Female blocks preserved | All 5 gates cleanly open & raycast-verified!")


if __name__ == "__main__":
    main()
