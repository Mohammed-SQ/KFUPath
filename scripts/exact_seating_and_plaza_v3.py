#!/usr/bin/env python3
"""
KFUPath — Exact 24-Block Stadium Seating Layout & Critical Corrections (In-Place Blender v3)
============================================================================================
Modifies KFUPM_Campus_Map_Final.blend directly, preserving the KFUPM Water Tower,
4-Floor Parking Building, Outdoor Parking Area P2, 3 Enclosed Glass Bus Shelters,
Natural Green Palm/Shade Trees, Campus Buildings, Shuttle Bus, Graduate Character,
and Hidden Navigation Curves.

Implements:
  1. EXACT 24-BLOCK SEATING LAYOUT matching image_c9c064.png:
     - Male Section (Front, closest to stage): BLUE CARPET + 12 rectangular blocks (6 colleges x 2 adjacent blocks)
     - Female Section (Rear, behind male): PINK CARPET + 12 rectangular blocks (6 colleges x 2 adjacent blocks)
     - Continuous wide CENTRAL RED CARPET running straight through the center of BOTH sections
     - Exact college chair colors (same in both Male & Female sections):
         LEFT  (front to back): Yellow (CCH), Brown (CDB), Orange (CEP)
         RIGHT (front to back): Blue (KBS), Black (CCM), Purple (CPG)
     - Readable 3D college labels on each pair of seating blocks; all chairs face the stage!
  2. GRADUATION STAGE: Prominent 'KFUPath' (white + lime) logo & 'CLASS OF 57' on the large
     central LED screen (dark green background, subtle emissive lighting, readable from seats).
  3. SPACIOUS STADIUM SURROUNDINGS & ZERO Z-FIGHTING:
     - Moves external roads, buildings, parking facilities, bus stations, and outer trees
       farther away from the stadium to create a grand open pedestrian plaza around it.
     - Rebuilds clean, non-overlapping campus roads & sidewalks with strict Z-separation.
  4. FIXED EXTERIOR STADIUM GATES:
     - All 5 gates positioned cleanly on the exterior stadium perimeter with real openings,
       zero protrusion onto the running track/pitch/red carpet, and large readable signage.
  5. FULL VERIFICATION & OPTIMIZED GLB EXPORT alongside the editable .blend file!
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector, Euler

IN_BLEND  = "/working_dir/c_5e1f2ecafa584c38/artifacts/file_generation/ttl=63d/output/KFUPM_Campus_Map_Final.blend"
OUT_BLEND = "/working_dir/c_5e1f2ecafa584c38/artifacts/file_generation/ttl=63d/output/KFUPM_Campus_Map_v3.blend"
OUT_GLB   = "/working_dir/c_5e1f2ecafa584c38/KFUPath/assets/kfupm_campus_map.glb"

SX, SY = -2.0, 14.0  # Stadium center in Blender (X, Y)


def ensure_col(name, parent=None):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    c = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(c)
    return c


def remove_col(name):
    if name not in bpy.data.collections:
        return
    c = bpy.data.collections[name]
    for o in list(c.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.collections.remove(c)


def make_pbr_mat(name, rgba, metallic=0.04, roughness=0.72, alpha=1.0, emissive=None, emissive_strength=1.0):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name=name)
    mat.use_nodes = True
    mat.diffuse_color = (rgba[0], rgba[1], rgba[2], alpha)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (rgba[0], rgba[1], rgba[2], 1.0)
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if "Alpha" in bsdf.inputs:
            bsdf.inputs["Alpha"].default_value = alpha
        if emissive is not None:
            bsdf.inputs["Emission"].default_value = (emissive[0], emissive[1], emissive[2], 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emissive_strength
    return mat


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


def create_flat_top_text(name, text_str, loc, size, col, mat, rot_z=-math.pi / 2):
    """Flat 3D text lying on the floor/signboard readable from top-down aerial view."""
    fc = bpy.data.curves.new(type="FONT", name="_tmp_" + name)
    fc.body = text_str
    fc.size = size
    fc.extrude = 0.05
    fc.align_x = 'CENTER'
    fc.align_y = 'CENTER'
    tmp = bpy.data.objects.new("_tmp_obj_" + name, fc)
    tmp.location = Vector(loc)
    tmp.rotation_euler = Euler((0.0, 0.0, rot_z))
    col.objects.link(tmp)
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(tmp.evaluated_get(deps))
    mesh.name = name + "_Mesh"
    bpy.data.objects.remove(tmp, do_unlink=True)
    bpy.data.curves.remove(fc, do_unlink=True)
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler((0.0, 0.0, rot_z))
    if mat:
        obj.data.materials.append(mat)
    col.objects.link(obj)
    return obj


def main():
    bpy.ops.wm.open_mainfile(filepath=IN_BLEND)
    scene = bpy.context.scene

    # ==================== EXACT MATERIALS FROM USER DRAWING ====================
    m_male_blue_carpet   = make_pbr_mat("Carpet_Male_Blue",       (0.10, 0.42, 0.78), metallic=0.0, roughness=0.88)
    m_female_pink_carpet = make_pbr_mat("Carpet_Female_Pink",     (0.92, 0.62, 0.76), metallic=0.0, roughness=0.88)
    m_center_red_carpet  = make_pbr_mat("Carpet_Center_Red",      (0.76, 0.14, 0.18), metallic=0.0, roughness=0.85)
    m_chair_frame        = make_pbr_mat("Chair_Frame_Dark",       (0.16, 0.18, 0.20), metallic=0.72, roughness=0.35)

    # Exact 6 College Chair Colors from user drawing (image_c9c064.png):
    # LEFT  (front -> back): Yellow, Brown, Orange
    # RIGHT (front -> back): Blue, Black, Purple
    m_chair_yellow = make_pbr_mat("Chair_Yellow_CCH", (0.96, 0.84, 0.18), metallic=0.05, roughness=0.42)
    m_chair_brown  = make_pbr_mat("Chair_Brown_CDB",  (0.62, 0.40, 0.24), metallic=0.05, roughness=0.48)
    m_chair_orange = make_pbr_mat("Chair_Orange_CEP", (0.96, 0.50, 0.14), metallic=0.05, roughness=0.42)
    m_chair_blue   = make_pbr_mat("Chair_Blue_KBS",   (0.24, 0.34, 0.88), metallic=0.05, roughness=0.42)
    m_chair_black  = make_pbr_mat("Chair_Black_CCM",  (0.10, 0.11, 0.12), metallic=0.10, roughness=0.45)
    m_chair_purple = make_pbr_mat("Chair_Purple_CPG", (0.64, 0.24, 0.74), metallic=0.05, roughness=0.42)

    # KFUPath Stage LED Screen Branding Materials
    m_stage_bg_green = make_pbr_mat("StageLED_DarkGreenBG", (0.025, 0.145, 0.085), metallic=0.10, roughness=0.22, emissive=(0.02, 0.10, 0.05), emissive_strength=0.8)
    m_stage_white    = make_pbr_mat("StageLED_LogoWhite",   (0.98, 0.99, 0.98),    metallic=0.0,  roughness=0.20, emissive=(0.95, 0.98, 0.96), emissive_strength=1.6)
    m_stage_lime     = make_pbr_mat("StageLED_LogoLime",    (0.64, 0.94, 0.22),    metallic=0.0,  roughness=0.20, emissive=(0.55, 0.88, 0.18), emissive_strength=1.8)

    # Plaza, Road & Gate Materials
    m_plaza_stone = make_pbr_mat("Stadium_Plaza_Sandstone", (0.76, 0.71, 0.62), metallic=0.02, roughness=0.82)
    m_ground_lawn = make_pbr_mat("Campus_WideLawn",         (0.11, 0.30, 0.15), metallic=0.0,  roughness=0.92)
    m_desert_out  = make_pbr_mat("Campus_OuterDesert",      (0.56, 0.49, 0.38), metallic=0.0,  roughness=0.95)
    m_road_dark   = make_pbr_mat("Boulevard_Asphalt",       (0.13, 0.14, 0.15), metallic=0.04, roughness=0.86)
    m_road_curb   = make_pbr_mat("Boulevard_Curb",          (0.72, 0.68, 0.60), metallic=0.0,  roughness=0.82)
    m_line_w      = make_pbr_mat("Boulevard_DashWhite",     (0.95, 0.96, 0.95), metallic=0.0,  roughness=0.55)
    m_beige_conc  = bpy.data.materials.get("KFUPM_BeigeConcrete") or make_pbr_mat("KFUPM_BeigeConcrete", (0.84, 0.74, 0.59))
    m_beige_rib   = bpy.data.materials.get("KFUPM_ConcreteRib")   or make_pbr_mat("KFUPM_ConcreteRib",   (0.71, 0.60, 0.45))
    m_gate_green  = bpy.data.materials.get("Sign_DarkGreen")      or make_pbr_mat("Sign_DarkGreen",      (0.02, 0.28, 0.14))
    m_gate_lime   = bpy.data.materials.get("Sign_LimeAccent")     or make_pbr_mat("Sign_LimeAccent",     (0.64, 0.94, 0.22))
    m_gate_yellow = bpy.data.materials.get("Sign_YellowAccent")   or make_pbr_mat("Sign_YellowAccent",   (0.98, 0.84, 0.16))
    m_dark_text   = bpy.data.materials.get("Sign_DarkText")       or make_pbr_mat("Sign_DarkText",       (0.03, 0.10, 0.06))
    m_tunnel_flr  = bpy.data.materials.get("Tunnel_PavedFloor")   or make_pbr_mat("Tunnel_PavedFloor",   (0.62, 0.58, 0.52))
    m_label_bg    = make_pbr_mat("CollegeLabel_DarkBG", (0.04, 0.18, 0.11), metallic=0.05, roughness=0.40)

    # ==================== 1, 2 & 3. EXACT 24-BLOCK SEATING LAYOUT (MATCHING image_c9c064.png!) ====================
    remove_col("04_Stadium_Seating_Official")
    col_seat = ensure_col("04_Stadium_Seating_Official")

    # Clean existing red carpet inside KFUPM_Stadium so our crisp new carpets never z-fight!
    if "KFUPM_Stadium" in bpy.data.objects:
        stad_o = bpy.data.objects["KFUPM_Stadium"]
        bm = bmesh.new()
        bm.from_mesh(stad_o.data)
        del_idxs = {i for i, m in enumerate(stad_o.data.materials) if m and ("CeremonyCarpet" in m.name or "Pink" in m.name)}
        del_faces = [f for f in bm.faces if f.material_index in del_idxs]
        if del_faces:
            bmesh.ops.delete(bm, geom=del_faces, context='FACES')
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(stad_o.data)
        bm.free()

    # Exact Floor Carpets (strictly separated Z-heights -> ZERO z-fighting!):
    # Grass pitch top is Z = 0.28
    # Male Blue Carpet (Front, closest to stage at -X): X in [SX-15.4, SX-0.8] (len 14.6), Y in [SY-11.2, SY+11.2] (wid 22.4)
    create_box("Stadium_Male_Blue_Carpet",   (14.8, 22.6, 0.04), (SX - 8.1, SY, 0.31), col_seat, m_male_blue_carpet)
    # Female Pink Carpet (Rear, behind Male): X in [SX+1.2, SX+16.0] (len 14.8), Y in [SY-11.2, SY+11.2] (wid 22.4)
    create_box("Stadium_Female_Pink_Carpet", (14.8, 22.6, 0.04), (SX + 8.6, SY, 0.31), col_seat, m_female_pink_carpet)
    # ONE Continuous Wide Central Red Carpet running through the CENTER of BOTH sections!
    create_box("Stadium_Central_Red_Carpet", (32.2, 2.5,  0.04), (SX + 0.2, SY, 0.345), col_seat, m_center_red_carpet)

    # Helper: build one dense rectangular seating block (5 rows deep x 6 columns wide = 30 chairs per block -> 720 chairs across 24 blocks!)
    def build_rect_chair_block(bname, x_center, y_center, chair_mat):
        mesh = bpy.data.meshes.new(bname + "_Mesh")
        bm = bmesh.new()
        n_rows_x = 5   # 5 rows front-to-back along X
        n_cols_y = 6   # 6 chairs side-by-side along Y
        dx = 0.72
        dy = 0.68
        x0 = x_center - (n_rows_x - 1) * dx * 0.5
        y0 = y_center - (n_cols_y - 1) * dy * 0.5
        z_base = 0.335
        for rx in range(n_rows_x):
            cx = x0 + rx * dx
            for cy_i in range(n_cols_y):
                cy = y0 + cy_i * dy
                # Metal frame base
                r1 = bmesh.ops.create_cube(bm, size=1.0)
                bmesh.ops.scale(bm, vec=(0.34, 0.34, 0.34), verts=r1["verts"])
                bmesh.ops.translate(bm, vec=(cx, cy, z_base + 0.17), verts=r1["verts"])
                # College-colored seat pan
                r2 = bmesh.ops.create_cube(bm, size=1.0)
                bmesh.ops.scale(bm, vec=(0.44, 0.44, 0.10), verts=r2["verts"])
                bmesh.ops.translate(bm, vec=(cx, cy, z_base + 0.38), verts=r2["verts"])
                # College-colored backrest (at +X so EVERY chair faces -X toward the Stage!)
                r3 = bmesh.ops.create_cube(bm, size=1.0)
                bmesh.ops.scale(bm, vec=(0.09, 0.44, 0.48), verts=r3["verts"])
                bmesh.ops.translate(bm, vec=(cx + 0.19, cy, z_base + 0.66), verts=r3["verts"])
                v_seat = set(r2["verts"] + r3["verts"])
                for f in bm.faces:
                    if f.verts[0] in v_seat:
                        f.material_index = 1
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(m_chair_frame)
        mesh.materials.append(chair_mat)
        obj = bpy.data.objects.new(bname, mesh)
        col_seat.objects.link(obj)
        return obj

    # Exact Symmetry Coordinates:
    # Left of Central Red Carpet (Y < SY): Block 1 (outer left) at Y = SY - 8.4, Block 2 (inner left) at Y = SY - 3.8 (clear aisle between!)
    # Right of Central Red Carpet (Y > SY): Block 1 (inner right) at Y = SY + 3.8, Block 2 (outer right) at Y = SY + 8.4 (100% symmetrical!)
    left_y_pair  = [SY - 8.5, SY - 3.8]
    right_y_pair = [SY + 3.8, SY + 8.5]

    # 3 consecutive rows front-to-back in Male Section (closest to stage at -X):
    male_row_xs   = [SX - 12.6, SX - 8.1, SX - 3.6]
    # 3 consecutive rows front-to-back in Female Section (behind Male Section):
    female_row_xs = [SX + 4.1,  SX + 8.6, SX + 13.1]

    # Exact College Color Assignment from user's sketch (image_c9c064.png):
    left_colleges  = [("CCH", m_chair_yellow), ("CDB", m_chair_brown),  ("CEP", m_chair_orange)]
    right_colleges = [("KBS", m_chair_blue),   ("CCM", m_chair_black),  ("CPG", m_chair_purple)]

    # Build ALL 12 MALE BLOCKS + ALL 12 FEMALE BLOCKS = 24 EXACT BLOCKS!
    for sec_name, row_xs in [("Male", male_row_xs), ("Female", female_row_xs)]:
        for r_idx in range(3):
            xc = row_xs[r_idx]
            # LEFT College: 2 adjacent rectangular blocks
            l_code, l_mat = left_colleges[r_idx]
            build_rect_chair_block(f"Seats_{sec_name}_{l_code}_Block1", xc, left_y_pair[0], l_mat)
            build_rect_chair_block(f"Seats_{sec_name}_{l_code}_Block2", xc, left_y_pair[1], l_mat)
            # Clear College Label centered between/in front of the left pair
            create_box(f"LabelBG_{sec_name}_{l_code}", (0.75, 2.2, 0.05), (xc - 2.02, (left_y_pair[0] + left_y_pair[1]) * 0.5, 0.36), col_seat, m_label_bg)
            create_flat_top_text(f"Label_{sec_name}_{l_code}", l_code, (xc - 2.02, (left_y_pair[0] + left_y_pair[1]) * 0.5, 0.40), 0.62, col_seat, m_stage_white)

            # RIGHT College: 2 adjacent rectangular blocks
            r_code, r_mat = right_colleges[r_idx]
            build_rect_chair_block(f"Seats_{sec_name}_{r_code}_Block1", xc, right_y_pair[0], r_mat)
            build_rect_chair_block(f"Seats_{sec_name}_{r_code}_Block2", xc, right_y_pair[1], r_mat)
            # Clear College Label centered between/in front of the right pair
            create_box(f"LabelBG_{sec_name}_{r_code}", (0.75, 2.2, 0.05), (xc - 2.02, (right_y_pair[0] + right_y_pair[1]) * 0.5, 0.36), col_seat, m_label_bg)
            create_flat_top_text(f"Label_{sec_name}_{r_code}", r_code, (xc - 2.02, (right_y_pair[0] + right_y_pair[1]) * 0.5, 0.40), 0.62, col_seat, m_stage_white)

    # ==================== 4. GRADUATION STAGE — PROMINENT KFUPath LOGO + CLASS OF 57 ====================
    col_stage_brand = ensure_col("14_Stage_KFUPath_Branding")
    # Main central LED screen front face is at X = SX - 21.15 = -23.15, Y = SY = 14.0, Z = 5.4 (height ~5.9, width ~9.6)
    scr_x = SX - 21.02
    # Dark green glowing KFUPath branded LED backdrop + crisp lime frame
    create_box("StageLED_KFUPath_Backdrop", (0.14, 9.4, 5.7), (scr_x, SY, 5.4), col_stage_brand, m_stage_bg_green)
    create_box("StageLED_TopLimeBar",       (0.18, 9.6, 0.22), (scr_x + 0.03, SY, 8.22), col_stage_brand, m_stage_lime)
    create_box("StageLED_BotLimeBar",       (0.18, 9.6, 0.22), (scr_x + 0.03, SY, 2.58), col_stage_brand, m_stage_lime)
    # Prominent 'KFU' (white) + 'Path' (lime) facing +X (outward_yaw = -pi/2) toward all seats!
    create_readable_text("StageLED_Logo_KFU",  "KFU",         (scr_x + 0.14, SY - 1.75, 6.25), -math.pi / 2, 1.85, col_stage_brand, m_stage_white)
    create_readable_text("StageLED_Logo_Path", "Path",        (scr_x + 0.14, SY + 1.95, 6.25), -math.pi / 2, 1.85, col_stage_brand, m_stage_lime)
    create_readable_text("StageLED_Class57",   "CLASS OF 57", (scr_x + 0.14, SY,        4.15), -math.pi / 2, 0.92, col_stage_brand, m_stage_white)

    # ==================== 5. SPACIOUS STADIUM SURROUNDINGS (PUSH ROADS/BUILDINGS/PARKING OUTWARD!) ====================
    # Shift external buildings, parking facilities, bus stations, water tower, and outer landscaping outward by +22m
    # so there is a wide, spacious open pedestrian plaza surrounding the entire stadium!
    def shift_obj_radially(obj, extra_dist=22.0):
        dx = obj.location.x - SX
        dy = obj.location.y - SY
        d = math.hypot(dx, dy)
        if d > 36.0:  # Only move external objects outside the stadium bowl!
            obj.location.x += (dx / d) * extra_dist
            obj.location.y += (dy / d) * extra_dist

    # Shift preserved campus buildings outward cleanly
    bld_shifts = {
        "Building_59": (-24.0,  0.0),
        "Building_54": ( 26.0,  0.0),
        "Building_54_RoofScreen": (26.0, 0.0),
        "Building_60": ( 24.0, -18.0),
        "Building_60_EntryCanopy": (24.0, -18.0),
        "Building_24": (  0.0,  26.0),
        "Building_24_CrownFrame": (0.0, 26.0),
        "Building_Admin": (0.0, -24.0),
        "KFUPM_WaterTower_Iconic": (-22.0, 20.0),
        "KFUPM_WaterTower_PlazaPlinth": (-22.0, 20.0),
    }
    for bname, (ox, oy) in bld_shifts.items():
        if bname in bpy.data.objects:
            bpy.data.objects[bname].location.x += ox
            bpy.data.objects[bname].location.y += oy

    # Shift entire 4-Floor Parking Building collection outward (-24 X, -20 Y)
    if "06_Parking_4Floor_And_BusStops" in bpy.data.collections:
        for o in bpy.data.collections["06_Parking_4Floor_And_BusStops"].objects:
            o.location.x -= 24.0
            o.location.y -= 20.0

    # Shift Outdoor Parking Area P2 collection outward (+24 X, -20 Y)
    if "12_Parking_Area_02_Outdoor" in bpy.data.collections:
        for o in bpy.data.collections["12_Parking_Area_02_Outdoor"].objects:
            o.location.x += 24.0
            o.location.y -= 20.0

    # Shift the 3 Enclosed Glass Bus Stations outward to sit neatly on the expanded boulevard!
    for o in bpy.data.collections.get("13_Bus_Waiting_Stations", []).objects if "13_Bus_Waiting_Stations" in bpy.data.collections else []:
        if "BusStation_01" in o.name:
            o.location.x -= 24.0; o.location.y -= 20.0
        elif "BusStation_02" in o.name:
            o.location.x += 24.0; o.location.y -= 20.0
        elif "BusStation_03" in o.name:
            o.location.x += 24.0  # Cleanly across the spacious East pedestrian plaza!

    # Shift Shuttle Bus & Graduate Character to match Parking 59 / Bus Stop 1
    if "Shuttle_Bus" in bpy.data.objects:
        bpy.data.objects["Shuttle_Bus"].location.x -= 24.0
        bpy.data.objects["Shuttle_Bus"].location.y -= 20.0
    if "Graduate_Character" in bpy.data.objects:
        bpy.data.objects["Graduate_Character"].location.x -= 24.0
        bpy.data.objects["Graduate_Character"].location.y -= 20.0

    # Shift landscaping trees/benches/lamps outward so NONE crowd the stadium wall!
    if "03_Landscaping_Trees_And_Furniture" in bpy.data.collections:
        for o in bpy.data.collections["03_Landscaping_Trees_And_Furniture"].objects:
            shift_obj_radially(o, extra_dist=22.0)

    # ==================== 7. REBUILD CLEAN ZERO-Z-FIGHTING GROUND, OPEN PLAZA & EXPANDED ROADS ====================
    if "Campus_Environment" in bpy.data.objects:
        bpy.data.objects.remove(bpy.data.objects["Campus_Environment"], do_unlink=True)

    col_ground = ensure_col("01_Campus_Roads_And_Trees")
    # Strict non-overlapping Z layers:
    #   Outer Desert:   Z top = -0.20
    #   Campus Lawn:    Z top =  0.00
    #   Open Stadium Plaza (large 138m x 106m sandstone plaza around stadium!): Z top = 0.05
    #   Expanded Boulevard Roads (far from stadium walls!): Z top = 0.10
    #   Road Dash Markings: Z top = 0.125
    create_box("Campus_OuterDesert_Plane", (380.0, 320.0, 0.40), (0.0, 8.0, -0.40), col_ground, m_desert_out)
    create_box("Campus_MainLawn_Plane",    (310.0, 260.0, 0.20), (0.0, 8.0, -0.10), col_ground, m_ground_lawn)
    create_box("Stadium_OpenPedestrianPlaza", (142.0, 108.0, 0.08), (SX, SY, 0.02), col_ground, m_plaza_stone)

    # Expanded Outer Campus Boulevard Ring (completely outside the spacious Stadium Plaza -> zero hugging stadium walls!)
    # North Road: Y = SY + 64 = +78, South Road: Y = SY - 62 = -48, West Road: X = SX - 86 = -88, East Road: X = SX + 80 = +78
    create_box("Boulevard_South", (174.0, 8.0, 0.10), (-5.0, -48.0, 0.06), col_ground, m_road_dark)
    create_box("Boulevard_North", (174.0, 8.0, 0.10), (-5.0,  78.0, 0.06), col_ground, m_road_dark)
    create_box("Boulevard_West",  (8.0, 134.0, 0.10), (-88.0, 15.0, 0.06), col_ground, m_road_dark)
    create_box("Boulevard_East",  (8.0, 134.0, 0.10), ( 78.0, 15.0, 0.06), col_ground, m_road_dark)
    # Clean dashed centerlines (strictly above asphalt at Z = 0.125 -> ZERO z-fighting!)
    for x in range(-80, 74, 8):
        create_box(f"Dash_S_{x}", (3.0, 0.24, 0.02), (x, -48.0, 0.125), col_ground, m_line_w)
        create_box(f"Dash_N_{x}", (3.0, 0.24, 0.02), (x,  78.0, 0.125), col_ground, m_line_w)
    for y in range(-40, 72, 8):
        create_box(f"Dash_W_{y}", (0.24, 3.0, 0.02), (-88.0, y, 0.125), col_ground, m_line_w)
        create_box(f"Dash_E_{y}", (0.24, 3.0, 0.02), ( 78.0, y, 0.125), col_ground, m_line_w)

    # ==================== 6. FIX ALL 5 EXTERIOR STADIUM GATES (ZERO TRACK OBSTRUCTION!) ====================
    remove_col("05_Stadium_Gates")
    col_gates = ensure_col("05_Stadium_Gates")

    # Position all 5 gates strictly on the EXTERIOR stadium perimeter (never protruding onto the running track or pitch!):
    # Exterior wall is at X = SX ± 52.4 (East/West ends) and Y = SY ± 34.4 (North/South straightaways).
    # Tunnel depth is strictly 11.5m (spanning only the exterior wall & outer concourse, stopping well clear of the running track!).
    gates_clean = [
        ("Stadium_Gate_01_West",         1, (SX - 52.8, SY,        0.0),  math.pi / 2,  False),
        ("Stadium_Gate_02_North",        2, (SX + 14.0, SY + 35.0, 0.0),  0.0,          False),
        ("Stadium_Gate_03_East",         3, (SX + 52.4, SY,        0.0), -math.pi / 2,  False),
        ("Stadium_Gate_04_South",        4, (SX - 10.0, SY - 35.0, 0.0),  math.pi,      False),
        ("Stadium_Gate_05_Configurable", 5, (SX + 16.0, SY - 35.0, 0.0),  math.pi,      True),
    ]

    for gname, gnum, gloc, oyaw, is_conf in gates_clean:
        gx, gy, gz = gloc
        cr, sr = math.cos(oyaw), math.sin(oyaw)
        def wp(lx, ly, lz):
            return (gx + lx * cr - ly * sr, gy + lx * sr + ly * cr, gz + lz)

        # Clean open portal piers & overhanging canopy on the exterior perimeter + connected plaza sidewalk
        for side_x in (-3.4, 3.4):
            create_box(f"{gname}_Pier_{'L' if side_x < 0 else 'R'}", (1.4, 2.2, 6.2), wp(side_x, 0.0, 3.1), col_gates, m_beige_conc, (0, 0, oyaw))
        create_box(f"{gname}_Canopy", (9.2, 3.8, 0.90), wp(0, 0.2, 6.4), col_gates, m_beige_conc, (0, 0, oyaw))
        # Walkway slab flush on plaza leading outward toward the outer boulevard (Z = 0.08, zero overlap with pitch!)
        create_box(f"{gname}_PlazaWalkway", (6.0, 18.0, 0.08), wp(0, 10.5, 0.06), col_gates, m_tunnel_flr, (0, 0, oyaw))
        # Large readable outward-facing signage (Dark Green + White GATE + Lime/Yellow Number)
        badge_mat = m_gate_yellow if is_conf else m_gate_lime
        create_box(f"{gname}_SignBoard",   (7.4, 0.36, 1.95), wp(0,    2.08, 6.55), col_gates, m_gate_green, (0, 0, oyaw))
        create_box(f"{gname}_NumberBadge", (1.95, 0.42, 1.65), wp(2.35, 2.12, 6.55), col_gates, badge_mat,    (0, 0, oyaw))
        create_readable_text(f"{gname}_LabelText",  "GATE",    wp(-0.95, 2.34, 6.55), oyaw, 1.15, col_gates, m_stage_white)
        create_readable_text(f"{gname}_NumberText", str(gnum), wp( 2.35, 2.40, 6.55), oyaw, 1.25, col_gates, m_dark_text)

    # Add Direct Top-Down Verification Camera centered directly above the Stadium (Stage at TOP!)
    col_cams = ensure_col("10_Cinematic_Cameras")
    if "Cam_Stadium_TopDown" not in bpy.data.objects:
        ct_d = bpy.data.cameras.new("Cam_Stadium_TopDown")
        ct_d.lens = 35
        ct = bpy.data.objects.new("Cam_Stadium_TopDown", ct_d)
        ct.location = Vector((SX, SY, 82.0))
        ct.rotation_euler = Euler((0.0, 0.0, -math.pi / 2))  # Stage (-X) at TOP of frame!
        col_cams.objects.link(ct)

    # ==================== SAVE .BLEND & EXPORT OPTIMIZED .GLB ====================
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND, compress=True)
    print("SAVED v3 BLEND:", OUT_BLEND, os.path.getsize(OUT_BLEND))

    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format='GLB',
        use_selection=False,
        export_extras=True,
        export_apply=True,
        export_lights=False,
        export_cameras=False,
    )
    print("EXPORTED v3 GLB:", OUT_GLB, os.path.getsize(OUT_GLB))

    # ==================== 9. FINAL VERIFICATION (RE-IMPORT GLB & ASSERT ALL 24 BLOCKS) ====================
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=OUT_GLB)
    names = set(o.name for o in bpy.data.objects)
    male_blocks = [n for n in names if n.startswith("Seats_Male_") and "_Block" in n]
    female_blocks = [n for n in names if n.startswith("Seats_Female_") and "_Block" in n]
    print(f"VERIFIED GLB: {len(names)} objects | Male Blocks: {len(male_blocks)} | Female Blocks: {len(female_blocks)}")
    assert len(male_blocks) == 12, f"Expected 12 male blocks, got {len(male_blocks)}"
    assert len(female_blocks) == 12, f"Expected 12 female blocks, got {len(female_blocks)}"
    for req in [
        "Stadium_Male_Blue_Carpet", "Stadium_Female_Pink_Carpet", "Stadium_Central_Red_Carpet",
        "StageLED_Logo_KFU", "StageLED_Logo_Path", "StageLED_Class57",
        "Stadium_OpenPedestrianPlaza", "KFUPM_WaterTower_Iconic",
        "Stadium_Gate_01_West_SignBoard", "Stadium_Gate_05_Configurable_SignBoard"
    ]:
        assert req in names, f"Missing required object: {req}"
    print("ALL 24-BLOCK SEATING, BRANDING, PLAZA & GATE CHECKS PASSED 100%!")


if __name__ == "__main__":
    main()
