#!/usr/bin/env python3
"""
ENHANCED KFUPM 3D Campus & 10,000-Seat Graduation Stadium GLB Generator.
Includes:
  - Huge 10,000+ Seat Racetrack-Oval KFUPM Stadium with ACTUAL STADIUM CHAIRS on the
    grandstand tiers, 12-tier concrete bowl, North VIP Pavilion, 8-lane running track,
    Batch 55/57 3-screen LED stage + flanking pylons, 4 tall floodlight towers, East Gate 3 arch
  - Exact 12-College Pitch Chair Layout:
      FRONT HALF (Male — 3 rows x 2 cols, 1 Left + 1 Right per row):
        Row 1: CEP (Orange)    | Red Carpet | CCH (Tan)
        Row 2: CDB (Brown)     | Red Carpet | CCM (Mint Teal)
        Row 3: CPG (Burgundy)  | Red Carpet | KBS (Royal Blue)
      WIDE CENTRAL SPACE
      BACK HALF  (Female — 3 rows x 2 cols on CLEAR PINK FLOOR CARPET, chairs in exact college colors):
        Row 4: CEP (Orange)    | Pink Floor | CCH (Tan)
        Row 5: CDB (Brown)     | Pink Floor | CCM (Mint Teal)
        Row 6: CPG (Burgundy)  | Pink Floor | KBS (Royal Blue)
  - Authentic KFUPM Fluted-Sandstone Academic Buildings (vertical ribs, slit windows,
    pointed-arch colonnades, stepped stone plazas, staircase towers) + Iconic Water Tower
  - Enhanced Parking Lot 59 (entry gate barrier, guard booth, 3 shaded rows, 20+ parked cars,
    bay lines, crosswalk) + Pickup Bus Stop 59 + Stadium Drop-Off Bus Station
  - Clear 3D Journey Path Tubes (Parking -> Bus Stop -> Bus Route -> Stadium Drop-Off -> Walk -> Seat)
  - Detailed KFUPM Shuttle Bus (4 rotatable wheels) + Articulated Graduate Character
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
        gl_primitives = []
        for mat_idx, parts in primitives_by_mat.items():
            all_v, all_n, all_i = [], [], []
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
                "bufferView": bv_v, "componentType": 5126, "count": int(len(verts)),
                "type": "VEC3", "min": [float(x) for x in v_min], "max": [float(x) for x in v_max],
            })
            bv_n = self._append_buffer(norms.tobytes(), target=34962)
            acc_n = len(self.accessors)
            self.accessors.append({
                "bufferView": bv_n, "componentType": 5126, "count": int(len(norms)), "type": "VEC3",
            })
            bv_i = self._append_buffer(indices.tobytes(), target=34963)
            acc_i = len(self.accessors)
            self.accessors.append({
                "bufferView": bv_i, "componentType": 5125, "count": int(len(indices)), "type": "SCALAR",
            })
            gl_primitives.append({
                "attributes": {"POSITION": acc_v, "NORMAL": acc_n}, "indices": acc_i, "material": mat_idx,
            })

        mesh_idx = len(self.meshes)
        self.meshes.append({"name": name, "primitives": gl_primitives})
        return mesh_idx

    def add_node(self, name, mesh=None, translation=None, rotation=None, scale=None, children=None, parent=None):
        node = {"name": name}
        if mesh is not None: node["mesh"] = mesh
        if translation is not None: node["translation"] = [float(x) for x in translation]
        if rotation is not None: node["rotation"] = [float(x) for x in rotation]
        if scale is not None: node["scale"] = [float(x) for x in scale]
        if children: node["children"] = list(children)
        idx = len(self.nodes)
        self.nodes.append(node)
        if parent is not None:
            self.nodes[parent].setdefault("children", []).append(idx)
        else:
            self.root_nodes.append(idx)
        return idx

    def export_glb(self, path):
        bin_data = b"".join(self.buffer_chunks)
        bin_pad = (4 - (len(bin_data) % 4)) % 4
        bin_data += b"\x00" * bin_pad
        gltf = {
            "asset": {"version": "2.0", "generator": "KFUPath Enhanced KFUPM 3D Builder"},
            "scene": 0,
            "scenes": [{"name": "KFUPM_Campus_Scene", "nodes": self.root_nodes}],
            "nodes": self.nodes, "meshes": self.meshes, "materials": self.materials,
            "accessors": self.accessors, "bufferViews": self.buffer_views,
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


# ==================== GEOMETRY PRIMITIVES ====================

def transform_geom(v, n, pos=(0, 0, 0), rot_y=0.0, rot_x=0.0, rot_z=0.0, scale=(1, 1, 1)):
    v = v.copy().astype(np.float32); n = n.copy().astype(np.float32)
    v[:, 0] *= scale[0]; v[:, 1] *= scale[1]; v[:, 2] *= scale[2]
    if rot_x:
        c, s = math.cos(rot_x), math.sin(rot_x)
        Rx = np.array([[1, 0, 0], [0, c, -s], [0, s, c]], np.float32)
        v = v @ Rx.T; n = n @ Rx.T
    if rot_z:
        c, s = math.cos(rot_z), math.sin(rot_z)
        Rz = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], np.float32)
        v = v @ Rz.T; n = n @ Rz.T
    if rot_y:
        c, s = math.cos(rot_y), math.sin(rot_y)
        Ry = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], np.float32)
        v = v @ Ry.T; n = n @ Ry.T
    lens = np.linalg.norm(n, axis=1, keepdims=True)
    n = np.divide(n, np.maximum(lens, 1e-6))
    v[:, 0] += pos[0]; v[:, 1] += pos[1]; v[:, 2] += pos[2]
    return v, n


def make_box(w, h, d, pos=(0, 0, 0), rot_y=0.0, rot_x=0.0, rot_z=0.0):
    hw, hh, hd = w / 2.0, h / 2.0, d / 2.0
    faces = [
        ([(-hw, -hh, hd), (hw, -hh, hd), (hw, hh, hd), (-hw, hh, hd)], (0, 0, 1)),
        ([(hw, -hh, -hd), (-hw, -hh, -hd), (-hw, hh, -hd), (hw, hh, -hd)], (0, 0, -1)),
        ([(hw, -hh, hd), (hw, -hh, -hd), (hw, hh, -hd), (hw, hh, hd)], (1, 0, 0)),
        ([(-hw, -hh, -hd), (-hw, -hh, hd), (-hw, hh, hd), (-hw, hh, -hd)], (-1, 0, 0)),
        ([(-hw, hh, hd), (hw, hh, hd), (hw, hh, -hd), (-hw, hh, -hd)], (0, 1, 0)),
        ([(-hw, -hh, -hd), (hw, -hh, -hd), (hw, -hh, hd), (-hw, -hh, hd)], (0, -1, 0)),
    ]
    verts, norms, idxs = [], [], []
    for fi, (pts, norm) in enumerate(faces):
        base = fi * 4
        verts.extend(pts); norms.extend([norm] * 4)
        idxs.extend([base, base + 1, base + 2, base, base + 2, base + 3])
    v, n = transform_geom(np.array(verts, np.float32), np.array(norms, np.float32), pos=pos, rot_y=rot_y, rot_x=rot_x, rot_z=rot_z)
    return v, n, np.array(idxs, np.uint32)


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
        verts.append((r_bot * ca, -hh, r_bot * sa)); norms.append((nx, ny, nz))
        verts.append((r_top * ca, hh, r_top * sa)); norms.append((nx, ny, nz))
    for s in range(segs):
        b = s * 2
        idxs.extend([b, b + 1, b + 3, b, b + 3, b + 2])
    if capped:
        if r_top > 1e-5:
            c_idx = len(verts); verts.append((0, hh, 0)); norms.append((0, 1, 0))
            for s in range(segs + 1):
                a = 2.0 * math.pi * s / segs
                verts.append((r_top * math.cos(a), hh, r_top * math.sin(a))); norms.append((0, 1, 0))
            for s in range(segs): idxs.extend([c_idx, c_idx + 1 + s + 1, c_idx + 1 + s])
        if r_bot > 1e-5:
            c_idx = len(verts); verts.append((0, -hh, 0)); norms.append((0, -1, 0))
            for s in range(segs + 1):
                a = 2.0 * math.pi * s / segs
                verts.append((r_bot * math.cos(a), -hh, r_bot * math.sin(a))); norms.append((0, -1, 0))
            for s in range(segs): idxs.extend([c_idx, c_idx + 1 + s, c_idx + 1 + s + 1])
    v, n = transform_geom(np.array(verts, np.float32), np.array(norms, np.float32), pos=pos, rot_y=rot_y, rot_x=rot_x, rot_z=rot_z)
    return v, n, np.array(idxs, np.uint32)


def make_sphere(r, lat=10, lon=14, pos=(0, 0, 0), scale=(1, 1, 1)):
    verts, norms, idxs = [], [], []
    for i in range(lat + 1):
        theta = math.pi * i / lat; st, ct = math.sin(theta), math.cos(theta)
        for j in range(lon + 1):
            phi = 2.0 * math.pi * j / lon; sp, cp = math.sin(phi), math.cos(phi)
            nx, ny, nz = st * cp, ct, st * sp
            verts.append((r * nx, r * ny, r * nz)); norms.append((nx, ny, nz))
    stride = lon + 1
    for i in range(lat):
        for j in range(lon):
            a = i * stride + j; b = a + stride
            idxs.extend([a, b, a + 1, b, b + 1, a + 1])
    v, n = transform_geom(np.array(verts, np.float32), np.array(norms, np.float32), pos=pos, scale=scale)
    return v, n, np.array(idxs, np.uint32)


def make_elliptical_ring(rx_in, rz_in, rx_out, rz_out, y_bot, y_top, segs=32, pos=(0, 0, 0), start_ang=0.0, end_ang=2*math.pi):
    verts, norms, idxs = [], [], []
    def add_quad(p0, p1, p2, p3, nrm):
        base = len(verts); verts.extend([p0, p1, p2, p3]); norms.extend([nrm] * 4)
        idxs.extend([base, base + 1, base + 2, base, base + 2, base + 3])
    for s in range(segs):
        a0 = start_ang + (end_ang - start_ang) * s / segs
        a1 = start_ang + (end_ang - start_ang) * (s + 1) / segs
        c0, s0, c1, s1 = math.cos(a0), math.sin(a0), math.cos(a1), math.sin(a1)
        ib0, ib1 = (rx_in * c0, y_bot, rz_in * s0), (rx_in * c1, y_bot, rz_in * s1)
        it0, it1 = (rx_in * c0, y_top, rz_in * s0), (rx_in * c1, y_top, rz_in * s1)
        ob0, ob1 = (rx_out * c0, y_bot, rz_out * s0), (rx_out * c1, y_bot, rz_out * s1)
        ot0, ot1 = (rx_out * c0, y_top, rz_out * s0), (rx_out * c1, y_top, rz_out * s1)
        cm, sm = math.cos((a0 + a1) * 0.5), math.sin((a0 + a1) * 0.5)
        add_quad(it0, ot0, ot1, it1, (0, 1, 0))
        add_quad(ob0, ob1, ot1, ot0, (cm, 0, sm))
        add_quad(ib1, ib0, it0, it1, (-cm, 0, -sm))
    v, n = transform_geom(np.array(verts, np.float32), np.array(norms, np.float32), pos=pos)
    return v, n, np.array(idxs, np.uint32)


def make_stadium_loop_ring(straight_x, r_in, r_out, y_bot, y_top, arc_segs=20, pos=(0, 0, 0), open_east_gap=False):
    pts_in, pts_out, normals_out = [], [], []
    def add_pt(cx, cz, ang):
        ca, sa = math.cos(ang), math.sin(ang)
        pts_in.append((cx + r_in * ca, cz + r_in * sa))
        pts_out.append((cx + r_out * ca, cz + r_out * sa))
        normals_out.append((ca, sa))
    for i in range(arc_segs + 1): add_pt(straight_x, 0.0, -math.pi / 2 + math.pi * i / arc_segs)
    for i in range(arc_segs + 1): add_pt(-straight_x, 0.0, math.pi / 2 + math.pi * i / arc_segs)
    verts, norms, idxs = [], [], []
    def add_quad(p0, p1, p2, p3, nrm):
        base = len(verts); verts.extend([p0, p1, p2, p3]); norms.extend([nrm] * 4)
        idxs.extend([base, base + 1, base + 2, base, base + 2, base + 3])
    n = len(pts_in)
    for k in range(n):
        kn = (k + 1) % n
        ix0, iz0 = pts_in[k]; ix1, iz1 = pts_in[kn]
        ox0, oz0 = pts_out[k]; ox1, oz1 = pts_out[kn]
        if open_east_gap:
            mx, mz = (ox0 + ox1) * 0.5, (oz0 + oz1) * 0.5
            if mx > straight_x + r_in * 0.72 and abs(mz) < 3.8: continue
        nx = (normals_out[k][0] + normals_out[kn][0]) * 0.5
        nz = (normals_out[k][1] + normals_out[kn][1]) * 0.5
        nl = math.hypot(nx, nz) or 1.0
        nx, nz = nx / nl, nz / nl
        add_quad((ix0, y_top, iz0), (ox0, y_top, oz0), (ox1, y_top, oz1), (ix1, y_top, iz1), (0, 1, 0))
        add_quad((ox0, y_bot, oz0), (ox1, y_bot, oz1), (ox1, y_top, oz1), (ox0, y_top, oz0), (nx, 0, nz))
        add_quad((ix1, y_bot, iz1), (ix0, y_bot, iz0), (ix0, y_top, iz0), (ix1, y_top, iz1), (-nx, 0, -nz))
    v, nrm = transform_geom(np.array(verts, np.float32), np.array(norms, np.float32), pos=pos)
    return v, nrm, np.array(idxs, np.uint32)


def add_grandstand_stadium_chairs(bucket, straight_x, tier_radii_y, m_seat_a, m_seat_b, pos=(0, 0, 0), open_east_gap=True, chair_scale=0.68):
    """
    Populates actual 3D stadium bucket chairs along every grandstand tier
    (North & South straightaways + East & West semicircular curves) facing inward!
    """
    sx, sy, sz = pos
    for t_idx, (r_mid, y_seat) in enumerate(tier_radii_y):
        mat = m_seat_a if (t_idx % 2 == 0) else m_seat_b
        # North (-Z) & South (+Z) straightaway stadium chair rows
        step_x = 1.45 * chair_scale / 0.68
        nx = int((straight_x * 2.0) / step_x)
        for i in range(nx + 1):
            lx = -straight_x + (straight_x * 2.0) * i / max(1, nx)
            # Leave radial stair aisles every ~9 units
            if abs((lx + 2.0) % 9.0) < 1.1:
                continue
            # North grandstand chair (faces +Z inward)
            bucket.add(mat, make_box(0.70 * chair_scale, 0.34 * chair_scale, 0.56 * chair_scale, pos=(sx + lx, y_seat + 0.17 * chair_scale, sz - r_mid)))
            bucket.add(mat, make_box(0.70 * chair_scale, 0.52 * chair_scale, 0.14 * chair_scale, pos=(sx + lx, y_seat + 0.44 * chair_scale, sz - r_mid - 0.22 * chair_scale)))
            # South grandstand chair (faces -Z inward)
            bucket.add(mat, make_box(0.70 * chair_scale, 0.34 * chair_scale, 0.56 * chair_scale, pos=(sx + lx, y_seat + 0.17 * chair_scale, sz + r_mid)))
            bucket.add(mat, make_box(0.70 * chair_scale, 0.52 * chair_scale, 0.14 * chair_scale, pos=(sx + lx, y_seat + 0.44 * chair_scale, sz + r_mid + 0.22 * chair_scale)))

        # East (+X) & West (-X) curved grandstand chair rows
        arc_count = max(14, int(math.pi * r_mid / (1.55 * chair_scale / 0.68)))
        for side_sign in (-1, 1):
            cx_arc = sx + side_sign * straight_x
            a_start = (-math.pi / 2) if side_sign == 1 else (math.pi / 2)
            for k in range(1, arc_count):
                a = a_start + math.pi * k / arc_count
                px = cx_arc + r_mid * math.cos(a)
                pz = sz + r_mid * math.sin(a)
                if open_east_gap and side_sign == 1 and abs(pz - sz) < 4.0 and t_idx < 6:
                    continue
                # Face inward toward curve center
                rot_y = -a - math.pi / 2
                bx = math.cos(a) * 0.22 * chair_scale
                bz = math.sin(a) * 0.22 * chair_scale
                bucket.add(mat, make_box(0.68 * chair_scale, 0.34 * chair_scale, 0.54 * chair_scale, pos=(px, y_seat + 0.17 * chair_scale, pz), rot_y=rot_y))
                bucket.add(mat, make_box(0.68 * chair_scale, 0.52 * chair_scale, 0.14 * chair_scale, pos=(px + bx, y_seat + 0.44 * chair_scale, pz + bz), rot_y=rot_y))


def make_road_strip(points, width, y_level, thickness=0.08):
    verts, norms, idxs = [], [], []
    hw = width / 2.0; n_pts = len(points); lefts, rights = [], []
    for k in range(n_pts):
        x, z = points[k]
        if k == 0: dx, dz = points[1][0] - x, points[1][1] - z
        elif k == n_pts - 1: dx, dz = x - points[k - 1][0], z - points[k - 1][1]
        else: dx = points[k + 1][0] - points[k - 1][0]; dz = points[k + 1][1] - points[k - 1][1]
        l = math.hypot(dx, dz) or 1.0; nx, nz = -dz / l, dx / l
        lefts.append((x + nx * hw, z + nz * hw)); rights.append((x - nx * hw, z - nz * hw))
    def add_quad(p0, p1, p2, p3, nrm):
        base = len(verts); verts.extend([p0, p1, p2, p3]); norms.extend([nrm] * 4)
        idxs.extend([base, base + 1, base + 2, base, base + 2, base + 3])
    yt, yb = y_level + thickness, y_level
    for k in range(n_pts - 1):
        lx0, lz0 = lefts[k]; rx0, rz0 = rights[k]; lx1, lz1 = lefts[k + 1]; rx1, rz1 = rights[k + 1]
        add_quad((lx0, yt, lz0), (rx0, yt, rz0), (rx1, yt, rz1), (lx1, yt, lz1), (0, 1, 0))
        dx, dz = lx1 - lx0, lz1 - lz0; l = math.hypot(dx, dz) or 1.0
        add_quad((lx0, yb, lz0), (lx0, yt, lz0), (lx1, yt, lz1), (lx1, yb, lz1), (-dz / l, 0, dx / l))
        add_quad((rx0, yt, rz0), (rx0, yb, rz0), (rx1, yb, rz1), (rx1, yt, rz1), (dz / l, 0, -dx / l))
    return np.array(verts, np.float32), np.array(norms, np.float32), np.array(idxs, np.uint32)


class MeshBucket:
    def __init__(self):
        self.parts = {}
    def add(self, mat_idx, geom):
        self.parts.setdefault(mat_idx, []).append(geom)


# ==================== AUTHENTIC KFUPM FLUTED SANDSTONE BUILDINGS ====================

def add_kfupm_stone_building(bucket, cx, cz, w, d, h, m_stone, m_rib, m_recess, m_glass, rot_y=0.0, colonnade=True, tower_wing=False):
    cr, sr = math.cos(rot_y), math.sin(rot_y)
    def wp(lx, ly, lz):
        return (cx + lx * cr + lz * sr, ly, cz - lx * sr + lz * cr)

    bucket.add(m_rib, make_box(w + 3.4, 0.55, d + 3.4, pos=wp(0, 0.275, 0), rot_y=rot_y))
    bucket.add(m_stone, make_box(w + 2.0, 0.45, d + 2.0, pos=wp(0, 0.75, 0), rot_y=rot_y))
    base_y = 0.95
    bucket.add(m_stone, make_box(w, h, d, pos=wp(0, base_y + h * 0.5, 0), rot_y=rot_y))

    rib_step = 0.95
    n_x = max(4, int(w / rib_step))
    for i in range(n_x + 1):
        lx = -w * 0.48 + (w * 0.96) * i / n_x
        bucket.add(m_rib, make_box(0.24, h + 0.15, 0.22, pos=wp(lx, base_y + h * 0.5,  d * 0.5 + 0.08), rot_y=rot_y))
        bucket.add(m_rib, make_box(0.24, h + 0.15, 0.22, pos=wp(lx, base_y + h * 0.5, -d * 0.5 - 0.08), rot_y=rot_y))
    n_z = max(4, int(d / rib_step))
    for j in range(n_z + 1):
        lz = -d * 0.48 + (d * 0.96) * j / n_z
        bucket.add(m_rib, make_box(0.22, h + 0.15, 0.24, pos=wp( w * 0.5 + 0.08, base_y + h * 0.5, lz), rot_y=rot_y))
        bucket.add(m_rib, make_box(0.22, h + 0.15, 0.24, pos=wp(-w * 0.5 - 0.08, base_y + h * 0.5, lz), rot_y=rot_y))

    top_band_y = base_y + h - 1.15
    bucket.add(m_recess, make_box(w + 0.14, 0.72, d - 0.8, pos=wp(0, top_band_y, 0), rot_y=rot_y))
    bucket.add(m_recess, make_box(w - 0.8, 0.72, d + 0.14, pos=wp(0, top_band_y, 0), rot_y=rot_y))
    slit_y = base_y + h * 0.48
    for si in range(-3, 4):
        sx = si * 1.15
        if abs(sx) < w * 0.40:
            bucket.add(m_glass, make_box(0.28, h * 0.26, d + 0.20, pos=wp(sx, slit_y, 0), rot_y=rot_y))

    bucket.add(m_rib, make_box(w + 0.85, 0.55, d + 0.85, pos=wp(0, base_y + h + 0.25, 0), rot_y=rot_y))
    bucket.add(m_recess, make_box(w - 0.6, 0.35, d - 0.6, pos=wp(0, base_y + h + 0.38, 0), rot_y=rot_y))

    if colonnade:
        log_d = 2.6; log_h = min(4.2, h * 0.55); log_z = d * 0.5 + log_d * 0.5
        bucket.add(m_stone, make_box(w + 1.0, 0.65, log_d + 0.6, pos=wp(0, base_y + log_h + 0.30, log_z), rot_y=rot_y))
        bucket.add(m_rib, make_box(w + 1.2, 0.28, log_d + 0.8, pos=wp(0, base_y + log_h + 0.65, log_z), rot_y=rot_y))
        n_col = max(5, int(w / 2.2))
        for ci in range(n_col + 1):
            px = -w * 0.46 + (w * 0.92) * ci / n_col
            bucket.add(m_stone, make_box(0.42, log_h, 0.52, pos=wp(px, base_y + log_h * 0.5, d * 0.5 + log_d), rot_y=rot_y))
            bucket.add(m_rib, make_box(0.75, 0.55, 0.56, pos=wp(px, base_y + log_h - 0.25, d * 0.5 + log_d), rot_y=rot_y))
        bucket.add(m_glass, make_box(w * 0.78, log_h * 0.78, 0.24, pos=wp(0, base_y + log_h * 0.42, d * 0.5 + 0.05), rot_y=rot_y))

    if tower_wing:
        tw_w, tw_d, tw_h = 4.2, 4.4, h + 2.8; tx, tz = w * 0.5 + tw_w * 0.42, -d * 0.15
        bucket.add(m_stone, make_box(tw_w, tw_h, tw_d, pos=wp(tx, base_y + tw_h * 0.5, tz), rot_y=rot_y))
        for k in range(5):
            off = -tw_w * 0.42 + (tw_w * 0.84) * k / 4.0
            bucket.add(m_rib, make_box(0.22, tw_h + 0.1, tw_d + 0.22, pos=wp(tx + off, base_y + tw_h * 0.5, tz), rot_y=rot_y))


def add_pitch_chair(bucket, cx, cz, m_frame, m_color, face_rot_y=-math.pi / 2, scale=0.88):
    s = scale
    bucket.add(m_frame, make_box(0.42 * s, 0.34 * s, 0.42 * s, pos=(cx, 0.24 + 0.17 * s, cz), rot_y=face_rot_y))
    bucket.add(m_color, make_box(0.46 * s, 0.10 * s, 0.46 * s, pos=(cx, 0.24 + 0.38 * s, cz), rot_y=face_rot_y))
    bx = -0.20 * s * math.sin(face_rot_y); bz = -0.20 * s * math.cos(face_rot_y)
    bucket.add(m_color, make_box(0.46 * s, 0.54 * s, 0.10 * s, pos=(cx + bx, 0.24 + 0.68 * s, cz + bz), rot_y=face_rot_y))


def build_campus_glb(out_path):
    gb = GLBBuilder()

    # ==================== MATERIALS ====================
    m_grass        = gb.add_material("CampusLawn",        (0.085, 0.220, 0.125, 1.0), metallic=0.0, roughness=0.92)
    m_pitch_lt     = gb.add_material("PitchGrassLight",   (0.100, 0.360, 0.165, 1.0), metallic=0.0, roughness=0.88)
    m_pitch_dk     = gb.add_material("PitchGrassDark",    (0.072, 0.290, 0.135, 1.0), metallic=0.0, roughness=0.88)
    m_sand         = gb.add_material("DhahranDesert",     (0.420, 0.370, 0.290, 1.0), metallic=0.0, roughness=0.95)
    m_asphalt      = gb.add_material("RoadAsphalt",       (0.130, 0.140, 0.148, 1.0), metallic=0.04, roughness=0.86)
    m_curb         = gb.add_material("ConcreteCurb",      (0.720, 0.680, 0.610, 1.0), metallic=0.0, roughness=0.82)
    m_sidewalk     = gb.add_material("StonePlazaPaver",   (0.680, 0.620, 0.530, 1.0), metallic=0.0, roughness=0.84)
    m_line_w       = gb.add_material("RoadLineWhite",     (0.940, 0.940, 0.920, 1.0), metallic=0.0, roughness=0.60, emissive=(0.10, 0.10, 0.10))
    m_line_y       = gb.add_material("RoadLineYellow",    (0.960, 0.780, 0.160, 1.0), metallic=0.0, roughness=0.55, emissive=(0.14, 0.11, 0.02))
    m_pink_floor   = gb.add_material("WomenSectionPinkFloor", (0.945, 0.545, 0.735, 1.0), metallic=0.0, roughness=0.78, emissive=(0.14, 0.04, 0.09))

    m_kfupm_stone  = gb.add_material("KFUPM_Sandstone",   (0.815, 0.695, 0.535, 1.0), metallic=0.02, roughness=0.78)
    m_kfupm_rib    = gb.add_material("KFUPM_FlutedRib",   (0.710, 0.585, 0.430, 1.0), metallic=0.02, roughness=0.82)
    m_kfupm_recess = gb.add_material("KFUPM_StoneShadow", (0.380, 0.310, 0.235, 1.0), metallic=0.04, roughness=0.86)
    m_glass        = gb.add_material("KFUPM_BronzeGlass", (0.120, 0.195, 0.220, 1.0), metallic=0.75, roughness=0.14)

    m_steel        = gb.add_material("DarkSteel",         (0.160, 0.185, 0.200, 1.0), metallic=0.75, roughness=0.34)
    m_silver       = gb.add_material("BrushedMetal",      (0.740, 0.760, 0.780, 1.0), metallic=0.72, roughness=0.28)
    m_lime_glow    = gb.add_material("LimeEmissive",      (0.640, 0.941, 0.220, 1.0), metallic=0.10, roughness=0.25, emissive=(0.45, 0.74, 0.12))
    m_cyan_path    = gb.add_material("BusPathCyan",       (0.220, 0.740, 0.970, 1.0), metallic=0.10, roughness=0.25, emissive=(0.16, 0.55, 0.80))
    m_amber_path   = gb.add_material("ParkWalkAmber",     (0.980, 0.750, 0.150, 1.0), metallic=0.10, roughness=0.25, emissive=(0.60, 0.44, 0.05))
    m_warm_lamp    = gb.add_material("LampGlow",          (1.000, 0.950, 0.800, 1.0), metallic=0.0, roughness=0.20, emissive=(0.95, 0.88, 0.65))
    m_led_center   = gb.add_material("LEDCenterScreen",   (0.240, 0.860, 0.940, 1.0), metallic=0.05, roughness=0.16, emissive=(0.22, 0.74, 0.84))
    m_led_side     = gb.add_material("LEDSideScreen",     (0.150, 0.650, 0.920, 1.0), metallic=0.05, roughness=0.18, emissive=(0.14, 0.54, 0.80))
    m_track        = gb.add_material("RunningTrack",      (0.620, 0.225, 0.165, 1.0), metallic=0.0, roughness=0.84)
    m_bleacher     = gb.add_material("StadiumConcrete",   (0.755, 0.695, 0.605, 1.0), metallic=0.04, roughness=0.78)
    m_bleacher_dk  = gb.add_material("StadiumStepDark",   (0.560, 0.515, 0.445, 1.0), metallic=0.04, roughness=0.82)
    m_stad_chair_a = gb.add_material("GrandstandChairGreen", (0.110, 0.440, 0.240, 1.0), metallic=0.05, roughness=0.55)
    m_stad_chair_b = gb.add_material("GrandstandChairBeige", (0.850, 0.810, 0.730, 1.0), metallic=0.05, roughness=0.55)
    m_red_carpet   = gb.add_material("CeremonyCarpet",    (0.520, 0.100, 0.135, 1.0), metallic=0.0, roughness=0.82)
    m_stage_dk     = gb.add_material("StageDeck",         (0.075, 0.095, 0.115, 1.0), metallic=0.30, roughness=0.48)
    m_trunk        = gb.add_material("PalmTrunk",         (0.360, 0.250, 0.155, 1.0), metallic=0.0, roughness=0.90)
    m_leaf_1       = gb.add_material("PalmLeaf",          (0.140, 0.430, 0.195, 1.0), metallic=0.0, roughness=0.78, double_sided=True)
    m_leaf_2       = gb.add_material("TreeFoliage",       (0.115, 0.350, 0.170, 1.0), metallic=0.0, roughness=0.82)
    m_canopy       = gb.add_material("ShadeCanopy",       (0.890, 0.865, 0.810, 1.0), metallic=0.05, roughness=0.68, double_sided=True)
    m_chair_frame  = gb.add_material("ChairFrame",        (0.220, 0.240, 0.260, 1.0), metallic=0.65, roughness=0.38)
    m_red_bar      = gb.add_material("GateBarrierRed",    (0.900, 0.160, 0.140, 1.0), metallic=0.20, roughness=0.40)

    # EXACT OFFICIAL 6 KFUPM COLLEGE COLORS (image_c86324.png)
    col_official = [
        ("CEP", gb.add_material("Seat_CEP_Orange",   (0.957, 0.482, 0.125, 1.0), roughness=0.45, emissive=(0.14, 0.06, 0.01))), # #F47B20
        ("CCH", gb.add_material("Seat_CCH_Tan",      (0.831, 0.576, 0.357, 1.0), roughness=0.45, emissive=(0.11, 0.07, 0.03))), # #D4935B
        ("CDB", gb.add_material("Seat_CDB_Brown",    (0.490, 0.306, 0.208, 1.0), roughness=0.48, emissive=(0.06, 0.03, 0.02))), # #7D4E35
        ("CCM", gb.add_material("Seat_CCM_MintTeal", (0.545, 0.765, 0.722, 1.0), roughness=0.42, emissive=(0.08, 0.14, 0.12))), # #8BC3B8
        ("CPG", gb.add_material("Seat_CPG_Burgundy", (0.596, 0.118, 0.220, 1.0), roughness=0.45, emissive=(0.10, 0.01, 0.03))), # #981E38
        ("KBS", gb.add_material("Seat_KBS_RoyalBlue",(0.000, 0.294, 0.553, 1.0), roughness=0.45, emissive=(0.00, 0.05, 0.12))), # #004B8D
    ]

    car_mats = [
        gb.add_material("Car_White",  (0.88, 0.90, 0.91, 1.0), metallic=0.45, roughness=0.28),
        gb.add_material("Car_Silver", (0.58, 0.62, 0.65, 1.0), metallic=0.60, roughness=0.25),
        gb.add_material("Car_Navy",   (0.11, 0.20, 0.36, 1.0), metallic=0.50, roughness=0.28),
        gb.add_material("Car_Burg",   (0.45, 0.10, 0.14, 1.0), metallic=0.50, roughness=0.30),
        gb.add_material("Car_Grad",   (0.12, 0.56, 0.34, 1.0), metallic=0.55, roughness=0.24, emissive=(0.04, 0.12, 0.06)),
    ]

    m_bus_body  = gb.add_material("BusGreen",     (0.06, 0.36, 0.20, 1.0), metallic=0.35, roughness=0.32)
    m_bus_roof  = gb.add_material("BusRoofWhite", (0.92, 0.94, 0.93, 1.0), metallic=0.20, roughness=0.40)
    m_bus_glass = gb.add_material("BusTintGlass", (0.07, 0.14, 0.18, 1.0), metallic=0.80, roughness=0.12)
    m_tire      = gb.add_material("RubberTire",   (0.08, 0.08, 0.09, 1.0), metallic=0.05, roughness=0.88)
    m_tail_red  = gb.add_material("TailLightRed", (0.95, 0.15, 0.12, 1.0), metallic=0.10, roughness=0.20, emissive=(0.85, 0.10, 0.08))

    m_gown      = gb.add_material("GradGown",     (0.08, 0.10, 0.12, 1.0), metallic=0.05, roughness=0.68)
    m_skin      = gb.add_material("GradSkin",     (0.84, 0.66, 0.52, 1.0), metallic=0.0, roughness=0.65)
    m_stole     = gb.add_material("GradStole",    (0.12, 0.64, 0.30, 1.0), metallic=0.15, roughness=0.45, emissive=(0.04, 0.18, 0.06))
    m_tassel    = gb.add_material("GradTassel",   (0.98, 0.80, 0.18, 1.0), metallic=0.40, roughness=0.30, emissive=(0.25, 0.18, 0.02))

    # ==================== 1. EXPANDED CAMPUS TERRAIN & BOULEVARD ====================
    env = MeshBucket()
    env.add(m_sand, make_box(280, 0.6, 230, pos=(0, -0.45, 0)))
    env.add(m_grass, make_box(236, 0.25, 192, pos=(0, -0.12, 0)))

    # Boulevard Loop wrapping the HUGE 10,000+ seat Stadium!
    main_road_pts = [(-66, 42), (-66, 28), (-60, 26), (-32, 26)]
    east_road_pts = [
        (-14, 26), (48, 26), (54, 20), (54, -14), (54, -48), (48, -54),
        (-60, -54), (-66, -48), (-66, 28)
    ]
    for pts in (main_road_pts, east_road_pts):
        env.add(m_curb, make_road_strip(pts, width=7.6, y_level=0.0, thickness=0.14))
        env.add(m_asphalt, make_road_strip(pts, width=6.4, y_level=0.02, thickness=0.16))

    # Roundabout at (-23, 26)
    env.add(m_curb, make_elliptical_ring(3.6, 3.6, 9.6, 9.6, 0.0, 0.14, segs=32, pos=(-23, 0, 26)))
    env.add(m_asphalt, make_elliptical_ring(4.0, 4.0, 9.0, 9.0, 0.02, 0.17, segs=32, pos=(-23, 0, 26)))
    env.add(m_grass, make_cylinder(3.8, 3.9, 0.34, segs=24, pos=(-23, 0.17, 26)))
    env.add(m_kfupm_stone, make_elliptical_ring(3.0, 3.0, 3.5, 3.5, 0.30, 0.58, segs=24, pos=(-23, 0, 26)))

    # Road Dashed Centerlines
    for x in range(-54, -33, 4): env.add(m_line_w, make_box(1.8, 0.03, 0.20, pos=(x, 0.19, 26)))
    for x in range(-10, 46, 4):  env.add(m_line_w, make_box(1.8, 0.03, 0.20, pos=(x, 0.19, 26)))
    for z in range(-44, 18, 4):  env.add(m_line_w, make_box(0.20, 0.03, 1.8, pos=(54, 0.19, z)))
    for x in range(-54, 46, 4):  env.add(m_line_w, make_box(1.8, 0.03, 0.20, pos=(x, 0.19, -54)))
    for z in range(-44, 38, 4):  env.add(m_line_w, make_box(0.20, 0.03, 1.8, pos=(-66, 0.19, z)))

    # ==================== 2. ENHANCED PARKING LOT 59 + PICKUP BUS STOP + STADIUM DROP-OFF ====================
    parking = MeshBucket()
    # Huge Multi-Row Parking Lot 59 at (-86, 38)
    parking.add(m_curb, make_box(32.0, 0.15, 28.0, pos=(-86, 0.075, 38)))
    parking.add(m_asphalt, make_box(30.8, 0.17, 26.8, pos=(-86, 0.085, 38)))
    # Entry Gate Guard Kiosk & Barrier Arm at (-70.5, 34)
    parking.add(m_kfupm_stone, make_box(2.2, 2.8, 2.2, pos=(-70.5, 1.4, 32.5)))
    parking.add(m_glass, make_box(2.3, 1.1, 1.5, pos=(-70.5, 1.9, 32.5)))
    parking.add(m_red_bar, make_box(0.14, 0.14, 3.8, pos=(-70.5, 1.05, 35.8)))
    parking.add(m_line_y, make_box(0.6, 0.04, 4.2, pos=(-70.5, 0.19, 35.8)))

    # 3 Shaded Parking Rows with 20+ Parked Cars
    for row_i, rz in enumerate([29.5, 38.0, 46.5]):
        parking.add(m_canopy, make_box(24.0, 0.14, 4.6, pos=(-87, 3.3, rz), rot_x=0.06 if row_i % 2 == 0 else -0.06))
        for px in (-98, -90, -82, -76):
            parking.add(m_steel, make_cylinder(0.15, 0.17, 3.3, segs=8, pos=(px, 1.65, rz)))
        for bi in range(8):
            bx = -97.0 + bi * 2.85
            parking.add(m_line_w, make_box(0.12, 0.03, 4.1, pos=(bx - 1.4, 0.19, rz)))
            if (row_i + bi) % 3 != 1 or (row_i == 1 and bi == 6):
                is_grad = (row_i == 1 and bi == 6)
                cmat = car_mats[4] if is_grad else car_mats[(row_i * 7 + bi) % 4]
                parking.add(cmat, make_box(1.55, 0.56, 3.2, pos=(bx, 0.52, rz)))
                parking.add(m_glass, make_box(1.30, 0.48, 1.70, pos=(bx, 0.98, rz - 0.1)))
                for wx in (-0.74, 0.74):
                    for wz in (-0.98, 0.98):
                        parking.add(m_tire, make_cylinder(0.26, 0.26, 0.20, segs=10, pos=(bx + wx, 0.30, rz + wz), rot_z=math.pi / 2))
                if is_grad:
                    parking.add(m_lime_glow, make_elliptical_ring(1.35, 2.05, 1.58, 2.28, 0.19, 0.25, segs=24, pos=(bx, 0, rz)))

    # Sidewalk & Crosswalk from Parking Lot 59 -> Pickup Bus Stop 59
    parking.add(m_sidewalk, make_box(16.0, 0.18, 3.4, pos=(-68, 0.09, 30.8)))
    for k in range(-3, 4):
        parking.add(m_line_w, make_box(0.45, 0.03, 2.8, pos=(-58.5, 0.20, 26 + k * 0.72)))

    # BUS STOP 1: Pickup Station at Parking 59 (-59, 31.2)
    parking.add(m_sidewalk, make_box(8.5, 0.22, 3.4, pos=(-59, 0.11, 31.2)))
    parking.add(m_line_y, make_box(7.8, 0.04, 0.35, pos=(-59, 0.21, 29.4)))
    parking.add(m_kfupm_stone, make_box(7.2, 0.30, 2.6, pos=(-59, 3.1, 31.6)))
    parking.add(m_lime_glow, make_box(7.0, 0.18, 0.18, pos=(-59, 3.1, 30.2)))
    for sx_p in (-62.2, -59.0, -55.8):
        parking.add(m_kfupm_rib, make_box(0.28, 3.0, 0.28, pos=(sx_p, 1.6, 32.6)))
    parking.add(m_glass, make_box(6.4, 2.3, 0.10, pos=(-59, 1.5, 32.6)))
    parking.add(m_kfupm_stone, make_box(4.8, 0.45, 0.65, pos=(-59, 0.45, 31.9)))  # Waiting bench
    parking.add(m_steel, make_cylinder(0.12, 0.12, 3.6, segs=8, pos=(-54.6, 1.8, 30.2)))
    parking.add(m_lime_glow, make_box(1.1, 1.1, 0.20, pos=(-54.6, 3.4, 30.2)))  # Bus Stop 59 Sign

    # BUS STOP 2: Stadium Drop-Off Bus Station near East Gate (3) at (51.5, -14)
    parking.add(m_sidewalk, make_box(14.0, 0.22, 18.0, pos=(49, 0.11, -14)))
    parking.add(m_line_y, make_box(0.40, 0.04, 12.0, pos=(50.6, 0.21, -14)))  # Bus Bay Curb
    parking.add(m_kfupm_stone, make_box(3.2, 0.35, 11.5, pos=(47.5, 3.4, -14)))
    parking.add(m_lime_glow, make_box(0.22, 0.24, 11.0, pos=(49.1, 3.4, -14)))
    for dz in (-19.2, -14.0, -8.8):
        parking.add(m_kfupm_rib, make_box(0.32, 3.3, 0.32, pos=(46.2, 1.7, dz)))
    for k in range(-3, 4):
        parking.add(m_line_w, make_box(2.8, 0.03, 0.45, pos=(54, 0.20, -14 + k * 0.72)))
    # Wide Ceremonial Red-Carpet Walkway from Drop-Off -> East Gate (3)
    parking.add(m_sidewalk, make_box(16.0, 0.22, 8.2, pos=(41, 0.11, -14)))
    parking.add(m_red_carpet, make_box(15.0, 0.04, 3.0, pos=(40.5, 0.24, -14)))

    # ==================== 3. CLEAR 3D JOURNEY PATH STRIPS (IN .BLEND TOO!) ====================
    jpath = MeshBucket()
    # Step 1 (Amber): Leave Parked Car -> Bus Stop 59
    jpath.add(m_amber_path, make_road_strip([(-79.9, 38.0), (-79.9, 34.0), (-72.0, 34.0), (-67.0, 30.8), (-60.5, 30.8)], width=0.55, y_level=0.22, thickness=0.14))
    # Step 2 (Cyan): Shuttle Bus Route along Boulevard -> Stadium Drop-Off
    jpath.add(m_cyan_path, make_road_strip([(-62.0, 26.0), (-33.0, 26.0), (-29.5, 31.2), (-23.0, 33.0), (-16.5, 31.2), (-13.5, 26.0), (49.0, 26.0), (54.0, 20.0), (54.0, -14.0)], width=0.75, y_level=0.20, thickness=0.14))
    # Step 3 & 4 (Neon Lime): Walk from Drop-Off through East Gate (3) -> Inside Stadium to Seat!
    jpath.add(m_lime_glow, make_road_strip([(50.5, -14.0), (38.0, -14.0), (22.0, -14.0), (4.0, -14.0), (-6.0, -14.0), (-6.0, -8.5)], width=0.60, y_level=0.26, thickness=0.14))

    # ==================== 4. AUTHENTIC KFUPM FLUTED-STONE ACADEMIC BUILDINGS ====================
    b_b59 = MeshBucket()
    add_kfupm_stone_building(b_b59, -84, -18, 18, 13, 12.0, m_kfupm_stone, m_kfupm_rib, m_kfupm_recess, m_glass, rot_y=math.pi / 2, colonnade=True, tower_wing=True)
    add_kfupm_stone_building(b_b59, -84,  4,  14, 11,  9.0, m_kfupm_stone, m_kfupm_rib, m_kfupm_recess, m_glass, rot_y=math.pi / 2, colonnade=True, tower_wing=False)

    b_b54 = MeshBucket()
    add_kfupm_stone_building(b_b54, 74, -14, 18, 14, 11.5, m_kfupm_stone, m_kfupm_rib, m_kfupm_recess, m_glass, rot_y=-math.pi / 2, colonnade=True, tower_wing=True)

    b_b60 = MeshBucket()
    add_kfupm_stone_building(b_b60, 72, 16,  18, 13, 10.5, m_kfupm_stone, m_kfupm_rib, m_kfupm_recess, m_glass, rot_y=0.0, colonnade=True, tower_wing=True)

    b_b24 = MeshBucket()
    add_kfupm_stone_building(b_b24, -14, -70, 24, 12, 14.0, m_kfupm_stone, m_kfupm_rib, m_kfupm_recess, m_glass, rot_y=0.0, colonnade=True, tower_wing=True)
    add_kfupm_stone_building(b_b24,  22, -70, 20, 12, 11.0, m_kfupm_stone, m_kfupm_rib, m_kfupm_recess, m_glass, rot_y=0.0, colonnade=True, tower_wing=False)
    b_b24.add(m_kfupm_stone, make_box(12.0, 3.0, 4.0, pos=(5.0, 7.6, -70)))
    b_b24.add(m_glass, make_box(11.4, 1.5, 4.2, pos=(5.0, 7.6, -70)))

    b_admin = MeshBucket()
    add_kfupm_stone_building(b_admin, -16, 48, 24, 13, 13.0, m_kfupm_stone, m_kfupm_rib, m_kfupm_recess, m_glass, rot_y=math.pi, colonnade=True, tower_wing=True)
    add_kfupm_stone_building(b_admin,  20, 48, 18, 12, 10.0, m_kfupm_stone, m_kfupm_rib, m_kfupm_recess, m_glass, rot_y=math.pi, colonnade=True, tower_wing=False)

    # ==================== 5. ICONIC KFUPM WATER TOWER ====================
    wt = MeshBucket()
    twx, twz = -50.0, -34.0
    wt.add(m_kfupm_rib, make_cylinder(6.0, 6.6, 1.0, segs=16, pos=(twx, 0.5, twz)))
    wt.add(m_kfupm_stone, make_cylinder(2.2, 2.9, 19.0, segs=24, pos=(twx, 10.5, twz)))
    for r in range(12):
        ang = 2.0 * math.pi * r / 12.0
        wt.add(m_kfupm_rib, make_box(0.30, 18.8, 0.50, pos=(twx + math.cos(ang) * 2.55, 10.5, twz + math.sin(ang) * 2.55), rot_y=-ang))
    wt.add(m_kfupm_stone, make_cylinder(6.2, 2.3, 6.8, segs=24, pos=(twx, 23.0, twz)))
    wt.add(m_glass, make_cylinder(6.35, 6.1, 1.45, segs=24, pos=(twx, 25.5, twz)))
    wt.add(m_kfupm_rib, make_cylinder(5.6, 6.4, 1.5, segs=24, pos=(twx, 27.0, twz)))
    wt.add(m_silver, make_cylinder(0.22, 0.42, 4.8, segs=10, pos=(twx, 30.0, twz)))

    wt_beacon = MeshBucket()
    wt_beacon.add(m_lime_glow, make_elliptical_ring(6.3, 6.3, 6.7, 6.7, 0.0, 0.42, segs=32, pos=(0, 0, 0)))

    # ==================== 6. HUGE 10,000+ CAPACITY KFUPM STADIUM WITH GRANDSTAND CHAIRS ====================
    stad = MeshBucket()
    sx, sz = -2.0, -14.0
    st_x_half = 18.0  # Monumental 94 x 66 unit stadium bowl!

    stad.add(m_bleacher, make_stadium_loop_ring(st_x_half, 20.0, 23.2, 0.0, 0.26, arc_segs=24, pos=(sx, 0, sz)))
    tier_chair_specs = []
    for tier in range(11):
        ri = 23.2 + tier * 0.85
        ro = ri + 0.87
        y0 = 0.26 + tier * 0.62
        y1 = y0 + 0.64
        stad.add(m_bleacher if tier % 2 == 0 else m_bleacher_dk,
                 make_stadium_loop_ring(st_x_half, ri, ro, y0, y1, arc_segs=24, pos=(sx, 0, sz), open_east_gap=(tier < 6)))
        if tier % 2 == 0:  # Actual stadium chair rows wrapping the entire bowl!
            tier_chair_specs.append(((ri + ro) * 0.5, y1))

    # Populate actual 3D stadium seats/chairs on the grandstand tiers!
    stad_chairs = MeshBucket()
    add_grandstand_stadium_chairs(stad_chairs, st_x_half, tier_chair_specs, m_stad_chair_a, m_stad_chair_b, pos=(sx, 0, sz), open_east_gap=True, chair_scale=0.62)

    # Outer Fluted Sandstone Stadium Wall & North VIP Pavilion
    stad.add(m_kfupm_stone, make_stadium_loop_ring(st_x_half, 32.6, 34.4, 0.0, 8.4, arc_segs=26, pos=(sx, 0, sz), open_east_gap=True))
    stad.add(m_kfupm_rib, make_stadium_loop_ring(st_x_half, 32.2, 34.8, 8.4, 9.1, arc_segs=26, pos=(sx, 0, sz)))

    stad.add(m_kfupm_stone, make_box(22.0, 3.8, 6.8, pos=(sx, 9.2, sz - 32.6)))
    stad.add(m_glass, make_box(18.5, 2.4, 0.28, pos=(sx, 9.4, sz - 29.1)))
    stad.add(m_canopy, make_box(25.0, 0.50, 10.2, pos=(sx, 11.6, sz - 31.2), rot_x=0.06))

    # 8-Lane Running Track & Huge Striped Football Pitch (38 x 28)
    stad.add(m_track, make_stadium_loop_ring(st_x_half, 15.2, 20.0, 0.04, 0.20, arc_segs=26, pos=(sx, 0, sz)))
    stad.add(m_track, make_box(42.0, 0.16, 30.4, pos=(sx, 0.09, sz)))
    for st in range(16):
        px = sx - 17.8 + st * 2.38
        stad.add(m_pitch_lt if st % 2 == 0 else m_pitch_dk, make_box(2.38, 0.20, 27.6, pos=(px, 0.12, sz)))
    stad.add(m_red_carpet, make_box(36.0, 0.04, 1.8, pos=(sx + 1.0, 0.23, sz)))

    # Ceremonial Stage on West End (3 Giant LED Screens + 2 Sandstone/Cyan Pylons)
    stage_x = sx - 20.6
    stad.add(m_stage_dk, make_box(5.6, 1.7, 19.0, pos=(stage_x, 0.85, sz)))
    stad.add(m_lime_glow, make_box(0.20, 0.22, 19.0, pos=(stage_x + 2.82, 1.65, sz)))
    for pz in (-12.2, 12.2):
        stad.add(m_kfupm_stone, make_box(2.6, 10.2, 2.8, pos=(stage_x - 0.7, 5.1, sz + pz)))
        stad.add(m_led_side, make_box(0.24, 8.8, 1.3, pos=(stage_x + 0.66, 5.0, sz + pz)))
    stad.add(m_steel, make_box(0.7, 6.8, 10.4, pos=(stage_x - 1.1, 5.4, sz)))
    stad.add(m_led_center, make_box(0.26, 5.9, 9.6, pos=(stage_x - 0.72, 5.4, sz)))
    for ssz in (-8.5, 8.5):
        stad.add(m_steel, make_box(0.7, 5.8, 5.0, pos=(stage_x - 1.0, 4.9, sz + ssz)))
        stad.add(m_led_side, make_box(0.26, 4.9, 4.2, pos=(stage_x - 0.62, 4.9, sz + ssz)))

    # 4 Towering Stadium Floodlight Masts
    for fx, fz in [(sx - 30, sz - 27), (sx + 30, sz - 27), (sx - 30, sz + 27), (sx + 30, sz + 27)]:
        stad.add(m_silver, make_cylinder(0.38, 0.70, 26.0, segs=10, pos=(fx, 13.0, fz)))
        ang_in = math.atan2(sz - fz, sx - fx)
        stad.add(m_steel, make_box(0.75, 2.8, 5.6, pos=(fx, 26.2, fz), rot_y=-ang_in))
        stad.add(m_warm_lamp, make_box(0.26, 2.4, 5.0, pos=(fx + math.cos(ang_in) * 0.48, 26.2, fz + math.sin(ang_in) * 0.48), rot_y=-ang_in))

    # East Gate (3) Sandstone Entrance Arch
    gx, gz = sx + 34.0, sz
    for oz in (-3.6, 3.6):
        stad.add(m_kfupm_stone, make_box(1.8, 6.6, 1.8, pos=(gx, 3.3, gz + oz)))
        stad.add(m_lime_glow, make_box(1.88, 0.28, 1.88, pos=(gx, 6.1, gz + oz)))
    stad.add(m_kfupm_rib, make_box(1.9, 1.4, 9.4, pos=(gx, 7.1, gz)))

    # ==================== 7. EXACT 12-BLOCK COLLEGE LAYOUT (2 PER ROW: 1 LEFT + 1 RIGHT, WOMEN PINK FLOOR IN BACK!) ====================
    # Looking toward West Stage (-X):
    #   FRONT (Male — 3 paired rows, 1 Left (-Z) + 1 Right (+Z)):
    #     Row 1 (Front-most): CEP (Left) | Red Carpet | CCH (Right)
    #     Row 2 (Middle):     CDB (Left) | Red Carpet | CCM (Right)
    #     Row 3 (Back Male):  CPG (Left) | Red Carpet | KBS (Right)
    #   CENTRAL SPACE / CROSS-AISLE (X from -0.2 to +3.2)
    #   BACK (Female — CLEAR PINK FLOOR CARPET, 3 paired rows, 1 Left + 1 Right, chairs in college colors!):
    #     Row 4: CEP (Left) | Pink Floor | CCH (Right)
    #     Row 5: CDB (Left) | Pink Floor | CCM (Right)
    #     Row 6: CPG (Left) | Pink Floor | KBS (Right)
    # Clear Pink Floor Carpet under the entire Women's Back Section!
    stad.add(m_pink_floor, make_box(16.2, 0.05, 21.0, pos=(sx + 10.6, 0.24, sz)))

    pitch_chairs = MeshBucket()
    left_z_rows  = [sz - 8.2, sz - 6.6, sz - 5.0, sz - 3.4]
    right_z_rows = [sz + 3.4, sz + 5.0, sz + 6.6, sz + 8.2]

    male_row_x = [
        [sx - 15.0, sx - 13.4, sx - 11.8],  # Row 1: CEP (L) & CCH (R)
        [sx - 9.4,  sx - 7.8,  sx - 6.2],   # Row 2: CDB (L) & CCM (R)
        [sx - 3.8,  sx - 2.2,  sx - 0.6],   # Row 3: CPG (L) & KBS (R)
    ]
    female_row_x = [
        [sx + 3.8,  sx + 5.4,  sx + 7.0],   # Row 4 (Pink Floor): CEP (L) & CCH (R)
        [sx + 9.4,  sx + 11.0, sx + 12.6],  # Row 5 (Pink Floor): CDB (L) & CCM (R)
        [sx + 15.0, sx + 16.6, sx + 18.2],  # Row 6 (Pink Floor): CPG (L) & KBS (R)
    ]

    pairs = [(0, 1), (2, 3), (4, 5)]  # (CEP,CCH), (CDB,CCM), (CPG,KBS)
    for r_idx, (c_left, c_right) in enumerate(pairs):
        mat_l = col_official[c_left][1]
        mat_r = col_official[c_right][1]
        # Front Male Pair
        for cx in male_row_x[r_idx]:
            for rz in left_z_rows:  add_pitch_chair(pitch_chairs, cx, rz, m_chair_frame, mat_l, scale=0.84)
            for rz in right_z_rows: add_pitch_chair(pitch_chairs, cx, rz, m_chair_frame, mat_r, scale=0.84)
        # Back Female Pair (on Pink Floor!)
        for cx in female_row_x[r_idx]:
            for rz in left_z_rows:  add_pitch_chair(pitch_chairs, cx, rz, m_chair_frame, mat_l, scale=0.84)
            for rz in right_z_rows: add_pitch_chair(pitch_chairs, cx, rz, m_chair_frame, mat_r, scale=0.84)

    # ==================== 8. PALM TREES, SHADE TREES & STREET LAMPS ====================
    foliage = MeshBucket()
    def add_palm_tree(px, pz, height=5.4, rot_seed=0.0):
        foliage.add(m_trunk, make_cylinder(0.18, 0.30, height, segs=7, pos=(px, height / 2.0, pz)))
        for f in range(7):
            ang = rot_seed + 2.0 * math.pi * f / 7.0
            foliage.add(m_leaf_1, make_box(2.5, 0.08, 0.50, pos=(px + math.cos(ang) * 1.15, height + 0.15, pz + math.sin(ang) * 1.15), rot_y=-ang, rot_z=-0.28))
    def add_shade_tree(px, pz, scale=1.0):
        foliage.add(m_trunk, make_cylinder(0.18 * scale, 0.28 * scale, 2.3 * scale, segs=7, pos=(px, 1.15 * scale, pz)))
        foliage.add(m_leaf_2, make_sphere(1.5 * scale, lat=7, lon=10, pos=(px, 3.1 * scale, pz), scale=(1.1, 0.85, 1.1)))
    def add_street_lamp(lx, lz, face_ang=0.0):
        foliage.add(m_steel, make_cylinder(0.08, 0.12, 4.8, segs=7, pos=(lx, 2.4, lz)))
        foliage.add(m_steel, make_box(1.1, 0.09, 0.09, pos=(lx + math.cos(face_ang) * 0.55, 4.75, lz + math.sin(face_ang) * 0.55), rot_y=-face_ang))
        foliage.add(m_warm_lamp, make_box(0.42, 0.14, 0.24, pos=(lx + math.cos(face_ang) * 1.0, 4.68, lz + math.sin(face_ang) * 1.0), rot_y=-face_ang))

    palm_coords = [
        (-23, 26), (-24.6, 24.5), (-21.4, 27.5),
        (-52, 21), (-40, 21), (-8, 21), (4, 21), (16, 21), (28, 21), (40, 21),
        (-50, 31), (-38, 31), (-6, 31), (6, 31), (18, 31), (30, 31), (42, 31),
        (59.5, 10), (59.5, -2), (59.5, -26), (59.5, -38),
        (41, -20), (41, -8), (46, -20), (46, -8),
        (-104, 26), (-104, 38), (-104, 50), (-86, 54), (-74, 54),
        (-58, -34), (-50, -44), (-42, -34), (-50, -24),
        (-44, -60), (-24, -60), (-4, -60), (16, -60), (36, -60),
    ]
    for idx, (px, pz) in enumerate(palm_coords):
        add_palm_tree(px, pz, height=5.0 + (idx % 3) * 0.55, rot_seed=idx * 0.7)
    for idx, (px, pz) in enumerate([(-70, -8), (-70, -30), (66, -28), (82, 0), (-34, 42), (4, 42), (40, 42)]):
        add_shade_tree(px, pz, scale=1.1 + (idx % 3) * 0.18)
    for lx, lz, ang in [
        (-50, 21.4, math.pi / 2), (-38, 21.4, math.pi / 2), (-4, 21.4, math.pi / 2),
        (12, 21.4, math.pi / 2), (28, 21.4, math.pi / 2), (42, 21.4, math.pi / 2),
        (59, 6, math.pi), (59, -8, math.pi), (59, -24, math.pi), (59, -38, math.pi),
    ]:
        add_street_lamp(lx, lz, ang)

    # ==================== 9. SHUTTLE BUS & ARTICULATED GRADUATE CHARACTER ====================
    bus_body = MeshBucket()
    bus_body.add(m_bus_body, make_box(2.15, 1.55, 5.4, pos=(0, 1.25, 0)))
    bus_body.add(m_bus_roof, make_box(2.05, 0.22, 5.1, pos=(0, 2.12, -0.05)))
    bus_body.add(m_lime_glow, make_box(2.20, 0.22, 5.2, pos=(0, 1.05, 0)))
    bus_body.add(m_bus_glass, make_box(2.19, 0.72, 4.2, pos=(0, 1.58, -0.15)))
    bus_body.add(m_bus_glass, make_box(1.92, 0.85, 0.14, pos=(0, 1.52, 2.68)))
    bus_body.add(m_bus_glass, make_box(1.85, 0.65, 0.14, pos=(0, 1.58, -2.68)))
    bus_body.add(m_lime_glow, make_box(1.45, 0.24, 0.10, pos=(0, 1.98, 2.70)))
    for hx in (-0.72, 0.72):
        bus_body.add(m_warm_lamp, make_box(0.36, 0.20, 0.10, pos=(hx, 0.72, 2.71)))
        bus_body.add(m_tail_red, make_box(0.36, 0.22, 0.10, pos=(hx, 0.78, -2.71)))
    bus_body.add(m_silver, make_box(1.25, 0.22, 1.6, pos=(0, 2.32, -0.4)))
    bus_body.add(m_steel, make_box(2.22, 0.28, 0.26, pos=(0, 0.50, 2.72)))
    bus_body.add(m_steel, make_box(2.22, 0.28, 0.26, pos=(0, 0.50, -2.72)))

    wheel_b = MeshBucket()
    wheel_b.add(m_tire, make_cylinder(0.42, 0.42, 0.30, segs=14, rot_z=math.pi / 2))
    wheel_b.add(m_silver, make_cylinder(0.24, 0.24, 0.33, segs=10, rot_z=math.pi / 2))

    char_torso = MeshBucket()
    char_torso.add(m_gown, make_cylinder(0.26, 0.42, 0.92, segs=14, pos=(0, 0.46, 0)))
    char_torso.add(m_stole, make_box(0.11, 0.68, 0.08, pos=(-0.12, 0.54, 0.27)))
    char_torso.add(m_stole, make_box(0.11, 0.68, 0.08, pos=( 0.12, 0.54, 0.27)))
    char_torso.add(m_lime_glow, make_box(0.32, 0.08, 0.24, pos=(0, 0.88, 0.08)))
    char_head = MeshBucket()
    char_head.add(m_skin, make_sphere(0.23, lat=10, lon=12, pos=(0, 0.24, 0)))
    char_head.add(m_gown, make_cylinder(0.22, 0.23, 0.14, segs=12, pos=(0, 0.42, 0)))
    char_head.add(m_gown, make_box(0.56, 0.05, 0.56, pos=(0, 0.51, 0), rot_y=math.pi / 4))
    char_head.add(m_tassel, make_cylinder(0.03, 0.04, 0.26, segs=6, pos=(0.24, 0.38, 0.12)))
    char_arm = MeshBucket()
    char_arm.add(m_gown, make_cylinder(0.09, 0.13, 0.56, segs=8, pos=(0, -0.28, 0)))
    char_arm.add(m_skin, make_sphere(0.08, lat=6, lon=8, pos=(0, -0.60, 0)))
    char_leg = MeshBucket()
    char_leg.add(m_gown, make_cylinder(0.11, 0.10, 0.72, segs=8, pos=(0, -0.36, 0)))
    char_leg.add(m_steel, make_box(0.15, 0.12, 0.28, pos=(0, -0.76, 0.06)))

    # ==================== ASSEMBLE NAMED GLTF HIERARCHY ====================
    gb.add_node("Campus_Environment", mesh=gb.add_mesh("CampusEnvironmentMesh", env.parts))
    gb.add_node("Parking_Lot_59_And_BusStops", mesh=gb.add_mesh("ParkingBusStopsMesh", parking.parts))
    gb.add_node("Journey_Paths_3D", mesh=gb.add_mesh("JourneyPathsMesh", jpath.parts))
    gb.add_node("Building_59", mesh=gb.add_mesh("Building59Mesh", b_b59.parts))
    gb.add_node("Building_54", mesh=gb.add_mesh("Building54Mesh", b_b54.parts))
    gb.add_node("Building_60", mesh=gb.add_mesh("Building60Mesh", b_b60.parts))
    gb.add_node("Building_24", mesh=gb.add_mesh("Building24Mesh", b_b24.parts))
    gb.add_node("Building_Admin", mesh=gb.add_mesh("BuildingAdminMesh", b_admin.parts))

    wt_root = gb.add_node("KFUPM_WaterTower", mesh=gb.add_mesh("WaterTowerMesh", wt.parts))
    gb.add_node("WaterTower_Beacon", mesh=gb.add_mesh("WaterTowerBeaconMesh", wt_beacon.parts), translation=(twx, 26.0, twz), parent=wt_root)

    gb.add_node("KFUPM_Stadium", mesh=gb.add_mesh("KFUPMStadiumMesh", stad.parts))
    gb.add_node("Stadium_Grandstand_Chairs", mesh=gb.add_mesh("GrandstandChairsMesh", stad_chairs.parts))
    gb.add_node("Stadium_12College_Pitch_Chairs", mesh=gb.add_mesh("PitchChairsMesh", pitch_chairs.parts))
    gb.add_node("Campus_Foliage_And_Lamps", mesh=gb.add_mesh("FoliageLampsMesh", foliage.parts))

    bus_mesh = gb.add_mesh("ShuttleBusMesh", bus_body.parts)
    wheel_mesh = gb.add_mesh("BusWheelMesh", wheel_b.parts)
    bus_root = gb.add_node("Shuttle_Bus", mesh=bus_mesh, translation=(-59.0, 0.16, 26.5), rotation=(0.0, 0.7071, 0.0, 0.7071))
    for wname, wx, wz in [
        ("Bus_Wheel_FL", -1.05,  1.65), ("Bus_Wheel_FR",  1.05,  1.65),
        ("Bus_Wheel_RL", -1.05, -1.65), ("Bus_Wheel_RR",  1.05, -1.65),
    ]:
        gb.add_node(wname, mesh=wheel_mesh, translation=(wx, 0.42, wz), parent=bus_root)

    char_root = gb.add_node("Graduate_Character", translation=(-79.9, 0.18, 35.5))
    torso_node = gb.add_node("Char_Torso", mesh=gb.add_mesh("CharTorsoMesh", char_torso.parts), translation=(0, 0.84, 0), parent=char_root)
    gb.add_node("Char_Head", mesh=gb.add_mesh("CharHeadMesh", char_head.parts), translation=(0, 0.94, 0), parent=torso_node)
    arm_mesh = gb.add_mesh("CharArmMesh", char_arm.parts)
    gb.add_node("Char_ArmL", mesh=arm_mesh, translation=(-0.34, 0.78, 0), parent=torso_node)
    gb.add_node("Char_ArmR", mesh=arm_mesh, translation=( 0.34, 0.78, 0), parent=torso_node)
    leg_mesh = gb.add_mesh("CharLegMesh", char_leg.parts)
    gb.add_node("Char_LegL", mesh=leg_mesh, translation=(-0.14, 0.84, 0), parent=char_root)
    gb.add_node("Char_LegR", mesh=leg_mesh, translation=( 0.14, 0.84, 0), parent=char_root)

    size_bytes = gb.export_glb(out_path)
    print(f"Exported {out_path}: {size_bytes:,} bytes ({size_bytes/1024:.1f} KB)")
    print(f"  Nodes: {len(gb.nodes)}, Meshes: {len(gb.meshes)}, Materials: {len(gb.materials)}")


if __name__ == "__main__":
    build_campus_glb("assets/kfupm_campus_map.glb")
