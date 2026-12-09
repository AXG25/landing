"""AXG25 worker cast as plush toys, rendered with Blender Cycles (real hair fur, studio light).

Needs Blender as a Python module (Python 3.11):
    python3.11 -m venv .bvenv && .bvenv/bin/pip install bpy
Run:
    .bvenv/bin/python scripts/characters/plush.py <out-dir> [name ...] [--samples N] [--size PX] [--feet-only]
Names: mafe jhon fernando yuli manuela jairo tuyo (portraits), hero (the group shot), cast (the group shot, one layer per figure).
Writes transparent PNGs plus <name>.feet.json (where each figure meets the floor, for the page's CSS
shadows; --feet-only skips the render); scripts/characters/pack.cjs turns them into the site's assets.
Blender axes: Z up, the camera looks along +Y, so a character's face points to -Y.
"""
import json
import math
import sys

import bpy  # noqa: I001  (bmesh and mathutils only load after bpy)
import bmesh
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Matrix, Vector


def rgb(h):
    h = h.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


PAL = {
    "sun": "#ffc81a",
    "tomato": "#f23d28",
    "cobalt": "#2f63f0",
    "mint": "#22d696",
    "lilac": "#b386f5",
    "tangerine": "#ff8420",
    "white": "#ffffff",
    "ink": "#0b0a0e",
    "felt": "#2b2d3a",
    "brown": "#4f2c1c",
    "grey": "#dcdde2",
    "capblue": "#1f4fe0",
    "pencil": "#ffc928",
    "pink": "#ff8fa3",
    "charcoal": "#666a78",
}

# ---------------------------------------------------------------- scene


def reset(size_x, size_y, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = "OPENIMAGEDENOISE"
    sc.cycles.max_bounces = 6
    sc.render.film_transparent = True
    sc.render.resolution_x, sc.render.resolution_y = size_x, size_y
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.view_settings.view_transform = "Khronos PBR Neutral"  # keeps the dyed colours saturated
    sc.view_settings.exposure = 0.35
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (1, 1, 1, 1)
    bg.inputs["Strength"].default_value = 0.4
    return sc


def aim(o, target, track="-Z"):
    o.rotation_euler = (Vector(target) - o.location).to_track_quat(track, "Y").to_euler()


def light(name, loc, size, power, color=(1, 1, 1), target=(0, 0, 1)):
    l = bpy.data.lights.new(name, "AREA")
    l.size, l.energy, l.color = size, power, color
    o = bpy.data.objects.new(name, l)
    bpy.context.collection.objects.link(o)
    o.location = loc
    aim(o, target)


def studio(c=Vector((0, 0, 1)), spread=1.0):
    light("key", c + Vector((-3.6, -4.6, 4.6)) * spread, 5 * spread, 1500 * spread**2, (1, 0.97, 0.93), c)
    light("fill", c + Vector((4.8, -3.4, 0.6)) * spread, 6 * spread, 160 * spread**2, (0.93, 0.95, 1), c)
    light("rim", c + Vector((2.6, 4.6, 3.6)) * spread, 3 * spread, 900 * spread**2, (1, 1, 1), c)


def camera(loc, target, lens=55):
    cam = bpy.data.cameras.new("cam")
    cam.lens = lens
    o = bpy.data.objects.new("cam", cam)
    bpy.context.collection.objects.link(o)
    o.location = loc
    aim(o, target)
    bpy.context.scene.camera = o


# ---------------------------------------------------------------- materials
_mats = {}
DETAIL = {"hair": 1.0}  # group shots show each figure smaller: fewer strands keep memory in bounds


def gloss(color, rough=0.05):
    key = ("g", color, rough)
    if key not in _mats:
        m = bpy.data.materials.new(f"gloss{len(_mats)}")
        m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*rgb(color), 1)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Coat Weight"].default_value = 1.0
        b.inputs["Coat Roughness"].default_value = 0.02
        _mats[key] = m
    return _mats[key]


def dyed(color):
    """Dyed fibre: hair BSDF in direct-colouring mode, a little darker at the root."""
    key = ("f", color)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(f"fur{len(_mats)}")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    info = nt.nodes.new("ShaderNodeHairInfo")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    base = Vector(rgb(color))
    ramp.color_ramp.elements[0].color = (*(base * 0.6), 1)
    ramp.color_ramp.elements[1].color = (*base, 1)
    ramp.color_ramp.elements[1].position = 0.75
    hair = nt.nodes.new("ShaderNodeBsdfPrincipled")
    hair.inputs["Roughness"].default_value = 0.65
    hair.inputs["Sheen Weight"].default_value = 0.6
    hair.inputs["Sheen Roughness"].default_value = 0.4
    hair.inputs["Specular IOR Level"].default_value = 0.35
    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")  # the body seen between fibres
    diff.inputs["Color"].default_value = (*(base * 0.6), 1)
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(info.outputs["Intercept"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], hair.inputs["Base Color"])
    nt.links.new(info.outputs["Is Strand"], mix.inputs["Fac"])
    nt.links.new(diff.outputs[0], mix.inputs[1])
    nt.links.new(hair.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    _mats[key] = m
    return m


# ---------------------------------------------------------------- geometry


def link(o, parent=None):
    bpy.context.collection.objects.link(o)
    o.parent = parent
    return o


def bake(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    old, o.data = o.data, me
    bpy.data.meshes.remove(old)
    for p in me.polygons:
        p.use_smooth = True


def blob(name, elements, parent, voxel=0.018, loc=(0, 0, 0), rot=(0, 0, 0)):
    """Metaball elements (type, co, radius, size xyz) -> one smooth remeshed mesh, baked at loc/rot."""
    mb = bpy.data.metaballs.new(name)
    mb.resolution = mb.render_resolution = 0.03
    mb.threshold = 0.6
    for t, co, r, *sz in elements:
        e = mb.elements.new(type=t)
        e.co, e.radius = co, r
        if sz:
            e.size_x, e.size_y, e.size_z = (*sz, *sz[-1:] * 2)[:3]
    mo = link(bpy.data.objects.new(name + "_mb", mb))
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(mo.evaluated_get(dg))
    bpy.data.objects.remove(mo)
    o = link(bpy.data.objects.new(name, me), parent)
    rm = o.modifiers.new("remesh", "REMESH")
    rm.mode, rm.voxel_size = "VOXEL", voxel
    sm = o.modifiers.new("smooth", "CORRECTIVE_SMOOTH")
    sm.iterations, sm.use_only_smooth = 12, True
    bake(o)
    o.data.transform(Matrix.LocRotScale(Vector(loc), Euler(rot), None))
    return o


def mesh_obj(name, bm, parent, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), subsurf=0):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = link(bpy.data.objects.new(name, me), parent)
    o.location, o.rotation_euler, o.scale = loc, rot, scale
    if subsurf:
        s = o.modifiers.new("ss", "SUBSURF")
        s.levels = s.render_levels = subsurf
    return o


def sphere(name, parent, r=1.0, cut=None, **kw):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=r)
    if cut is not None:  # keep only the part above z = cut
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, cut), plane_no=(0, 0, 1), clear_inner=True)
    return mesh_obj(name, bm, parent, **kw)


def cord(name, parent, pts, r, **kw):
    """A round tube along a polyline in the object's XZ plane (front = -Y), with round ends."""
    bm = bmesh.new()
    m = 16
    rings = []
    for i, p in enumerate(pts):
        p = Vector(p)
        t = (Vector(pts[min(i + 1, len(pts) - 1)]) - Vector(pts[max(i - 1, 0)])).normalized()
        side = t.cross(Vector((0, 1, 0))).normalized()
        rings.append([bm.verts.new(p + r * (math.cos(b) * side + math.sin(b) * Vector((0, 1, 0)))) for b in (2 * math.pi * j / m for j in range(m))])
    for a, b in zip(rings, rings[1:]):
        for j in range(m):
            bm.faces.new((a[j], a[(j + 1) % m], b[(j + 1) % m], b[j]))
    for ring, p in ((rings[0], pts[0]), (rings[-1], pts[-1])):
        c = bm.verts.new(Vector(p))
        for j in range(m):
            bm.faces.new((ring[j], ring[(j + 1) % m], c))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return mesh_obj(name, bm, parent, subsurf=1, **kw)


def arc_pts(R, a0, a1, n=24, cx=0.0, cz=0.0):
    return [(cx + R * math.cos(a0 + (a1 - a0) * i / n), 0, cz + R * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]


def crown(name, src, parent, cut, grow=(1.08, 1.08, 1.2)):
    """The part of src above z = cut, puffed out from its vertical axis: a hat that fits the head it sits on."""
    bm = bmesh.new()
    bm.from_mesh(src.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, cut), plane_no=(0, 0, 1), clear_inner=True)
    for v in bm.verts:
        v.co = Vector((v.co.x * grow[0], v.co.y * grow[1], cut + (v.co.z - cut) * grow[2]))
    return mesh_obj(name, bm, parent)


def cyl(name, parent, r1, r2, d, **kw):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=r1, radius2=r2, depth=d)
    return mesh_obj(name, bm, parent, **kw)


def give(o, m):
    o.data.materials.clear()
    o.data.materials.append(m)
    return o


def fur(o, color, length=0.024, density=1.0, children=90, radius=0.0026, bare=(), curl=0.0, clump=0.0, seed=0):
    """Particle hair over a mesh; `bare` = [(point, radius)] spots left hairless (eyes etc)."""
    mat = dyed(color)
    give(o, mat)
    area = sum(p.area for p in o.data.polygons) * max(o.scale) ** 2
    if bare:
        vg = o.vertex_groups.new(name="fur")
        for v in o.data.vertices:
            w = 1.0
            for p, r in bare:
                d = (o.matrix_world @ v.co - Vector(p)).length
                w = min(w, max(0.0, min(1.0, (d - r) / (r * 0.35))))
            vg.add([v.index], w, "REPLACE")
    o.modifiers.new("fur", "PARTICLE_SYSTEM")
    ps = o.particle_systems[-1]
    ps.seed = seed  # another seed moves a parting that lands somewhere ugly
    if bare:
        ps.vertex_group_density = ps.vertex_group_length = "fur"
    s = ps.settings
    s.type = "HAIR"
    s.count = max(400, int(1250 * area * density * DETAIL["hair"]))
    s.emit_from = "FACE"
    s.use_even_distribution = True
    s.use_advanced_hair = True
    s.normal_factor = length  # with advanced hair, emission speed along the normal is the hair length
    s.factor_random = length * 0.12
    s.hair_step, s.display_step, s.render_step = 5, 2, 4
    s.child_type = "INTERPOLATED"
    s.child_percent = 2
    s.rendered_child_count = max(8, int(children * DETAIL["hair"]))
    s.child_radius = 0.06
    s.clump_factor = clump
    s.roughness_1, s.roughness_1_size, s.roughness_2, s.roughness_endpoint = 0.003, 0.3, 0.004, 0.002
    if curl:
        s.kink, s.kink_amplitude, s.kink_frequency = "CURL", curl, 3
    s.root_radius, s.tip_radius, s.radius_scale = 1.0, 0.15, radius
    s.material_slot = mat.name
    return o


def felt(o, color, **kw):
    return fur(o, color, **{"length": 0.012, "children": 50, "radius": 0.002, "density": 3.0, **kw})


# ---------------------------------------------------------------- placement


def hit(o, origin, direction):
    o.data.update()
    ok, loc, nrm, _ = o.ray_cast(Vector(origin), Vector(direction).normalized())
    if not ok:
        raise RuntimeError(f"missed {o.name} from {origin}")
    return loc, nrm.normalized()


def front(o, x, z):
    return hit(o, (x, -6, z), (0, 1, 0))


def top(o, x=0.0, y=0.0):
    return hit(o, (x, y, 8), (0, 0, -1))


def facing(n, lean=0.35):
    """Rotation that turns a feature built in the XZ plane (front = -Y) to face along n, kept mostly upright."""
    n = n.lerp(Vector((0, -1, 0)), lean).normalized()
    return (-n).to_track_quat("Y", "Z").to_euler()


def bead(name, parent, p, n, r=0.1):
    return give(sphere(name, parent, r=r, loc=p + n * r * 0.2, rot=facing(n), scale=(1, 0.6, 1.18)), gloss(PAL["ink"]))


def closed(name, parent, p, n, r=0.1, up=True, tilt=0.0, out=0.045):
    """Closed eye: an arc of glossy cord, ∩ (smiling) or ‿ (sleepy)."""
    a0, a1 = (0.12 * math.pi, 0.88 * math.pi) if up else (1.12 * math.pi, 1.88 * math.pi)
    o = cord(name, parent, arc_pts(r, a0 + tilt, a1 + tilt, cz=-r * 0.4 if up else r * 0.4), r * 0.27, loc=p + n * out, rot=facing(n))
    return give(o, gloss(PAL["ink"]))


def lash(name, parent, p, n, side, r=0.1):
    pts = [(side * r * 0.75, 0, r * 0.75), (side * r * 1.15, 0, r * 1.05)]
    pts2 = [(side * r * 0.95, 0, r * 0.45), (side * r * 1.4, 0, r * 0.62)]
    for i, q in enumerate((pts, pts2)):
        give(cord(f"{name}{i}", parent, q, r * 0.11, loc=p + n * 0.045, rot=facing(n)), gloss(PAL["ink"]))


def lobe(name, parent, p, n, size, roll=0.0, color=PAL["brown"], out=0.055):
    """Flattened felt ellipsoid lying on the surface (brows, mustache lobes).
    roll > 0 turns it clockwise as the camera sees it, so brows with roll = side * k lift their inner ends."""
    o = sphere(name, parent, r=1.0, loc=p + n * out, rot=facing(n), scale=size)
    o.rotation_euler.rotate_axis("Y", roll)
    return felt(o, color)


# ---------------------------------------------------------------- the cast
# each builder makes the character around the origin, standing on z=0, face to -Y


def eye_pair(body, x, z):
    return [front(body, s * x, z) for s in (-1, 1)]


def mafe(root):
    body = blob("mafe", [("BALL", (0, 0, 1.05), 1.18)], root)
    eyes = eye_pair(body, 0.32, 1.18)
    # brown hair cap tilted back, then a ponytail with a tomato scrunchie hanging on the right
    cap = sphere("mafe_hair", root, r=1.0, cut=0.42, loc=(0, 0.12, 1.05), rot=(-0.5, 0.1, 0), scale=(0.99, 0.97, 0.99))
    felt(cap, PAL["brown"], length=0.02)
    tail = blob("mafe_tail", [("BALL", (0, 0, 0), 0.42), ("BALL", (0, 0, -0.42), 0.36), ("BALL", (0, 0, -0.74), 0.22)], root, loc=(0.78, 0.38, 1.62), rot=(0.25, 0, 0.55))
    felt(tail, PAL["brown"], length=0.022)
    ring = cord("mafe_scrunchie", root, arc_pts(0.13, 0, 2 * math.pi, 32), 0.06, loc=(0.74, 0.36, 1.66), rot=(math.pi / 2 + 0.25, 0, 0.55))
    felt(ring, PAL["tomato"])
    fur(body, PAL["sun"], bare=[(p, 0.085) for p, _ in eyes])
    for i, (p, n) in enumerate(eyes):
        bead(f"mafe_eye{i}", root, p, n, 0.11)
        lash(f"mafe_lash{i}", root, p, n, -1 if i == 0 else 1, 0.12)


def jhon(root):
    body = blob("jhon", [("CUBE", (0, 0, 0.95), 0.75, 0.42, 0.32, 0.36)], root)
    eyes = eye_pair(body, 0.33, 1.1)
    t, _ = top(body)
    # bare under the cap so no red pile pokes through the felt; the wink sits on fur (a bare disc behind it reads as a hole)
    fur(body, PAL["tomato"], bare=[(eyes[1][0], 0.085), (eyes[0][0], 0.05), (t, 0.75)])
    closed("jhon_wink", root, *eyes[0], 0.11, up=True, out=0.08)
    bead("jhon_eye", root, *eyes[1], 0.11)
    for i, s in enumerate((-1, 1)):
        p, n = front(body, s * 0.34, 1.29 + (0.07 if s < 0 else 0))
        lobe(f"jhon_brow{i}", root, p, n, (0.14, 0.06, 0.05), roll=-0.25 if s < 0 else 0.08, color=PAL["ink"])
    # a cap that fits the block head, visor forward and turned a little to his left
    cut = t.z - 0.26
    cap = crown("jhon_cap", body, root, cut)
    felt(cap, PAL["capblue"], length=0.016)
    yaw = 0.6
    d = Vector((math.sin(yaw), -math.cos(yaw), 0))
    rim, _ = hit(body, Vector((0, 0, cut + 0.05)) + d * 6, -d)
    visor = cyl("jhon_visor", root, 0.56, 0.56, 0.045, loc=rim + d * 0.08, rot=(0.16, 0, yaw), scale=(1.2, 1, 1), subsurf=1)
    felt(visor, PAL["capblue"], length=0.008)
    button = sphere("jhon_button", root, r=0.075, loc=(0, 0, cut + (t.z - cut) * 1.2 + 0.03))
    felt(button, PAL["capblue"])


def fernando(root):
    body = blob("fernando", [("BALL", (0, 0, 0.9), 1.05), ("BALL", (0, 0, 1.62), 0.86)], root)
    eyes = eye_pair(body, 0.27, 1.62)
    stache = [front(body, s * 0.15, 1.3) for s in (-1, 1)]
    brows = [front(body, s * 0.28, 1.92) for s in (-1, 1)]
    fur(body, PAL["cobalt"], bare=[(p, 0.1) for p, _ in eyes])
    for i, (p, n) in enumerate(eyes):
        bead(f"fernando_eye{i}", root, p, n, 0.095)
    # glasses: one rigid frame floating in front of the face
    y = min(p.y for p, _ in eyes) - 0.12
    z = eyes[0][0].z
    ink = gloss(PAL["ink"], 0.04)
    for i, s in enumerate((-1, 1)):
        give(cord(f"rim{i}", root, arc_pts(0.22, 0, 2 * math.pi, 48), 0.03, loc=(s * 0.27, y, z)), ink)
    give(cord("bridge", root, arc_pts(0.07, 0.15 * math.pi, 0.85 * math.pi, 12), 0.025, loc=(0, y, z + 0.02)), ink)
    for i, s in enumerate((-1, 1)):
        # temples start at the rim's outer edge and run back into the fur, like glasses that are worn
        d = Vector((-s * 0.3, 1, 0)).normalized()  # angled in: the head is wider than the frame
        hinge = Vector((s * 0.49, y, z + 0.02))
        arm = cyl(f"arm{i}", root, 0.02, 0.02, 0.5, loc=hinge + d * 0.25, rot=d.to_track_quat("Z", "Y").to_euler())
        give(arm, ink)
        p, n = brows[i]
        lobe(f"fernando_brow{i}", root, p, n, (0.19, 0.08, 0.08), roll=s * 0.2, color=PAL["grey"])
        p, n = stache[i]
        lobe(f"fernando_stache{i}", root, p, n, (0.24, 0.1, 0.11), roll=s * -0.25, color=PAL["grey"])


def yuli(root):
    body = blob("yuli", [("BALL", (0, 0, 1.02), 1.15)], root)
    eyes = eye_pair(body, 0.32, 1.1)
    browL, browR = front(body, -0.33, 1.38), front(body, 0.33, 1.46)
    fur(body, PAL["mint"], bare=[(p, 0.085) for p, _ in eyes])
    for i, (p, n) in enumerate(eyes):
        bead(f"yuli_eye{i}", root, p, n, 0.11)
    lobe("yuli_browL", root, *browL, (0.13, 0.055, 0.05), roll=0.05, color=PAL["ink"])
    lobe("yuli_browR", root, *browR, (0.13, 0.055, 0.05), roll=0.3, color=PAL["ink"])
    # curls: a cloud of small balls over the crown, felted as one piece
    balls = []
    for i in range(34):
        yN = 1 - (i / 34) * 0.9
        if yN < 0.42:
            continue
        rr = math.sqrt(1 - yN * yN)
        a = i * 2.39996
        x, y = math.cos(a) * rr * 0.98, math.sin(a) * rr * 0.98
        if y < -0.45 and yN < 0.7:  # keep the forehead clear
            continue
        balls.append(("BALL", (x, y, 1.02 + yN * 1.0), 0.33))
    curls = blob("yuli_curls", balls, root)
    felt(curls, PAL["brown"], length=0.03, curl=0.02)
    # headset: band over the curls, felt ear cups, a boom mic to the mouth
    ink = gloss(PAL["felt"], 0.25)
    give(cord("band", root, arc_pts(1.24, 0.05 * math.pi, 0.95 * math.pi, 40), 0.05, loc=(0, 0.05, 1.12)), ink)
    for i, s in enumerate((-1, 1)):
        cup = cyl(f"cup{i}", root, 0.26, 0.26, 0.2, loc=(s * 1.18, 0.05, 1.1), rot=(0, math.pi / 2, 0), subsurf=2)
        felt(cup, PAL["felt"])
    give(cord("boom", root, [(-1.2, -0.1, 1.0), (-1.05, -0.55, 0.78), (-0.6, -0.95, 0.68), (-0.36, -1.05, 0.68)], 0.03), ink)
    mic = sphere("mic", root, r=0.1, loc=(-0.3, -1.06, 0.68))
    felt(mic, PAL["felt"])


def manuela(root):
    body = blob("manuela", [("BALL", (0, 0, 0.95), 1.12), ("BALL", (0, 0, 1.62), 0.72)], root)
    eyes = eye_pair(body, 0.3, 1.2)
    mark = front(body, 0.42, 0.9)
    fur(body, PAL["lilac"], bare=[(p - Vector((0, 0, 0.03)), 0.1) for p, _ in eyes] + [(mark[0], 0.03)])
    for i, (p, n) in enumerate(eyes):
        closed(f"manuela_eye{i}", root, p, n, 0.11, up=False)
    bead("manuela_mark", root, *mark, 0.035)
    t, _ = top(body)
    beret = sphere("beret", root, r=1.0, loc=(0.14, 0.05, t.z - 0.02), rot=(0.1, 0.3, 0), scale=(0.8, 0.76, 0.21))
    felt(beret, PAL["felt"])
    stem = cyl("stem", root, 0.035, 0.03, 0.12, loc=(0.2, 0.05, t.z + 0.21), rot=(0.1, 0.3, 0))
    felt(stem, PAL["felt"])


def jairo(root):
    body = blob("jairo", [("CAPSULE", (0, 0, 0.98), 1.0, 0.42)], root)
    eyes = eye_pair(body, 0.36, 1.25)
    brows = [front(body, s * 0.38, 1.47) for s in (-1, 1)]
    stache = [front(body, s * 0.2, 0.95) for s in (-1, 1)]
    fur(body, PAL["tangerine"], bare=[(p, 0.1) for p, _ in eyes])
    for i, (p, n) in enumerate(eyes):
        bead(f"jairo_eye{i}", root, p, n, 0.1)
    for i, s in enumerate((-1, 1)):
        lobe(f"jairo_brow{i}", root, *brows[i], (0.22, 0.09, 0.09), roll=s * 0.12, color=PAL["grey"])
        lobe(f"jairo_stache{i}", root, *stache[i], (0.24, 0.09, 0.1), roll=s * -0.3, color="#7a4a2c", out=0.05)
        p, n = stache[i]
        tip = sphere(f"jairo_tip{i}", root, r=0.07, loc=p + n * 0.06 + Vector((s * 0.22, 0, 0.09)))
        felt(tip, "#7a4a2c")
    # pencil leaning on the right shoulder, resting on the fur, sharpened point out past the side
    t, n = hit(body, (6.42, -0.25, 6.98), (-1, 0, -1))
    u = Vector((1, 0, -0.7))  # toward the point: down the side
    u = (u - n * u.dot(n)).normalized()  # along the surface
    c = t + n * 0.11  # on top of the pile, not under it
    rot = u.to_track_quat("Z", "Y").to_euler()
    give(cyl("pencil", root, 0.055, 0.055, 0.7, loc=c, rot=rot), gloss(PAL["pencil"], 0.2))
    give(cyl("eraser", root, 0.057, 0.057, 0.09, loc=c - u * 0.395, rot=rot), gloss(PAL["pink"], 0.4))
    give(cyl("lead", root, 0.055, 0.0, 0.13, loc=c + u * 0.415, rot=rot), gloss("#f1d2a8", 0.5))
    give(cyl("graphite", root, 0.017, 0.0, 0.04, loc=c + u * 0.462, rot=rot), gloss(PAL["ink"], 0.3))


def tuyo(root):
    body = blob("tuyo", [("CUBE", (0, 0, 0.95), 0.72, 0.36, 0.3, 0.34)], root)
    eyes = eye_pair(body, 0.3, 1.15)
    # the plus stands on top like a toy's tag: on the face it reads as a mouth or a patch
    t, _ = top(body, 0, -0.28)  # toward the front edge, or the top's far side hides it
    # dark grey so it stands off the pale page (the fur shader darkens it further at the roots)
    fur(body, PAL["charcoal"], bare=[(p, 0.08) for p, _ in eyes] + [(t, 0.1)], seed=7)
    for i, (p, n) in enumerate(eyes):
        bead(f"tuyo_eye{i}", root, p, n, 0.11)
    for i, (sx, sz) in enumerate(((0.46, 0.15), (0.15, 0.46))):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        o = mesh_obj(f"plus{i}", bm, root, loc=t + Vector((0, 0, 0.22)), rot=(0, 0.18, 0), scale=(sx, 0.14, sz))
        b = o.modifiers.new("bevel", "BEVEL")
        b.width, b.segments = 0.035, 4
        b.use_clamp_overlap = False
        give(o, gloss(PAL["sun"], 0.12))  # sun pops on charcoal; never tomato on white (the Red Cross emblem)


CAST = {"mafe": mafe, "jhon": jhon, "fernando": fernando, "yuli": yuli, "manuela": manuela, "jairo": jairo, "tuyo": tuyo}
TURN = {"mafe": -16, "jhon": 14, "fernando": -12, "yuli": 16, "manuela": -14, "jairo": 12, "tuyo": -10}


def place(name, loc=(0, 0, 0), turn=None, scale=1.0):
    root = link(bpy.data.objects.new(name, None))
    CAST[name](root)
    root.location = loc
    root.rotation_euler = (0, 0, math.radians(TURN[name] if turn is None else turn))
    root.scale = (scale,) * 3
    return root


# ---------------------------------------------------------------- shots


def portrait(name, out, size, samples):
    reset(size, size, samples)
    place(name)
    studio()
    camera((0.6, -6.0, 2.0), (0, 0, 1.2), lens=55)
    render(f"{out}/{name}.png")


# the hero group: three behind and higher, three in front, all turned a little toward the middle
HERO = [("mafe", (-2.15, 0.7, 1.75), 18), ("fernando", (0.05, 1.0, 1.6), 0), ("manuela", (2.2, 0.7, 1.75), -18),
        ("yuli", (-2.2, -0.5, 0.0), 14), ("jhon", (0.0, -0.9, -0.15), -4), ("jairo", (2.3, -0.45, 0.05), -14)]


def hero_scene(size, samples):
    reset(size, size, samples)
    DETAIL["hair"] = 0.45
    roots = [place(n, loc, turn) for n, loc, turn in HERO]
    target = Vector((0.05, 0, 1.8))
    studio(target, 1.5)
    camera((0.1, -13.5, 2.8), target, 56)
    return roots


def hero(out, size, samples):
    hero_scene(size, samples)
    render(f"{out}/hero.png")


# the hero group as one transparent layer per figure (same camera and light), so the site can float each on its own beat
def cast(out, size, samples):
    roots = hero_scene(size, samples)
    for root in roots:
        for r in roots:
            for o in [r, *r.children_recursive]:
                o.hide_render = r is not root
        render(f"{out}/cast-{root.name}.png")


SHOTS = {"hero": hero, "cast": cast}


def feet():
    """Per figure: [x, y, width] of where its body meets the floor, as fractions of the frame (y from the top)."""
    sc = bpy.context.scene
    bpy.context.view_layer.update()
    out = {}
    for root in (o for o in sc.objects if o.type == "EMPTY" and o.parent is None):
        meshes = [o for o in root.children_recursive if o.type == "MESH"]
        z = min((o.matrix_world @ Vector(c)).z for o in meshes for c in o.bound_box)
        body = next(o for o in meshes if o.name.split(".")[0] == root.name)  # the body blob shares the figure's name
        xs = [(body.matrix_world @ Vector(c)).x for c in body.bound_box]
        at = lambda x: world_to_camera_view(sc, sc.camera, Vector((x, root.location.y, z)))
        c, a, b = at(root.location.x), at(min(xs)), at(max(xs))
        out[root.name] = [round(c.x, 4), round(1 - c.y, 4), round(b.x - a.x, 4)]
    return out


def render(path):
    with open(path[:-4] + ".feet.json", "w") as f:
        json.dump(feet(), f)
    if FEET_ONLY:
        print("feet", path, flush=True)
        return
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("rendered", path, flush=True)


if __name__ == "__main__":
    args = sys.argv[1:]
    opt = lambda k, d: int(args[args.index(k) + 1]) if k in args else d
    samples, size = opt("--samples", 128), opt("--size", 1000)
    FEET_ONLY = "--feet-only" in args
    pos = [a for i, a in enumerate(args) if not a.startswith("--") and not (i and args[i - 1] in ("--samples", "--size"))]
    out, names = pos[0], pos[1:] or [*CAST, *SHOTS]
    for n in names:
        _mats.clear()
        SHOTS[n](out, size, samples) if n in SHOTS else portrait(n, out, size, samples)
