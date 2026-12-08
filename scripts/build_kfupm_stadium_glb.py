#!/usr/bin/env python3
"""
ENHANCED 10,000+ Seat KFUPM Stadium (Building 36) GLB Generator.
Features:
  - Monumental 10,000+ seat racetrack-oval bowl with ACTUAL 3D STADIUM CHAIRS on the
    grandstand tiers (North, South, East, West curves) + North VIP Pavilion
  - Authentic KFUPM fluted-sandstone outer bowl & Jabal hillside academic buildings
  - Authentic Batch 55/57 Western Stage (3 giant LED screens, 2 vertical totems, 2 flanking
    sandstone/cyan pylons, concert truss, and 7 fanning purple-white volumetric sky beams)
  - Exact 12-College Pitch Chair Layout (2 per row: 1 Left + 1 Right):
      FRONT (Male — 3 rows x 2 cols):
        Row 1: CEP (Orange)    | Red Carpet | CCH (Tan)
        Row 2: CDB (Brown)     | Red Carpet | CCM (Mint Teal)
        Row 3: CPG (Burgundy)  | Red Carpet | KBS (Royal Blue)
      WIDE CENTRAL CROSS-AISLE SPACE
      BACK (Female — on CLEAR PINK FLOOR CARPET, 3 rows x 2 cols, chairs in exact college colors):
        Row 4: CEP (Orange)    | Pink Floor | CCH (Tan)
        Row 5: CDB (Brown)     | Pink Floor | CCM (Mint Teal)
        Row 6: CPG (Burgundy)  | Pink Floor | KBS (Royal Blue)
  - Glowing Procession Arch (بوابة المسيرة), 4 Floodlight Towers, and Articulated Graduate Character
"""

import math
import os
import sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_kfupm_glb import (
    GLBBuilder, MeshBucket, make_box, make_cylinder, make_sphere,
    make_stadium_loop_ring, add_kfupm_stone_building, add_grandstand_stadium_chairs
)


def add_official_chair(bucket, cx, cz, m_frame, m_seat_color, face_rot_y=-math.pi / 2, scale=0.95):
    s = scale
    leg_h = 0.44 * s
    for lx in (-0.19 * s, 0.19 * s):
        for lz in (-0.19 * s, 0.19 * s):
            rx = lx * math.cos(face_rot_y) + lz * math.sin(face_rot_y)
            rz = -lx * math.sin(face_rot_y) + lz * math.cos(face_rot_y)
            bucket.add(m_frame, make_box(0.045 * s, leg_h, 0.045 * s, pos=(cx + rx, leg_h * 0.5, cz + rz), rot_y=face_rot_y))
    bucket.add(m_seat_color, make_box(0.46 * s, 0.09 * s, 0.46 * s, pos=(cx, 0.46 * s, cz), rot_y=face_rot_y))
    bx_off = -0.21 * s * math.sin(face_rot_y)
    bz_off = -0.21 * s * math.cos(face_rot_y)
    bucket.add(m_seat_color, make_box(0.46 * s, 0.56 * s, 0.08 * s, pos=(cx + bx_off, 0.77 * s, cz + bz_off), rot_y=face_rot_y))


def build_accurate_stadium_glb(out_path):
    gb = GLBBuilder()

    # ==================== MATERIALS ====================
    m_ground       = gb.add_material("DesertPlaza",       (0.16, 0.16, 0.14, 1.0), metallic=0.0, roughness=0.92)
    m_kfupm_stone  = gb.add_material("KFUPM_Sandstone",   (0.815, 0.695, 0.535, 1.0), metallic=0.02, roughness=0.78)
    m_kfupm_rib    = gb.add_material("KFUPM_FlutedRib",   (0.700, 0.575, 0.425, 1.0), metallic=0.02, roughness=0.82)
    m_kfupm_recess = gb.add_material("KFUPM_StoneShadow", (0.370, 0.305, 0.230, 1.0), metallic=0.04, roughness=0.86)
    m_concourse    = gb.add_material("ConcreteConcourse", (0.76, 0.71, 0.63, 1.0), metallic=0.02, roughness=0.80)
    m_bleacher     = gb.add_material("ConcreteBleacher",  (0.68, 0.63, 0.55, 1.0), metallic=0.04, roughness=0.78)
    m_bleacher_dk  = gb.add_material("BleacherStepDark",  (0.48, 0.44, 0.38, 1.0), metallic=0.05, roughness=0.82)
    m_stad_chair_a = gb.add_material("GrandstandChairGreen", (0.11, 0.44, 0.24, 1.0), metallic=0.05, roughness=0.55)
    m_stad_chair_b = gb.add_material("GrandstandChairBeige", (0.85, 0.81, 0.73, 1.0), metallic=0.05, roughness=0.55)
    m_vip_roof     = gb.add_material("VIPCanopyWhite",    (0.90, 0.88, 0.84, 1.0), metallic=0.08, roughness=0.45)
    m_glass        = gb.add_material("BronzeGlass",       (0.11, 0.19, 0.22, 1.0), metallic=0.78, roughness=0.14)
    m_track        = gb.add_material("AthleticsTrack",    (0.64, 0.23, 0.17, 1.0), metallic=0.0, roughness=0.84)
    m_line_w       = gb.add_material("FieldLineWhite",    (0.95, 0.96, 0.95, 1.0), metallic=0.0, roughness=0.55, emissive=(0.12, 0.13, 0.12))
    m_pitch_lt     = gb.add_material("TurfLight",         (0.095, 0.36, 0.165, 1.0), metallic=0.0, roughness=0.88)
    m_pitch_dk     = gb.add_material("TurfDark",          (0.068, 0.29, 0.135, 1.0), metallic=0.0, roughness=0.88)
    m_carpet_red   = gb.add_material("ProcessionCarpet",  (0.48, 0.10, 0.14, 1.0), metallic=0.0, roughness=0.80)
    m_pink_floor   = gb.add_material("WomenSectionPinkFloor", (0.945, 0.545, 0.735, 1.0), metallic=0.0, roughness=0.78, emissive=(0.14, 0.04, 0.09))
    m_stage_blk    = gb.add_material("StageBlackDeck",    (0.06, 0.08, 0.10, 1.0), metallic=0.35, roughness=0.45)
    m_steel        = gb.add_material("TrussSteel",        (0.14, 0.16, 0.18, 1.0), metallic=0.80, roughness=0.30)
    m_silver       = gb.add_material("FloodlightMast",    (0.76, 0.78, 0.80, 1.0), metallic=0.75, roughness=0.28)
    m_pylon_cyan   = gb.add_material("StagePylonCyan",    (0.16, 0.62, 0.95, 1.0), metallic=0.15, roughness=0.20, emissive=(0.18, 0.55, 0.90))
    m_led_center   = gb.add_material("StageLEDCenter",    (0.28, 0.88, 0.95, 1.0), metallic=0.05, roughness=0.15, emissive=(0.24, 0.78, 0.88))
    m_led_side     = gb.add_material("StageLEDSide",      (0.16, 0.68, 0.92, 1.0), metallic=0.05, roughness=0.18, emissive=(0.16, 0.56, 0.82))
    m_led_frame    = gb.add_material("StageLEDLimeTrim",  (0.64, 0.94, 0.22, 1.0), metallic=0.10, roughness=0.25, emissive=(0.45, 0.76, 0.12))
    m_lamp_warm    = gb.add_material("FloodlightGlow",    (1.00, 0.96, 0.84, 1.0), metallic=0.0, roughness=0.15, emissive=(0.98, 0.92, 0.72))
    m_beam_purple  = gb.add_material("SpotlightBeam",     (0.62, 0.52, 0.98, 0.16), metallic=0.0, roughness=0.20, emissive=(0.42, 0.34, 0.85), double_sided=True, alpha_mode="BLEND")
    m_arch_purple  = gb.add_material("ProcessionArchMat", (0.72, 0.20, 0.88, 1.0), metallic=0.20, roughness=0.25, emissive=(0.55, 0.12, 0.75))

    m_chair_frame  = gb.add_material("ChairMetalFrame",   (0.22, 0.24, 0.26, 1.0), metallic=0.70, roughness=0.35)
    m_gold_vip     = gb.add_material("ChairVIPGold",      (0.95, 0.76, 0.20, 1.0), metallic=0.35, roughness=0.30, emissive=(0.25, 0.18, 0.03))

    # EXACT OFFICIAL 6 KFUPM COLLEGE SEAT COLORS
    official_colleges = [
        ("CEP", gb.add_material("Chair_CEP_Orange",   (0.957, 0.482, 0.125, 1.0), roughness=0.45, emissive=(0.14, 0.06, 0.01))),
        ("CCH", gb.add_material("Chair_CCH_Tan",      (0.831, 0.576, 0.357, 1.0), roughness=0.45, emissive=(0.11, 0.07, 0.03))),
        ("CDB", gb.add_material("Chair_CDB_Brown",    (0.490, 0.306, 0.208, 1.0), roughness=0.48, emissive=(0.06, 0.03, 0.02))),
        ("CCM", gb.add_material("Chair_CCM_MintTeal", (0.545, 0.765, 0.722, 1.0), roughness=0.42, emissive=(0.08, 0.14, 0.12))),
        ("CPG", gb.add_material("Chair_CPG_Burgundy", (0.596, 0.118, 0.220, 1.0), roughness=0.45, emissive=(0.10, 0.01, 0.03))),
        ("KBS", gb.add_material("Chair_KBS_RoyalBlue",(0.000, 0.294, 0.553, 1.0), roughness=0.45, emissive=(0.00, 0.05, 0.12))),
    ]

    m_gown   = gb.add_material("GradGown",   (0.07, 0.09, 0.11, 1.0), roughness=0.68)
    m_skin   = gb.add_material("GradSkin",   (0.84, 0.66, 0.52, 1.0), roughness=0.65)
    m_stole  = gb.add_material("GradStole",  (0.12, 0.66, 0.30, 1.0), roughness=0.40, emissive=(0.05, 0.22, 0.07))
    m_tassel = gb.add_material("GradTassel", (0.98, 0.80, 0.18, 1.0), metallic=0.4, roughness=0.25, emissive=(0.28, 0.20, 0.02))

    # ==================== 1. MASSIVE 10,000+ SEAT STADIUM BOWL & GRANDSTAND CHAIRS ====================
    bowl = MeshBucket()
    bowl.add(m_ground, make_box(240, 0.5, 190, pos=(0, -0.35, 0)))

    straight_x = 30.0
    bowl.add(m_concourse, make_stadium_loop_ring(straight_x, 28.0, 33.5, 0.0, 0.26, arc_segs=26))

    tier_chair_specs = []
    for tier in range(14):
        r_i = 33.5 + tier * 1.1
        r_o = r_i + 1.12
        y_b = 0.26 + tier * 0.60
        y_t = y_b + 0.62
        bowl.add(m_bleacher if tier % 2 == 0 else m_bleacher_dk,
                 make_stadium_loop_ring(straight_x, r_i, r_o, y_b, y_t, arc_segs=26, open_east_gap=(tier < 6)))
        if tier % 2 == 0:
            tier_chair_specs.append(((r_i + r_o) * 0.5, y_t))

    # Actual 3D Stadium Chairs wrapping all grandstand tiers!
    stad_chairs = MeshBucket()
    add_grandstand_stadium_chairs(stad_chairs, straight_x, tier_chair_specs, m_stad_chair_a, m_stad_chair_b, pos=(0, 0, 0), open_east_gap=True, chair_scale=0.72)

    bowl.add(m_kfupm_stone, make_stadium_loop_ring(straight_x, 49.0, 51.2, 0.0, 10.2, arc_segs=28, open_east_gap=True))
    bowl.add(m_kfupm_rib, make_stadium_loop_ring(straight_x, 48.5, 51.8, 10.2, 11.0, arc_segs=28))

    for sx_pos in (-25, -15, -5, 5, 15, 25):
        for side_z in (-1, 1):
            bowl.add(m_concourse, make_box(1.3, 0.40, 15.5, pos=(sx_pos, 4.8, side_z * 41.2), rot_x=side_z * -0.50))

    vip = MeshBucket()
    vip.add(m_kfupm_stone, make_box(28.0, 4.8, 9.2, pos=(0, 11.4, -48.0)))
    vip.add(m_glass, make_box(23.5, 3.0, 0.3, pos=(0, 11.6, -43.3)))
    vip.add(m_vip_roof, make_box(32.0, 0.65, 13.8, pos=(0, 14.4, -46.2), rot_x=0.06))
    for px in (-13, -4.5, 4.5, 13):
        vip.add(m_kfupm_rib, make_box(0.60, 5.2, 0.60, pos=(px, 11.8, -40.2)))

    jabal = MeshBucket()
    add_kfupm_stone_building(jabal, -98, -16, 24, 18, 20.0, m_kfupm_stone, m_kfupm_rib, m_kfupm_recess, m_glass, rot_y=math.pi / 2, colonnade=True, tower_wing=True)
    add_kfupm_stone_building(jabal, -98,  20, 22, 16, 16.0, m_kfupm_stone, m_kfupm_rib, m_kfupm_recess, m_glass, rot_y=math.pi / 2, colonnade=True, tower_wing=True)

    # ==================== 2. RUNNING TRACK & FOOTBALL PITCH ====================
    field = MeshBucket()
    field.add(m_track, make_stadium_loop_ring(straight_x, 21.0, 28.0, 0.04, 0.20, arc_segs=26))
    for lr in (22.8, 24.6, 26.4):
        field.add(m_line_w, make_stadium_loop_ring(straight_x, lr, lr + 0.12, 0.19, 0.22, arc_segs=26))
    field.add(m_track, make_box(70.0, 0.16, 42.0, pos=(0, 0.10, 0)))

    for st in range(18):
        px = -27.2 + st * 3.2
        field.add(m_pitch_lt if st % 2 == 0 else m_pitch_dk, make_box(3.2, 0.20, 36.4, pos=(px, 0.12, 0)))
    field.add(m_line_w, make_box(57.6, 0.03, 0.20, pos=(0, 0.23, -18.1)))
    field.add(m_line_w, make_box(57.6, 0.03, 0.20, pos=(0, 0.23,  18.1)))
    field.add(m_line_w, make_box(0.20, 0.03, 36.4, pos=(-28.8, 0.23, 0)))
    field.add(m_line_w, make_box(0.20, 0.03, 36.4, pos=( 28.8, 0.23, 0)))
    field.add(m_carpet_red, make_box(52.0, 0.03, 2.2, pos=(2.0, 0.235, 0)))

    # Clear Pink Floor Carpet under the Women's Back 6-College Section!
    pink_floor_b = MeshBucket()
    pink_floor_b.add(m_pink_floor, make_box(22.5, 0.06, 27.0, pos=(15.5, 0.24, 0)))

    # ==================== 3. AUTHENTIC BATCH 55/57 CEREMONIAL STAGE ====================
    stage = MeshBucket()
    st_x = -32.0
    stage.add(m_stage_blk, make_box(8.8, 2.2, 28.0, pos=(st_x, 1.1, 0)))
    stage.add(m_led_frame, make_box(0.24, 0.24, 28.0, pos=(st_x + 4.45, 2.12, 0)))
    for pz in (-18.0, 18.0):
        stage.add(m_kfupm_stone, make_box(4.2, 14.5, 4.4, pos=(st_x - 1.0, 7.25, pz)))
        stage.add(m_pylon_cyan, make_box(0.32, 12.5, 2.0, pos=(st_x + 1.16, 7.0, pz)))
    stage.add(m_steel, make_box(0.9, 9.4, 15.2, pos=(st_x - 1.6, 7.2, 0)))
    stage.add(m_led_center, make_box(0.34, 8.4, 14.2, pos=(st_x - 1.12, 7.2, 0)))
    for tz in (-8.5, 8.5):
        stage.add(m_steel, make_box(0.8, 9.4, 1.3, pos=(st_x - 1.5, 7.2, tz)))
        stage.add(m_pylon_cyan, make_box(0.32, 8.4, 0.78, pos=(st_x - 1.05, 7.2, tz)))
    for sz_s in (-13.2, 13.2):
        stage.add(m_steel, make_box(0.9, 8.0, 7.2, pos=(st_x - 1.4, 6.6, sz_s)))
        stage.add(m_led_side, make_box(0.34, 6.9, 6.4, pos=(st_x - 0.92, 6.6, sz_s)))
    stage.add(m_steel, make_box(2.6, 0.80, 32.0, pos=(st_x - 1.2, 12.6, 0)))
    for bi in range(-3, 4):
        stage.add(m_beam_purple, make_cylinder(3.4, 0.30, 36.0, segs=12, pos=(st_x - 1.2, 28.5, bi * 6.5), rot_x=-bi * 0.22, capped=False))

    arch = MeshBucket()
    for ax in (-2.8, 2.8):
        arch.add(m_steel, make_cylinder(0.40, 0.48, 7.8, segs=10, pos=(ax, 3.9, -24.5)))
        arch.add(m_arch_purple, make_cylinder(0.50, 0.50, 0.95, segs=10, pos=(ax, 6.9, -24.5)))
    arch.add(m_arch_purple, make_box(7.0, 1.35, 1.35, pos=(0, 8.0, -24.5)))

    lights = MeshBucket()
    for fx, fz in [(-46, -40), (46, -40), (-46, 40), (46, 40)]:
        lights.add(m_silver, make_cylinder(0.55, 1.05, 36.0, segs=10, pos=(fx, 18.0, fz)))
        ang_in = math.atan2(-fz, -fx)
        lights.add(m_steel, make_box(1.05, 4.0, 8.0, pos=(fx, 36.2, fz), rot_y=-ang_in))
        lights.add(m_lamp_warm, make_box(0.34, 3.4, 7.2, pos=(fx + math.cos(ang_in) * 0.65, 36.2, fz + math.sin(ang_in) * 0.65), rot_y=-ang_in))

    # ==================== 4. EXACT 2-PER-ROW 12-COLLEGE CHAIR LAYOUT (FRONT MALE / BACK FEMALE ON PINK FLOOR) ====================
    vip_chairs = MeshBucket()
    for rz in [-11.0 + r * 1.45 for r in range(7)] + [2.4 + r * 1.45 for r in range(7)]:
        for cx in (-25.0, -23.2):
            add_official_chair(vip_chairs, cx, rz, m_chair_frame, m_gold_vip, scale=0.96)

    left_z_rows  = [-11.4, -9.6, -7.8, -6.0, -4.2]  # 5 rows on Left (-Z)
    right_z_rows = [  4.2,  6.0,  7.8,  9.6, 11.4]  # 5 rows on Right (+Z)

    male_row_x = [
        [-20.2, -18.5, -16.8, -15.1],  # Row 1: CEP (L) | CCH (R)
        [-12.6, -10.9,  -9.2,  -7.5],  # Row 2: CDB (L) | CCM (R)
        [ -5.0,  -3.3,  -1.6,   0.1],  # Row 3: CPG (L) | KBS (R)
    ]
    female_row_x = [
        [  5.8,   7.5,   9.2,  10.9],  # Row 4 (Pink Floor): CEP (L) | CCH (R)
        [ 13.4,  15.1,  16.8,  18.5],  # Row 5 (Pink Floor): CDB (L) | CCM (R)
        [ 21.0,  22.7,  24.4,  26.1],  # Row 6 (Pink Floor): CPG (L) | KBS (R)
    ]

    college_seat_nodes = []
    pairs = [(0, 1), (2, 3), (4, 5)]  # (CEP,CCH), (CDB,CCM), (CPG,KBS)
    for r_idx, (c_left, c_right) in enumerate(pairs):
        code_l, mat_l = official_colleges[c_left]
        code_r, mat_r = official_colleges[c_right]

        # Male Front Left & Right
        bm_l, bm_r = MeshBucket(), MeshBucket()
        for cx in male_row_x[r_idx]:
            for rz in left_z_rows:  add_official_chair(bm_l, cx, rz, m_chair_frame, mat_l, scale=0.95)
            for rz in right_z_rows: add_official_chair(bm_r, cx, rz, m_chair_frame, mat_r, scale=0.95)
        college_seat_nodes.append((f"Seats_Male_{code_l}", bm_l))
        college_seat_nodes.append((f"Seats_Male_{code_r}", bm_r))

        # Female Back Left & Right (on Pink Floor!)
        bf_l, bf_r = MeshBucket(), MeshBucket()
        for cx in female_row_x[r_idx]:
            for rz in left_z_rows:  add_official_chair(bf_l, cx, rz, m_chair_frame, mat_l, scale=0.95)
            for rz in right_z_rows: add_official_chair(bf_r, cx, rz, m_chair_frame, mat_r, scale=0.95)
        college_seat_nodes.append((f"Seats_Female_{code_l}", bf_l))
        college_seat_nodes.append((f"Seats_Female_{code_r}", bf_r))

    # ==================== 5. ARTICULATED GRADUATE CHARACTER ====================
    char_torso = MeshBucket()
    char_torso.add(m_gown, make_cylinder(0.24, 0.38, 0.88, segs=14, pos=(0, 0.44, 0)))
    char_torso.add(m_stole, make_box(0.10, 0.64, 0.08, pos=(-0.11, 0.50, 0.25)))
    char_torso.add(m_stole, make_box(0.10, 0.64, 0.08, pos=( 0.11, 0.50, 0.25)))
    char_torso.add(m_led_frame, make_box(0.30, 0.07, 0.22, pos=(0, 0.84, 0.07)))
    char_head = MeshBucket()
    char_head.add(m_skin, make_sphere(0.21, lat=10, lon=12, pos=(0, 0.22, 0)))
    char_head.add(m_gown, make_cylinder(0.20, 0.21, 0.13, segs=12, pos=(0, 0.39, 0)))
    char_head.add(m_gown, make_box(0.52, 0.05, 0.52, pos=(0, 0.47, 0), rot_y=math.pi / 4))
    char_head.add(m_tassel, make_cylinder(0.03, 0.04, 0.24, segs=6, pos=(0.22, 0.35, 0.10)))
    char_arm = MeshBucket()
    char_arm.add(m_gown, make_cylinder(0.08, 0.12, 0.52, segs=8, pos=(0, -0.26, 0)))
    char_arm.add(m_skin, make_sphere(0.07, lat=6, lon=8, pos=(0, -0.55, 0)))
    char_leg = MeshBucket()
    char_leg.add(m_gown, make_cylinder(0.10, 0.09, 0.68, segs=8, pos=(0, -0.34, 0)))
    char_leg.add(m_steel, make_box(0.14, 0.11, 0.26, pos=(0, -0.72, 0.05)))

    # ==================== ASSEMBLE GLTF HIERARCHY ====================
    gb.add_node("KFUPM_Stadium_Bowl", mesh=gb.add_mesh("StadiumBowlMesh", bowl.parts))
    gb.add_node("Stadium_Grandstand_Chairs", mesh=gb.add_mesh("GrandstandChairsMesh", stad_chairs.parts))
    gb.add_node("Grandstands_North_VIP", mesh=gb.add_mesh("NorthVIPMesh", vip.parts))
    gb.add_node("Jabal_Stone_Buildings", mesh=gb.add_mesh("JabalBuildingsMesh", jabal.parts))
    gb.add_node("Running_Track_And_Pitch", mesh=gb.add_mesh("TrackPitchMesh", field.parts))
    gb.add_node("Women_Section_Pink_Floor", mesh=gb.add_mesh("WomenPinkFloorMesh", pink_floor_b.parts))
    gb.add_node("Ceremonial_Stage_And_LEDs", mesh=gb.add_mesh("StageLEDsMesh", stage.parts))
    gb.add_node("Procession_Arch", mesh=gb.add_mesh("ProcessionArchMesh", arch.parts))
    gb.add_node("Floodlight_Towers", mesh=gb.add_mesh("FloodlightTowersMesh", lights.parts))
    gb.add_node("Seats_VIP", mesh=gb.add_mesh("SeatsVIPMesh", vip_chairs.parts))

    for node_name, bucket in college_seat_nodes:
        gb.add_node(node_name, mesh=gb.add_mesh(node_name + "Mesh", bucket.parts))

    char_root = gb.add_node("Graduate_Character", translation=(32.0, 0.22, 22.0))
    torso_node = gb.add_node("Char_Torso", mesh=gb.add_mesh("CharTorsoMesh", char_torso.parts), translation=(0, 0.80, 0), parent=char_root)
    gb.add_node("Char_Head", mesh=gb.add_mesh("CharHeadMesh", char_head.parts), translation=(0, 0.90, 0), parent=torso_node)
    arm_mesh = gb.add_mesh("CharArmMesh", char_arm.parts)
    gb.add_node("Char_ArmL", mesh=arm_mesh, translation=(-0.32, 0.74, 0), parent=torso_node)
    gb.add_node("Char_ArmR", mesh=arm_mesh, translation=( 0.32, 0.74, 0), parent=torso_node)
    leg_mesh = gb.add_mesh("CharLegMesh", char_leg.parts)
    gb.add_node("Char_LegL", mesh=leg_mesh, translation=(-0.13, 0.80, 0), parent=char_root)
    gb.add_node("Char_LegR", mesh=leg_mesh, translation=( 0.13, 0.80, 0), parent=char_root)

    size_bytes = gb.export_glb(out_path)
    print(f"Exported {out_path}: {size_bytes:,} bytes ({size_bytes/1024:.1f} KB)")
    print(f"  Nodes: {len(gb.nodes)}, Meshes: {len(gb.meshes)}, Materials: {len(gb.materials)}")


if __name__ == "__main__":
    build_accurate_stadium_glb("assets/kfupm_stadium_accurate.glb")
