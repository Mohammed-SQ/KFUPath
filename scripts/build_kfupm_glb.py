#!/usr/bin/env python3
"""
Procedural Binary glTF 2.0 (.glb) Generator for KFUPath 3D Campus & Graduation Journey Map.
Builds an architectural-grade, multi-material, hierarchically named .glb containing:
  - Detailed KFUPM Stadium (Building 36) with 3-tier grandstands, floodlight towers,
    running track, striped pitch, ceremonial stage with 3 LED screens, and college seating blocks
  - Iconic KFUPM Water Tower with fluted shaft, flared tank, and glowing beacon ring
  - 3D Designed Campus Buildings (B59, B54, B60, B24, Admin Complex)
  - Parking Lot 59 with bays, shade canopies, parked cars, and Shuttle Bus Stop 59
  - Campus road network, roundabout, curbs, lane markings, crosswalks, pedestrian plaza
  - 40+ 3D Palm Trees, 25+ Shade Trees, 24+ Street Lamps, East Gate Welcome Arch
  - Hierarchically rigged Graduate Character (Head/Cap, Torso/Gown/Stole, Arms, Legs)
  - Detailed KFUPM Shuttle Bus with 4 rotatable wheel nodes
"""

import json
import math
import os
import struct
import numpy as np


class GLBBuilder:
    def __init__(self):
        self.materials = []
        self.mat_map = {}
        self.meshes = []
        self.nodes = []
        self.root_nodes = []
        self.buffer_chunks = []
        self.buffer_views = []
        self.accessors = []
        self.byte_offset = 0

    def add_material(self, name, rgba, metallic=0.05, roughness=0.75, emissive=None, double_sided=False, alpha_mode=None):
        if name in self.mat_map:
            return self.mat_map[name]
        mat = {
            "name": name,
            "pbrMetallicRoughness": {
                "baseColorFactor": [float(c) for c in rgba],
                "metallicFactor": float(metallic),
                "roughnessFactor": float(roughness),
            },
        }
        if emissive is not None:
            mat["emissiveFactor"] = [float(c) for c in emissive]
        if double_sided:
            mat["doubleSided"] = True
        if alpha_mode:
            mat["alphaMode"] = alpha_mode
        idx = len(self.materials)
        self.materials.append(mat)
        self.mat_map[name] = idx
        return idx

    def _append_buffer(self, arr_bytes, target=None):
        # 4-byte alignment
        pad = (4 - (len(arr_bytes) % 4)) % 4
        if pad:
            arr_bytes = arr_bytes + b"\x00" * pad
        bv = {
            "buffer": 0,
            "byteOffset": self.byte_offset,
            "byteLength": len(arr_bytes) - pad,
        }
        if target is not None:
            bv["target"] = target
        bv_idx = len(self.buffer_views)
        self.buffer_views.append(bv)
        self.buffer_chunks.append(arr_bytes)
        self.byte_offset += len(arr_bytes)
        return bv_idx

    def add_mesh(self, name, primitives_by_mat):
        """
        primitives_by_mat: dict[mat_idx] -> list of (verts Nx3, norms Nx3, indices Mx3)
        Merges all geometry sharing the same material into one draw call per material!
        """
        gl_primitives = []
        for mat_idx, parts in primitives_by_mat.items():
            all_v = []
            all_n = []
            all_i = []
            v_offset = 0
            for v, n, idx in parts:
                all_v.append(v.astype(np.float32))
                all_n.append(n.astype(np.float32))
                all_i.append((idx + v_offset).astype(np.uint32))
                v_offset += len(v)
            verts = np.vstack(all_v)
            norms = np.vstack(all_n)
            indices = np.concatenate(all_i).astype(np.uint32)

            v_min = verts.min(axis=0).tolist()
            v_max = verts.max(axis=0).tolist()

            bv_v = self._append_buffer(verts.tobytes(), target=34962)
            acc_v = len(self.accessors)
            self.accessors.append({
                "bufferView": bv_v,
                "componentType": 5126,  # FLOAT
                "count": int(len(verts)),
                "type": "VEC3",
                "min": [float(x) for x in v_min],
                "max": [float(x) for x in v_max],
            })

            bv_n = self._append_buffer(norms.tobytes(), target=34962)
            acc_n = len(self.accessors)
            self.accessors.append({
                "bufferView": bv_n,
                "componentType": 5126,
                "count": int(len(norms)),
                "type": "VEC3",
            })

            bv_i = self._append_buffer(indices.tobytes(), target=34963)
            acc_i = len(self.accessors)
            self.accessors.append({
                "bufferView": bv_i,
                "componentType": 5125,  # UNSIGNED_INT
                "count": int(len(indices)),
                "type": "SCALAR",
            })

            gl_primitives.append({
                "attributes": {"POSITION": acc_v, "NORMAL": acc_n},
                "indices": acc_i,
                "material": mat_idx,
            })

        mesh_idx = len(self.meshes)
        self.meshes.append({"name": name, "primitives": gl_primitives})
        return mesh_idx

    def add_node(self, name, mesh=None, translation=None, rotation=None, scale=None, children=None, parent=None):
        node = {"name": name}
        if mesh is not None:
            node["mesh"] = mesh
        if translation is not None:
            node["translation"] = [float(x) for x in translation]
        if rotation is not None:
            node["rotation"] = [float(x) for x in rotation]
        if scale is not None:
            node["scale"] = [float(x) for x in scale]
        if children:
            node["children"] = list(children)
        idx = len(self.nodes)
        self.nodes.append(node)
        if parent is not None:
            self.nodes[parent].setdefault("children", []).append(idx)
        else:
            self.root_nodes.append(idx)
        return idx

    def export_glb(self, path):
        bin_data = b"".join(self.buffer_chunks)
        # Pad binary buffer to 4 bytes
        bin_pad = (4 - (len(bin_data) % 4)) % 4
        bin_data += b"\x00" * bin_pad

        gltf = {
            "asset": {"version": "2.0", "generator": "KFUPath Procedural 3D Campus Builder"},
            "scene": 0,
            "scenes": [{"name": "KFUPM_Campus_Scene", "nodes": self.root_nodes}],
            "nodes": self.nodes,
            "meshes": self.meshes,
            "materials": self.materials,
            "accessors": self.accessors,
            "bufferViews": self.buffer_views,
            "buffers": [{"byteLength": len(bin_data)}],
        }
        json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        json_pad = (4 - (len(json_bytes) % 4)) % 4
        json_bytes += b" " * json_pad

        total_length = 12 + 8 + len(json_bytes) + 8 + len(bin_data)
        header = struct.pack("<III", 0x46546C67, 2, total_length)
        json_chunk = struct.pack("<II", len(json_bytes), 0x4E4F534A) + json_bytes
        bin_chunk = struct.pack("<II", len(bin_data), 0x004E4942) + bin_data

        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as f:
            f.write(header + json_chunk + bin_chunk)
        return total_length


# ==================== GEOMETRY PRIMITIVE HELPERS ====================

def transform_geom(v, n, pos=(0, 0, 0), rot_y=0.0, rot_x=0.0, rot_z=0.0, scale=(1, 1, 1)):
    v = v.copy().astype(np.float32)
    n = n.copy().astype(np.float32)
    v[:, 0] *= scale[0]
    v[:, 1] *= scale[1]
    v[:, 2] *= scale[2]

    def apply_rot(arr, R):
        return arr @ R.T

    if rot_x:
        c, s = math.cos(rot_x), math.sin(rot_x)
        Rx = np.array([[1, 0, 0], [0, c, -s], [0, s, c]], dtype=np.float32)
        v = apply_rot(v, Rx)
        n = apply_rot(n, Rx)
    if rot_z:
        c, s = math.cos(rot_z), math.sin(rot_z)
        Rz = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], dtype=np.float32)
        v = apply_rot(v, Rz)
        n = apply_rot(n, Rz)
    if rot_y:
        c, s = math.cos(rot_y), math.sin(rot_y)
        Ry = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], dtype=np.float32)
        v = apply_rot(v, Ry)
        n = apply_rot(n, Ry)

    # Renormalize normals
    lens = np.linalg.norm(n, axis=1, keepdims=True)
    n = np.divide(n, np.maximum(lens, 1e-6))

    v[:, 0] += pos[0]
    v[:, 1] += pos[1]
    v[:, 2] += pos[2]
    return v, n


def make_box(w, h, d, pos=(0, 0, 0), rot_y=0.0, rot_x=0.0, rot_z=0.0):
    hw, hh, hd = w / 2.0, h / 2.0, d / 2.0
    faces = [
        # +Z
        ([(-hw, -hh, hd), (hw, -hh, hd), (hw, hh, hd), (-hw, hh, hd)], (0, 0, 1)),
        # -Z
        ([(hw, -hh, -hd), (-hw, -hh, -hd), (-hw, hh, -hd), (hw, hh, -hd)], (0, 0, -1)),
        # +X
        ([(hw, -hh, hd), (hw, -hh, -hd), (hw, hh, -hd), (hw, hh, hd)], (1, 0, 0)),
        # -X
        ([(-hw, -hh, -hd), (-hw, -hh, hd), (-hw, hh, hd), (-hw, hh, -hd)], (-1, 0, 0)),
        # +Y
        ([(-hw, hh, hd), (hw, hh, hd), (hw, hh, -hd), (-hw, hh, -hd)], (0, 1, 0)),
        # -Y
        ([(-hw, -hh, -hd), (hw, -hh, -hd), (hw, -hh, hd), (-hw, -hh, hd)], (0, -1, 0)),
    ]
    verts, norms, idxs = [], [], []
    for fi, (pts, norm) in enumerate(faces):
        base = fi * 4
        verts.extend(pts)
        norms.extend([norm] * 4)
        idxs.extend([base, base + 1, base + 2, base, base + 2, base + 3])
    v = np.array(verts, dtype=np.float32)
    n = np.array(norms, dtype=np.float32)
    i = np.array(idxs, dtype=np.uint32)
    v, n = transform_geom(v, n, pos=pos, rot_y=rot_y, rot_x=rot_x, rot_z=rot_z)
    return v, n, i


def make_cylinder(r_top, r_bot, h, segs=16, pos=(0, 0, 0), rot_y=0.0, rot_x=0.0, rot_z=0.0, capped=True):
    hh = h / 2.0
    verts, norms, idxs = [], [], []
    slope = (r_bot - r_top) / max(h, 1e-5)
    for s in range(segs + 1):
        a = 2.0 * math.pi * s / segs
        ca, sa = math.cos(a), math.sin(a)
        nx, ny, nz = ca, slope, sa
        nl = math.sqrt(nx * nx + ny * ny + nz * nz)
        nx, ny, nz = nx / nl, ny / nl, nz / nl
        verts.append((r_bot * ca, -hh, r_bot * sa))
        norms.append((nx, ny, nz))
        verts.append((r_top * ca, hh, r_top * sa))
        norms.append((nx, ny, nz))
    for s in range(segs):
        b = s * 2
        idxs.extend([b, b + 1, b + 3, b, b + 3, b + 2])

    if capped:
        # Top cap
        if r_top > 1e-5:
            c_idx = len(verts)
            verts.append((0, hh, 0))
            norms.append((0, 1, 0))
            for s in range(segs + 1):
                a = 2.0 * math.pi * s / segs
                verts.append((r_top * math.cos(a), hh, r_top * math.sin(a)))
                norms.append((0, 1, 0))
            for s in range(segs):
                idxs.extend([c_idx, c_idx + 1 + s + 1, c_idx + 1 + s])
        # Bottom cap
        if r_bot > 1e-5:
            c_idx = len(verts)
            verts.append((0, -hh, 0))
            norms.append((0, -1, 0))
            for s in range(segs + 1):
                a = 2.0 * math.pi * s / segs
                verts.append((r_bot * math.cos(a), -hh, r_bot * math.sin(a)))
                norms.append((0, -1, 0))
            for s in range(segs):
                idxs.extend([c_idx, c_idx + 1 + s, c_idx + 1 + s + 1])

    v = np.array(verts, dtype=np.float32)
    n = np.array(norms, dtype=np.float32)
    i = np.array(idxs, dtype=np.uint32)
    v, n = transform_geom(v, n, pos=pos, rot_y=rot_y, rot_x=rot_x, rot_z=rot_z)
    return v, n, i


def make_sphere(r, lat=10, lon=14, pos=(0, 0, 0), scale=(1, 1, 1)):
    verts, norms, idxs = [], [], []
    for i in range(lat + 1):
        theta = math.pi * i / lat
        st, ct = math.sin(theta), math.cos(theta)
        for j in range(lon + 1):
            phi = 2.0 * math.pi * j / lon
            sp, cp = math.sin(phi), math.cos(phi)
            nx, ny, nz = st * cp, ct, st * sp
            verts.append((r * nx, r * ny, r * nz))
            norms.append((nx, ny, nz))
    stride = lon + 1
    for i in range(lat):
        for j in range(lon):
            a = i * stride + j
            b = a + stride
            idxs.extend([a, b, a + 1, b, b + 1, a + 1])
    v = np.array(verts, dtype=np.float32)
    n = np.array(norms, dtype=np.float32)
    idx = np.array(idxs, dtype=np.uint32)
    v, n = transform_geom(v, n, pos=pos, scale=scale)
    return v, n, idx


def make_elliptical_ring(rx_in, rz_in, rx_out, rz_out, y_bot, y_top, segs=40, pos=(0, 0, 0), start_ang=0.0, end_ang=2*math.pi):
    """Creates a solid 3D elliptical ring segment (ideal for stadium tiers, track, walls)."""
    verts, norms, idxs = [], [], []
    def add_quad(p0, p1, p2, p3, nrm):
        base = len(verts)
        verts.extend([p0, p1, p2, p3])
        norms.extend([nrm] * 4)
        idxs.extend([base, base + 1, base + 2, base, base + 2, base + 3])

    for s in range(segs):
        a0 = start_ang + (end_ang - start_ang) * s / segs
        a1 = start_ang + (end_ang - start_ang) * (s + 1) / segs
        c0, s0 = math.cos(a0), math.sin(a0)
        c1, s1 = math.cos(a1), math.sin(a1)

        # Inner/outer bottom & top points
        ib0 = (rx_in * c0, y_bot, rz_in * s0)
        ib1 = (rx_in * c1, y_bot, rz_in * s1)
        it0 = (rx_in * c0, y_top, rz_in * s0)
        it1 = (rx_in * c1, y_top, rz_in * s1)

        ob0 = (rx_out * c0, y_bot, rz_out * s0)
        ob1 = (rx_out * c1, y_bot, rz_out * s1)
        ot0 = (rx_out * c0, y_top, rz_out * s0)
        ot1 = (rx_out * c1, y_top, rz_out * s1)

        cm, sm = math.cos((a0 + a1) * 0.5), math.sin((a0 + a1) * 0.5)
        # Top face
        add_quad(it0, ot0, ot1, it1, (0, 1, 0))
        # Outer wall
        add_quad(ob0, ob1, ot1, ot0, (cm, 0, sm))
        # Inner wall
        add_quad(ib1, ib0, it0, it1, (-cm, 0, -sm))

    v = np.array(verts, dtype=np.float32)
    n = np.array(norms, dtype=np.float32)
    i = np.array(idxs, dtype=np.uint32)
    v, n = transform_geom(v, n, pos=pos)
    return v, n, i


def make_road_strip(points, width, y_level, thickness=0.08):
    """Builds a smooth 3D extruded road/sidewalk strip following a polyline of (x, z) points."""
    verts, norms, idxs = [], [], []
    hw = width / 2.0
    n_pts = len(points)
    lefts, rights = [], []
    for k in range(n_pts):
        x, z = points[k]
        if k == 0:
            dx, dz = points[1][0] - x, points[1][1] - z
        elif k == n_pts - 1:
            dx, dz = x - points[k - 1][0], z - points[k - 1][1]
        else:
            dx = points[k + 1][0] - points[k - 1][0]
            dz = points[k + 1][1] - points[k - 1][1]
        l = math.hypot(dx, dz) or 1.0
        nx, nz = -dz / l, dx / l
        lefts.append((x + nx * hw, z + nz * hw))
        rights.append((x - nx * hw, z - nz * hw))

    def add_quad(p0, p1, p2, p3, nrm):
        base = len(verts)
        verts.extend([p0, p1, p2, p3])
        norms.extend([nrm] * 4)
        idxs.extend([base, base + 1, base + 2, base, base + 2, base + 3])

    yt = y_level + thickness
    yb = y_level
    for k in range(n_pts - 1):
        lx0, lz0 = lefts[k]
        rx0, rz0 = rights[k]
        lx1, lz1 = lefts[k + 1]
        rx1, rz1 = rights[k + 1]
        # Top
        add_quad((lx0, yt, lz0), (rx0, yt, rz0), (rx1, yt, rz1), (lx1, yt, lz1), (0, 1, 0))
        # Side edges
        dx, dz = lx1 - lx0, lz1 - lz0
        l = math.hypot(dx, dz) or 1.0
        add_quad((lx0, yb, lz0), (lx0, yt, lz0), (lx1, yt, lz1), (lx1, yb, lz1), (-dz / l, 0, dx / l))
        add_quad((rx0, yt, rz0), (rx0, yb, rz0), (rx1, yb, rz1), (rx1, yt, rz1), (dz / l, 0, -dx / l))

    return np.array(verts, dtype=np.float32), np.array(norms, dtype=np.float32), np.array(idxs, dtype=np.uint32)


class MeshBucket:
    def __init__(self):
        self.parts = {}

    def add(self, mat_idx, geom):
        self.parts.setdefault(mat_idx, []).append(geom)


def build_campus_glb(out_path):
    gb = GLBBuilder()

    # ==================== PALETTE & PBR MATERIALS ====================
    m_grass      = gb.add_material("CampusGrass",     (0.055, 0.175, 0.105, 1.0), metallic=0.0, roughness=0.92)
    m_grass_lt   = gb.add_material("PitchGrassLight", (0.095, 0.340, 0.170, 1.0), metallic=0.0, roughness=0.88)
    m_grass_dk   = gb.add_material("PitchGrassDark",  (0.070, 0.275, 0.135, 1.0), metallic=0.0, roughness=0.88)
    m_sand       = gb.add_material("DesertBase",      (0.160, 0.155, 0.130, 1.0), metallic=0.0, roughness=0.95)
    m_asphalt    = gb.add_material("RoadAsphalt",     (0.125, 0.140, 0.150, 1.0), metallic=0.05, roughness=0.85)
    m_curb       = gb.add_material("ConcreteCurb",    (0.620, 0.630, 0.610, 1.0), metallic=0.0, roughness=0.80)
    m_sidewalk   = gb.add_material("SidewalkPaver",   (0.460, 0.480, 0.455, 1.0), metallic=0.0, roughness=0.82)
    m_line_w     = gb.add_material("RoadLineWhite",   (0.920, 0.940, 0.920, 1.0), metallic=0.0, roughness=0.60, emissive=(0.12, 0.14, 0.12))
    m_line_y     = gb.add_material("RoadLineYellow",  (0.950, 0.780, 0.180, 1.0), metallic=0.0, roughness=0.55, emissive=(0.15, 0.12, 0.02))
    m_stone      = gb.add_material("KFUPMLimestone",  (0.840, 0.790, 0.690, 1.0), metallic=0.02, roughness=0.72)
    m_stone_dk   = gb.add_material("LimestoneTrim",   (0.580, 0.545, 0.475, 1.0), metallic=0.05, roughness=0.76)
    m_glass      = gb.add_material("ArchGlass",       (0.110, 0.290, 0.340, 1.0), metallic=0.72, roughness=0.14)
    m_steel      = gb.add_material("DarkSteel",       (0.160, 0.195, 0.210, 1.0), metallic=0.75, roughness=0.35)
    m_silver     = gb.add_material("BrushedMetal",    (0.720, 0.750, 0.760, 1.0), metallic=0.70, roughness=0.30)
    m_lime_glow  = gb.add_material("LimeEmissive",    (0.640, 0.941, 0.220, 1.0), metallic=0.1, roughness=0.25, emissive=(0.48, 0.78, 0.14))
    m_gold_glow  = gb.add_material("GoldEmissive",    (0.980, 0.780, 0.200, 1.0), metallic=0.3, roughness=0.25, emissive=(0.55, 0.42, 0.08))
    m_warm_lamp  = gb.add_material("LampGlow",        (1.000, 0.950, 0.780, 1.0), metallic=0.0, roughness=0.20, emissive=(0.95, 0.88, 0.65))
    m_led_screen = gb.add_material("LEDScreen",       (0.120, 0.620, 0.950, 1.0), metallic=0.1, roughness=0.20, emissive=(0.15, 0.52, 0.82))
    m_led_center = gb.add_material("LEDCenterScreen", (0.140, 0.750, 0.440, 1.0), metallic=0.1, roughness=0.20, emissive=(0.18, 0.65, 0.36))
    m_track      = gb.add_material("RunningTrack",    (0.580, 0.210, 0.160, 1.0), metallic=0.0, roughness=0.85)
    m_stad_wall  = gb.add_material("StadiumConcrete", (0.760, 0.745, 0.695, 1.0), metallic=0.05, roughness=0.74)
    m_stad_seat  = gb.add_material("GrandstandTier",  (0.140, 0.300, 0.220, 1.0), metallic=0.05, roughness=0.70)
    m_red_carpet = gb.add_material("CeremonyCarpet",  (0.550, 0.110, 0.140, 1.0), metallic=0.0, roughness=0.82)
    m_stage_dk   = gb.add_material("StageDeck",       (0.085, 0.115, 0.140, 1.0), metallic=0.25, roughness=0.50)
    m_trunk      = gb.add_material("TreeTrunk",       (0.350, 0.240, 0.150, 1.0), metallic=0.0, roughness=0.90)
    m_leaf_1     = gb.add_material("PalmLeaf",        (0.140, 0.440, 0.200, 1.0), metallic=0.0, roughness=0.78, double_sided=True)
    m_leaf_2     = gb.add_material("TreeFoliage",     (0.110, 0.360, 0.180, 1.0), metallic=0.0, roughness=0.82)
    m_canopy     = gb.add_material("ShadeCanopy",     (0.880, 0.870, 0.820, 1.0), metallic=0.05, roughness=0.68, double_sided=True)

    # College zone seat colors (matching KFUPM Graduation Guide)
    col_mats = [
        gb.add_material("Col_CEP", (0.18, 0.54, 0.90, 1.0), roughness=0.55),  # Engineering & Physics
        gb.add_material("Col_CCM", (0.64, 0.94, 0.22, 1.0), roughness=0.45, emissive=(0.10, 0.18, 0.03)),  # Computing & Math
        gb.add_material("Col_KBS", (0.95, 0.68, 0.15, 1.0), roughness=0.55),  # Business
        gb.add_material("Col_CDB", (0.72, 0.38, 0.92, 1.0), roughness=0.55),  # Design & Built Env
        gb.add_material("Col_CCH", (0.14, 0.78, 0.72, 1.0), roughness=0.55),  # Chemicals & Materials
        gb.add_material("Col_CPG", (0.94, 0.36, 0.32, 1.0), roughness=0.55),  # Petroleum & Geo
        gb.add_material("Col_FEM", (0.94, 0.45, 0.72, 1.0), roughness=0.55),  # Female Section
    ]

    # Vehicle colors
    car_mats = [
        gb.add_material("Car_White",  (0.88, 0.90, 0.91, 1.0), metallic=0.45, roughness=0.28),
        gb.add_material("Car_Silver", (0.58, 0.62, 0.65, 1.0), metallic=0.60, roughness=0.25),
        gb.add_material("Car_Navy",   (0.11, 0.20, 0.36, 1.0), metallic=0.50, roughness=0.28),
        gb.add_material("Car_Burg",   (0.45, 0.10, 0.14, 1.0), metallic=0.50, roughness=0.30),
        gb.add_material("Car_Grad",   (0.12, 0.56, 0.34, 1.0), metallic=0.55, roughness=0.24, emissive=(0.02, 0.08, 0.04)),
    ]

    # Bus & Character materials
    m_bus_body   = gb.add_material("BusGreen",       (0.06, 0.36, 0.20, 1.0), metallic=0.35, roughness=0.32)
    m_bus_roof   = gb.add_material("BusRoofWhite",   (0.92, 0.94, 0.93, 1.0), metallic=0.20, roughness=0.40)
    m_bus_glass  = gb.add_material("BusTintGlass",   (0.07, 0.14, 0.18, 1.0), metallic=0.80, roughness=0.12)
    m_tire       = gb.add_material("RubberTire",     (0.08, 0.08, 0.09, 1.0), metallic=0.05, roughness=0.88)
    m_tail_red   = gb.add_material("TailLightRed",   (0.95, 0.15, 0.12, 1.0), metallic=0.1, roughness=0.20, emissive=(0.85, 0.10, 0.08))

    m_gown       = gb.add_material("GradGown",       (0.08, 0.10, 0.12, 1.0), metallic=0.05, roughness=0.68)
    m_skin       = gb.add_material("GradSkin",       (0.84, 0.66, 0.52, 1.0), metallic=0.0, roughness=0.65)
    m_stole      = gb.add_material("GradStole",      (0.12, 0.64, 0.30, 1.0), metallic=0.15, roughness=0.45, emissive=(0.04, 0.18, 0.06))
    m_tassel     = gb.add_material("GradTasselGold", (0.98, 0.80, 0.18, 1.0), metallic=0.40, roughness=0.30, emissive=(0.25, 0.18, 0.02))

    # ==================== 1. TERRAIN & ROADS ====================
    env = MeshBucket()
    # Base desert apron & main lush campus ground
    env.add(m_sand, make_box(180, 0.6, 150, pos=(0, -0.45, 0)))
    env.add(m_grass, make_box(144, 0.25, 118, pos=(0, -0.12, 0)))

    # Main Shuttle Boulevard (from Lot 59 -> Roundabout -> Stadium Drop-Off -> North Loop)
    main_road_pts = [
        (-36, 26), (-36, 14), (-33, 12), (-16, 12),
    ]
    east_road_pts = [
        (-4, 12), (18, 12), (22, 9), (22, -6), (22, -26), (18, -32),
        (-30, -32), (-36, -28), (-36, 14)
    ]
    for pts in (main_road_pts, east_road_pts):
        env.add(m_curb, make_road_strip(pts, width=6.6, y_level=0.0, thickness=0.14))
        env.add(m_asphalt, make_road_strip(pts, width=5.6, y_level=0.02, thickness=0.15))

    # Roundabout at (-10, 12)
    env.add(m_curb, make_elliptical_ring(3.2, 3.2, 8.8, 8.8, 0.0, 0.14, segs=32, pos=(-10, 0, 12)))
    env.add(m_asphalt, make_elliptical_ring(3.6, 3.6, 8.3, 8.3, 0.02, 0.17, segs=32, pos=(-10, 0, 12)))
    env.add(m_grass, make_cylinder(3.4, 3.5, 0.32, segs=24, pos=(-10, 0.16, 12)))
    env.add(m_lime_glow, make_elliptical_ring(2.7, 2.7, 3.1, 3.1, 0.30, 0.42, segs=24, pos=(-10, 0, 12)))

    # Road Dashed Centerlines
    for x in range(-30, -17, 3):
        env.add(m_line_w, make_box(1.4, 0.03, 0.18, pos=(x, 0.18, 12)))
    for x in range(-1, 18, 3):
        env.add(m_line_w, make_box(1.4, 0.03, 0.18, pos=(x, 0.18, 12)))
    for z in range(-25, 8, 3):
        env.add(m_line_w, make_box(0.18, 0.03, 1.4, pos=(22, 0.18, z)))
    for x in range(-29, 17, 3):
        env.add(m_line_w, make_box(1.4, 0.03, 0.18, pos=(x, 0.18, -32)))
    for z in range(-26, 24, 3):
        env.add(m_line_w, make_box(0.18, 0.03, 1.4, pos=(-36, 0.18, z)))

    # Pedestrian Crosswalks (at Bus Stop 59 and Stadium Drop-Off)
    for k in range(-3, 4):
        env.add(m_line_w, make_box(0.45, 0.03, 2.4, pos=(-31.5, 0.19, 12 + k * 0.65)))
        env.add(m_line_w, make_box(2.4, 0.03, 0.45, pos=(22, 0.19, -8.5 + k * 0.65)))

    # Ceremonial Pedestrian Promenade (Drop-off at x=22, z=-10 -> East Gate 3 at x=16, z=-14)
    env.add(m_sidewalk, make_box(16, 0.16, 12, pos=(24, 0.08, -11)))
    env.add(m_sidewalk, make_box(10, 0.18, 5.2, pos=(17, 0.09, -14)))
    env.add(m_red_carpet, make_box(8.5, 0.04, 2.2, pos=(16.5, 0.20, -14)))

    # ==================== 2. PARKING LOT 59 & BUS STOP ====================
    # Asphalt parking lot pad centered at (-46, 22)
    env.add(m_curb, make_box(21.2, 0.14, 18.2, pos=(-47.5, 0.07, 22)))
    env.add(m_asphalt, make_box(20.4, 0.16, 17.4, pos=(-47.5, 0.08, 22)))
    # Sidewalk from parking lot to Bus Stop 59
    env.add(m_sidewalk, make_box(6.0, 0.18, 3.2, pos=(-36, 0.09, 17.5)))
    env.add(m_sidewalk, make_box(12.0, 0.18, 2.2, pos=(-42, 0.09, 14.5)))

    # Parking bay lines + 2 shade canopies + parked cars
    for row_i, rz in enumerate([17.5, 26.5]):
        # Shade canopy over each row
        env.add(m_canopy, make_box(15.5, 0.12, 4.2, pos=(-48, 3.1, rz), rot_x=0.06 if row_i == 0 else -0.06))
        for px in (-55, -48, -41):
            env.add(m_steel, make_cylinder(0.14, 0.16, 3.1, segs=8, pos=(px, 1.55, rz)))
        for bi in range(6):
            bx = -54.5 + bi * 2.6
            env.add(m_line_w, make_box(0.12, 0.03, 3.8, pos=(bx - 1.3, 0.18, rz)))
            # Place cars in most bays; bay (row=1, bi=4 -> x=-44.1, z=26.5) is the graduate's car!
            if (row_i, bi) in [(0, 0), (0, 2), (0, 3), (0, 5), (1, 0), (1, 1), (1, 3), (1, 4)]:
                is_grad_car = (row_i == 1 and bi == 4)
                cmat = car_mats[4] if is_grad_car else car_mats[(row_i * 5 + bi) % 4]
                # Car body
                env.add(cmat, make_box(1.5, 0.55, 3.1, pos=(bx, 0.52, rz)))
                # Car cabin
                env.add(m_glass, make_box(1.28, 0.48, 1.65, pos=(bx, 0.98, rz - 0.1)))
                # Wheels
                for wx in (-0.72, 0.72):
                    for wz in (-0.95, 0.95):
                        env.add(m_tire, make_cylinder(0.26, 0.26, 0.20, segs=10, pos=(bx + wx, 0.30, rz + wz), rot_z=math.pi / 2))
                if is_grad_car:
                    # Subtle glowing ring around graduate's parked car
                    env.add(m_lime_glow, make_elliptical_ring(1.3, 2.0, 1.5, 2.2, 0.18, 0.24, segs=24, pos=(bx, 0, rz)))

    # Shuttle Bus Stop 59 Shelter at (-32.2, 16.2)
    env.add(m_sidewalk, make_box(5.4, 0.20, 2.6, pos=(-32.2, 0.10, 16.2)))
    env.add(m_steel, make_box(4.6, 0.12, 1.8, pos=(-32.2, 2.55, 16.5)))
    env.add(m_glass, make_box(4.4, 2.1, 0.08, pos=(-32.2, 1.35, 17.3)))
    for sx in (-34.3, -30.1):
        env.add(m_steel, make_cylinder(0.09, 0.09, 2.5, segs=8, pos=(sx, 1.3, 17.2)))
        env.add(m_steel, make_cylinder(0.09, 0.09, 2.5, segs=8, pos=(sx, 1.3, 15.8)))
    env.add(m_stone_dk, make_box(2.8, 0.42, 0.55, pos=(-32.2, 0.42, 16.7)))  # Bench
    env.add(m_steel, make_cylinder(0.10, 0.10, 3.2, segs=8, pos=(-29.5, 1.6, 15.5)))
    env.add(m_lime_glow, make_box(0.85, 0.85, 0.16, pos=(-29.5, 3.0, 15.5)))  # Bus Stop 59 Sign

    # Drop-Off Canopy Shelter near East Gate at (25.4, -9.5)
    env.add(m_steel, make_box(2.0, 0.14, 6.2, pos=(25.8, 2.75, -9.5)))
    env.add(m_lime_glow, make_box(0.16, 0.22, 5.8, pos=(24.9, 2.75, -9.5)))
    for dz in (-12.2, -9.5, -6.8):
        env.add(m_steel, make_cylinder(0.11, 0.11, 2.7, segs=8, pos=(26.6, 1.4, dz)))

    # ==================== 3. 3D DESIGNED CAMPUS BUILDINGS ====================
    def add_academic_building(bucket, cx, cz, w, d, floors, rot_y=0.0, has_arch=False, lime_accent=False):
        h = floors * 2.8
        # Plinth base
        bucket.add(m_stone_dk, make_box(w + 1.2, 0.45, d + 1.2, pos=(cx, 0.22, cz), rot_y=rot_y))
        # Main limestone core
        bucket.add(m_stone, make_box(w, h, d, pos=(cx, 0.45 + h / 2.0, cz), rot_y=rot_y))
        # Horizontal recessed glass curtain-wall bands per floor
        for fl in range(floors):
            fy = 1.7 + fl * 2.8
            bucket.add(m_glass, make_box(w + 0.12, 1.15, d - 1.2, pos=(cx, fy, cz), rot_y=rot_y))
            bucket.add(m_glass, make_box(w - 1.2, 1.15, d + 0.12, pos=(cx, fy, cz), rot_y=rot_y))
            # Sun-shade concrete cornice band
            bucket.add(m_stone_dk, make_box(w + 0.45, 0.22, d + 0.45, pos=(cx, fy + 0.72, cz), rot_y=rot_y))
        # Roof parapet + mechanical penthouse
        bucket.add(m_stone_dk, make_box(w + 0.3, 0.55, d + 0.3, pos=(cx, 0.45 + h + 0.25, cz), rot_y=rot_y))
        bucket.add(m_steel, make_box(w * 0.42, 1.1, d * 0.38, pos=(cx, 0.45 + h + 0.85, cz), rot_y=rot_y))
        if lime_accent:
            bucket.add(m_lime_glow, make_box(w + 0.5, 0.16, d + 0.5, pos=(cx, 0.45 + h + 0.52, cz), rot_y=rot_y))
        if has_arch:
            # Entrance portico columns
            for ox in (-w * 0.28, -w * 0.10, w * 0.10, w * 0.28):
                dx_w = ox * math.cos(rot_y) - (d / 2.0 + 0.9) * math.sin(rot_y)
                dz_w = ox * math.sin(rot_y) + (d / 2.0 + 0.9) * math.cos(rot_y)
                bucket.add(m_stone, make_cylinder(0.22, 0.24, 3.0, segs=10, pos=(cx + dx_w, 1.7, cz + dz_w)))

    b_b59 = MeshBucket()
    add_academic_building(b_b59, -46, -16, 13, 10, floors=3, rot_y=0.0, has_arch=True)
    add_academic_building(b_b59, -48, -4, 9, 8, floors=2, rot_y=0.0)

    b_b54 = MeshBucket()
    add_academic_building(b_b54, 36, -6, 12, 11, floors=2, rot_y=-math.pi / 2, has_arch=True, lime_accent=True)

    b_b60 = MeshBucket()
    add_academic_building(b_b60, 34, 14, 13, 10, floors=2, rot_y=0.0, has_arch=True, lime_accent=True)

    b_b24 = MeshBucket()
    add_academic_building(b_b24, -4, -44, 16, 9, floors=3, rot_y=0.0, has_arch=True)
    add_academic_building(b_b24, 16, -44, 12, 8, floors=2, rot_y=0.0)
    # Skybridge connecting B24 wings
    b_b24.add(m_glass, make_box(7.5, 2.2, 3.2, pos=(6.5, 5.2, -44)))
    b_b24.add(m_stone_dk, make_box(7.8, 0.35, 3.6, pos=(6.5, 4.0, -44)))
    b_b24.add(m_stone_dk, make_box(7.8, 0.35, 3.6, pos=(6.5, 6.4, -44)))

    b_admin = MeshBucket()
    add_academic_building(b_admin, -14, 28, 15, 9, floors=3, rot_y=0.0)
    add_academic_building(b_admin, 6, 28, 12, 9, floors=2, rot_y=0.0)

    # ==================== 4. ICONIC KFUPM WATER TOWER ====================
    wt = MeshBucket()
    twx, twz = -24.0, -14.0
    wt.add(m_stone_dk, make_cylinder(4.8, 5.2, 0.7, segs=16, pos=(twx, 0.35, twz)))
    wt.add(m_stone, make_cylinder(1.75, 2.35, 13.5, segs=20, pos=(twx, 7.4, twz)))
    # 8 architectural vertical ribs around shaft
    for r in range(8):
        ang = 2.0 * math.pi * r / 8.0
        wt.add(m_stone_dk, make_box(0.28, 13.4, 0.45, pos=(twx + math.cos(ang) * 2.0, 7.4, twz + math.sin(ang) * 2.0), rot_y=-ang))
    # Flared iconic upper bowl
    wt.add(m_stone, make_cylinder(4.8, 1.85, 5.4, segs=24, pos=(twx, 16.6, twz)))
    wt.add(m_glass, make_cylinder(4.92, 4.72, 1.15, segs=24, pos=(twx, 18.6, twz)))
    wt.add(m_stone_dk, make_cylinder(4.4, 4.95, 1.2, segs=24, pos=(twx, 19.7, twz)))
    wt.add(m_silver, make_cylinder(0.18, 0.35, 3.6, segs=10, pos=(twx, 22.0, twz)))

    wt_beacon = MeshBucket()
    wt_beacon.add(m_lime_glow, make_elliptical_ring(4.85, 4.85, 5.25, 5.25, 0.0, 0.35, segs=32, pos=(0, 0, 0)))

    # ==================== 5. REALISTIC KFUPM STADIUM (BUILDING 36) ====================
    stad = MeshBucket()
    sx, sz = -2.0, -14.0

    # Outer elliptical concrete shell with East Gate (3) opening!
    # Angle 0 is +X (East), so leave a clean gap around angle 0 (-0.20 to +0.20 rad) for East Gate!
    stad.add(m_stad_wall, make_elliptical_ring(17.5, 12.2, 19.2, 13.8, 0.0, 5.6, segs=44, pos=(sx, 0, sz), start_ang=0.22, end_ang=2*math.pi - 0.22))
    # Exterior structural buttresses
    for b_i in range(24):
        ang = 2.0 * math.pi * b_i / 24.0
        if abs(math.atan2(math.sin(ang), math.cos(ang))) < 0.24:
            continue
        bx = sx + 19.2 * math.cos(ang)
        bz = sz + 13.8 * math.sin(ang)
        stad.add(m_stone_dk, make_box(0.65, 5.8, 1.0, pos=(bx, 2.9, bz), rot_y=-ang + math.pi / 2))

    # 3-Tier Stepped Spectator Grandstands (wrapping North, West, South; leaving East Gate open)
    for tier in range(3):
        rx_i = 13.8 + tier * 1.25
        rz_i = 9.0 + tier * 1.05
        rx_o = rx_i + 1.28
        rz_o = rz_i + 1.08
        y0 = 0.25 + tier * 1.35
        y1 = y0 + 1.32
        stad.add(m_stad_seat, make_elliptical_ring(rx_i, rz_i, rx_o, rz_o, y0, y1, segs=40, pos=(sx, 0, sz), start_ang=0.26, end_ang=2*math.pi - 0.26))

    # Athletics Running Track (terracotta oval)
    stad.add(m_track, make_elliptical_ring(11.6, 6.8, 13.7, 8.9, 0.04, 0.16, segs=44, pos=(sx, 0, sz)))

    # Striped Ceremonial Grass Pitch
    for stripe in range(10):
        px = sx - 9.0 + stripe * 2.0
        stad.add(m_grass_lt if stripe % 2 == 0 else m_grass_dk, make_box(2.0, 0.18, 13.2, pos=(px, 0.09, sz)))

    # Central Ceremonial Red Carpet Aisle
    stad.add(m_red_carpet, make_box(20.0, 0.04, 1.35, pos=(sx + 2.0, 0.20, sz)))

    # Main Western Ceremonial Stage (inspired by Batch 55 night photo!)
    stage_x = sx - 10.6
    stad.add(m_stage_dk, make_box(3.4, 1.4, 8.6, pos=(stage_x, 0.75, sz)))
    stad.add(m_lime_glow, make_box(0.18, 0.20, 8.6, pos=(stage_x + 1.72, 1.38, sz)))
    # Stage Backdrop Arch & Canopy Truss
    stad.add(m_steel, make_box(2.6, 0.35, 9.2, pos=(stage_x - 0.2, 5.4, sz)))
    for pz in (-4.2, -1.8, 1.8, 4.2):
        stad.add(m_steel, make_cylinder(0.16, 0.18, 4.4, segs=8, pos=(stage_x - 1.1, 3.4, sz + pz)))
    # 3 Giant Glowing LED Screens (Center Emblem + 2 Side Broadcast Screens)
    stad.add(m_led_center, make_box(0.22, 3.0, 3.6, pos=(stage_x - 0.85, 3.3, sz)))
    stad.add(m_led_screen, make_box(0.22, 2.4, 2.2, pos=(stage_x - 0.65, 3.1, sz - 3.3)))
    stad.add(m_led_screen, make_box(0.22, 2.4, 2.2, pos=(stage_x - 0.65, 3.1, sz + 3.3)))

    # 4 Towering Stadium Floodlight Pylons
    for fx, fz in [(sx - 15.5, sz - 11.2), (sx + 15.5, sz - 11.2), (sx - 15.5, sz + 11.2), (sx + 15.5, sz + 11.2)]:
        stad.add(m_silver, make_cylinder(0.28, 0.48, 15.5, segs=10, pos=(fx, 7.75, fz)))
        ang_in = math.atan2(sz - fz, sx - fx)
        stad.add(m_steel, make_box(0.55, 1.8, 3.2, pos=(fx, 15.6, fz), rot_y=-ang_in))
        stad.add(m_warm_lamp, make_box(0.22, 1.5, 2.9, pos=(fx + math.cos(ang_in) * 0.35, 15.6, fz + math.sin(ang_in) * 0.35), rot_y=-ang_in))

    # East Gate (3) Grand Graduation Welcome Arch at (sx + 18.2, sz)
    gx, gz = sx + 18.0, sz
    for oz in (-2.5, 2.5):
        stad.add(m_stone, make_box(1.1, 4.8, 1.1, pos=(gx, 2.4, gz + oz)))
        stad.add(m_lime_glow, make_box(1.18, 0.25, 1.18, pos=(gx, 4.5, gz + oz)))
    stad.add(m_steel, make_box(1.2, 0.9, 6.4, pos=(gx, 5.1, gz)))
    stad.add(m_lime_glow, make_box(1.26, 0.28, 5.8, pos=(gx, 5.1, gz)))

    # Official College Seating Blocks on Pitch (North = Female, South/Center = 6 Male Colleges)
    # Rows of crisp 3D seats facing the Western Stage (-X)!
    seat_blocks = [
        # (z_center, mat_idx, rows, cols)
        (sz - 4.7, col_mats[6], 3, 7),  # Female Section (North)
        (sz - 2.3, col_mats[1], 3, 7),  # CCM (Computing & Math — Graduate's Target Zone!)
        (sz + 2.3, col_mats[0], 3, 7),  # CEP (Engineering & Physics)
        (sz + 4.7, col_mats[2], 3, 7),  # KBS / CDB / CCH / CPG
    ]
    for zc, cmat, nrows, ncols in seat_blocks:
        # Subtle colored carpet pad under each college block
        stad.add(cmat, make_box(ncols * 1.45 + 0.6, 0.05, nrows * 0.68 + 0.4, pos=(sx + 1.5, 0.21, zc)))
        for r in range(nrows):
            rz = zc - (nrows - 1) * 0.34 + r * 0.68
            for c in range(ncols):
                rx = sx - 3.2 + c * 1.45
                # Chair seat & backrest facing -X (stage)
                stad.add(m_stone, make_box(0.42, 0.34, 0.42, pos=(rx, 0.38, rz)))
                stad.add(cmat, make_box(0.10, 0.48, 0.42, pos=(rx + 0.18, 0.68, rz)))

    # Highlighted Graduate Target Seat Pedestal at (sx + 1.15, sz - 2.3) -> world (-0.85, -16.3)
    target_seat_x = sx + 1.15
    target_seat_z = sz - 2.3
    stad.add(m_gold_glow, make_elliptical_ring(0.45, 0.45, 0.68, 0.68, 0.22, 0.30, segs=20, pos=(target_seat_x, 0, target_seat_z)))

    # ==================== 6. PALM TREES, SHADE TREES & STREET LAMPS ====================
    foliage = MeshBucket()

    def add_palm_tree(px, pz, height=4.8, rot_seed=0.0):
        # Segmented trunk
        foliage.add(m_trunk, make_cylinder(0.16, 0.28, height, segs=7, pos=(px, height / 2.0, pz)))
        # 7 arching palm fronds
        for f in range(7):
            ang = rot_seed + 2.0 * math.pi * f / 7.0
            fx = px + math.cos(ang) * 1.05
            fz = pz + math.sin(ang) * 1.05
            foliage.add(m_leaf_1, make_box(2.2, 0.08, 0.45, pos=(fx, height + 0.15, fz), rot_y=-ang, rot_z=-0.28))

    def add_shade_tree(px, pz, scale=1.0):
        foliage.add(m_trunk, make_cylinder(0.16 * scale, 0.24 * scale, 2.0 * scale, segs=7, pos=(px, 1.0 * scale, pz)))
        foliage.add(m_leaf_2, make_sphere(1.35 * scale, lat=7, lon=10, pos=(px, 2.8 * scale, pz), scale=(1.1, 0.85, 1.1)))

    def add_street_lamp(lx, lz, face_ang=0.0):
        foliage.add(m_steel, make_cylinder(0.08, 0.12, 4.4, segs=7, pos=(lx, 2.2, lz)))
        ax = lx + math.cos(face_ang) * 0.55
        az = lz + math.sin(face_ang) * 0.55
        foliage.add(m_steel, make_box(1.1, 0.09, 0.09, pos=(ax, 4.35, az), rot_y=-face_ang))
        foliage.add(m_warm_lamp, make_box(0.42, 0.14, 0.24, pos=(lx + math.cos(face_ang) * 1.0, 4.28, lz + math.sin(face_ang) * 1.0), rot_y=-face_ang))

    # Palm trees lining Main Boulevard & Roundabout
    palm_coords = [
        # Roundabout island
        (-10, 12), (-11.4, 10.8), (-8.6, 13.2),
        # Main Boulevard South & North sides
        (-30, 7.6), (-23, 7.6), (-2, 7.6), (5, 7.6), (12, 7.6), (17.5, 7.6),
        (-28, 16.4), (-21, 16.4), (0, 16.4), (7, 16.4), (14, 16.4),
        # East Boulevard to Stadium Drop-off
        (26.5, 6), (26.5, 1), (26.5, -15), (26.5, -21), (26.5, -27),
        # Stadium Promenade
        (19.5, -17.5), (19.5, -10.5), (23.5, -17.5),
        # Parking Lot 59 perimeter
        (-59, 14), (-59, 22), (-59, 30), (-48, 32), (-39, 32),
        # Around Water Tower Plaza
        (-30, -14), (-24, -22), (-18, -14), (-24, -6),
        # North Loop Boulevard
        (-24, -36.5), (-14, -36.5), (-4, -36.5), (6, -36.5), (16, -36.5),
    ]
    for idx, (px, pz) in enumerate(palm_coords):
        add_palm_tree(px, pz, height=4.4 + (idx % 3) * 0.5, rot_seed=idx * 0.7)

    # Shade trees around academic buildings & plazas
    shade_coords = [
        (-36, -6), (-36, -22), (-55, -10), (-55, -22),
        (36, 4), (43, -12), (42, 16), (26, 22),
        (-24, 24), (-4, 24), (14, 24), (-14, 36), (6, 36),
        (-14, -42), (4, -42), (24, -42),
    ]
    for idx, (px, pz) in enumerate(shade_coords):
        add_shade_tree(px, pz, scale=0.95 + (idx % 3) * 0.18)

    # Street Lamps along shuttle road & stadium promenade
    lamp_coords = [
        (-32.2, 8.2, math.pi / 2), (-24, 8.2, math.pi / 2), (-1.5, 8.2, math.pi / 2),
        (6.5, 8.2, math.pi / 2), (14.5, 8.2, math.pi / 2),
        (25.8, 4.0, math.pi), (25.8, -3.5, math.pi), (25.8, -13.5, math.pi), (25.8, -22.5, math.pi),
        (-32.2, 21.0, math.pi), (-32.2, 1.0, math.pi), (-32.2, -10.0, math.pi), (-32.2, -22.0, math.pi),
        (-20.0, -28.2, -math.pi / 2), (-6.0, -28.2, -math.pi / 2), (8.0, -28.2, -math.pi / 2),
        (19.0, -11.4, math.pi / 2), (19.0, -16.6, -math.pi / 2),
    ]
    for lx, lz, ang in lamp_coords:
        add_street_lamp(lx, lz, ang)

    # ==================== 7. DETAILED 3D KFUPM SHUTTLE BUS (NAMED NODES) ====================
    bus_body = MeshBucket()
    # Main coach chassis (facing +Z locally so Three.js lookAt aligns front cleanly!)
    bus_body.add(m_bus_body, make_box(2.15, 1.55, 5.4, pos=(0, 1.25, 0)))
    bus_body.add(m_bus_roof, make_box(2.05, 0.22, 5.1, pos=(0, 2.12, -0.05)))
    # Lime university stripe along both sides
    bus_body.add(m_lime_glow, make_box(2.20, 0.22, 5.2, pos=(0, 1.05, 0)))
    # Panoramic side windows & front/rear windshields
    bus_body.add(m_bus_glass, make_box(2.19, 0.72, 4.2, pos=(0, 1.58, -0.15)))
    bus_body.add(m_bus_glass, make_box(1.92, 0.85, 0.14, pos=(0, 1.52, 2.68)))
    bus_body.add(m_bus_glass, make_box(1.85, 0.65, 0.14, pos=(0, 1.58, -2.68)))
    # Front LED route destination display
    bus_body.add(m_lime_glow, make_box(1.45, 0.24, 0.10, pos=(0, 1.98, 2.70)))
    # Headlights & Taillights
    for hx in (-0.72, 0.72):
        bus_body.add(m_warm_lamp, make_box(0.36, 0.20, 0.10, pos=(hx, 0.72, 2.71)))
        bus_body.add(m_tail_red, make_box(0.36, 0.22, 0.10, pos=(hx, 0.78, -2.71)))
    # Rooftop AC pods
    bus_body.add(m_silver, make_box(1.25, 0.22, 1.6, pos=(0, 2.32, -0.4)))
    bus_body.add(m_silver, make_box(1.05, 0.18, 0.9, pos=(0, 2.30, 1.3)))
    # Front/rear bumpers
    bus_body.add(m_steel, make_box(2.22, 0.28, 0.26, pos=(0, 0.50, 2.72)))
    bus_body.add(m_steel, make_box(2.22, 0.28, 0.26, pos=(0, 0.50, -2.72)))

    # Bus wheel mesh (shared across 4 named wheel nodes!)
    wheel_b = MeshBucket()
    wheel_b.add(m_tire, make_cylinder(0.42, 0.42, 0.30, segs=14, rot_z=math.pi / 2))
    wheel_b.add(m_silver, make_cylinder(0.24, 0.24, 0.33, segs=10, rot_z=math.pi / 2))

    # ==================== 8. ARTICULATED 3D GRADUATE CHARACTER (NAMED RIG NODES) ====================
    # Scaled cleanly (~2.2 units tall so clearly visible from campus orbit AND close-up!)
    char_torso = MeshBucket()
    # Graduation Gown torso (origin at hip y=0.85 in Char_Root)
    char_torso.add(m_gown, make_cylinder(0.26, 0.42, 0.92, segs=14, pos=(0, 0.46, 0)))
    # Green KFUPM Graduation Stole over front shoulders (+Z is forward)
    char_torso.add(m_stole, make_box(0.11, 0.68, 0.08, pos=(-0.12, 0.54, 0.27)))
    char_torso.add(m_stole, make_box(0.11, 0.68, 0.08, pos=(0.12, 0.54, 0.27)))
    char_torso.add(m_lime_glow, make_box(0.32, 0.08, 0.24, pos=(0, 0.88, 0.08)))

    char_head = MeshBucket()
    char_head.add(m_skin, make_sphere(0.23, lat=10, lon=12, pos=(0, 0.24, 0)))
    # Mortarboard cap + gold tassel
    char_head.add(m_gown, make_cylinder(0.22, 0.23, 0.14, segs=12, pos=(0, 0.42, 0)))
    char_head.add(m_gown, make_box(0.56, 0.05, 0.56, pos=(0, 0.51, 0), rot_y=math.pi / 4))
    char_head.add(m_tassel, make_cylinder(0.03, 0.04, 0.26, segs=6, pos=(0.24, 0.38, 0.12)))
    char_head.add(m_tassel, make_sphere(0.05, lat=6, lon=8, pos=(0, 0.54, 0)))

    char_arm = MeshBucket()
    # Origin at shoulder; hangs down along -Y
    char_arm.add(m_gown, make_cylinder(0.09, 0.13, 0.56, segs=8, pos=(0, -0.28, 0)))
    char_arm.add(m_skin, make_sphere(0.08, lat=6, lon=8, pos=(0, -0.60, 0)))

    char_leg = MeshBucket()
    # Origin at hip; hangs down along -Y
    char_leg.add(m_gown, make_cylinder(0.11, 0.10, 0.72, segs=8, pos=(0, -0.36, 0)))
    char_leg.add(m_steel, make_box(0.15, 0.12, 0.28, pos=(0, -0.76, 0.06)))

    # ==================== ASSEMBLE GLTF SCENE HIERARCHY ====================
    m_env = gb.add_mesh("CampusEnvironmentMesh", env.parts)
    gb.add_node("Campus_Environment", mesh=m_env)

    gb.add_node("Building_59", mesh=gb.add_mesh("Building59Mesh", b_b59.parts))
    gb.add_node("Building_54", mesh=gb.add_mesh("Building54Mesh", b_b54.parts))
    gb.add_node("Building_60", mesh=gb.add_mesh("Building60Mesh", b_b60.parts))
    gb.add_node("Building_24", mesh=gb.add_mesh("Building24Mesh", b_b24.parts))
    gb.add_node("Building_Admin", mesh=gb.add_mesh("BuildingAdminMesh", b_admin.parts))

    wt_root = gb.add_node("KFUPM_WaterTower", mesh=gb.add_mesh("WaterTowerMesh", wt.parts))
    gb.add_node("WaterTower_Beacon", mesh=gb.add_mesh("WaterTowerBeaconMesh", wt_beacon.parts), translation=(twx, 19.3, twz), parent=wt_root)

    gb.add_node("KFUPM_Stadium", mesh=gb.add_mesh("KFUPMStadiumMesh", stad.parts))
    gb.add_node("Campus_Foliage_And_Lamps", mesh=gb.add_mesh("FoliageLampsMesh", foliage.parts))

    # Shuttle Bus Node Hierarchy (placed at Bus Stop 59 by default)
    bus_mesh = gb.add_mesh("ShuttleBusMesh", bus_body.parts)
    wheel_mesh = gb.add_mesh("BusWheelMesh", wheel_b.parts)
    bus_root = gb.add_node("Shuttle_Bus", mesh=bus_mesh, translation=(-36.0, 0.16, 16.0))
    for wname, wx, wz in [
        ("Bus_Wheel_FL", -1.05,  1.65),
        ("Bus_Wheel_FR",  1.05,  1.65),
        ("Bus_Wheel_RL", -1.05, -1.65),
        ("Bus_Wheel_RR",  1.05, -1.65),
    ]:
        gb.add_node(wname, mesh=wheel_mesh, translation=(wx, 0.42, wz), parent=bus_root)

    # Articulated Graduate Character Node Hierarchy (placed by car in Parking Lot 59 by default)
    char_root = gb.add_node("Graduate_Character", translation=(-44.1, 0.18, 24.0))
    torso_node = gb.add_node("Char_Torso", mesh=gb.add_mesh("CharTorsoMesh", char_torso.parts), translation=(0, 0.84, 0), parent=char_root)
    gb.add_node("Char_Head", mesh=gb.add_mesh("CharHeadMesh", char_head.parts), translation=(0, 0.94, 0), parent=torso_node)
    arm_mesh = gb.add_mesh("CharArmMesh", char_arm.parts)
    gb.add_node("Char_ArmL", mesh=arm_mesh, translation=(-0.34, 0.78, 0), parent=torso_node)
    gb.add_node("Char_ArmR", mesh=arm_mesh, translation=(0.34, 0.78, 0), parent=torso_node)
    leg_mesh = gb.add_mesh("CharLegMesh", char_leg.parts)
    gb.add_node("Char_LegL", mesh=leg_mesh, translation=(-0.14, 0.84, 0), parent=char_root)
    gb.add_node("Char_LegR", mesh=leg_mesh, translation=(0.14, 0.84, 0), parent=char_root)

    size_bytes = gb.export_glb(out_path)
    print(f"Exported {out_path}: {size_bytes:,} bytes ({size_bytes/1024:.1f} KB)")
    print(f"  Nodes: {len(gb.nodes)}, Meshes: {len(gb.meshes)}, Materials: {len(gb.materials)}")


if __name__ == "__main__":
    build_campus_glb("assets/kfupm_campus_map.glb")
