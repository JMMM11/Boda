# Renderiza las texturas realistas de la invitación con Blender (gratis).
# Uso (desde la carpeta del proyecto):
#   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup -P tools/render_texturas.py
# Genera en public/texturas/: papel.jpg, cinta.png y lazo.png
# Agrega  -- --solo-satin  al final para renderizar solo la cinta y el lazo.

import bpy, bmesh, math, os, random
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public', 'texturas')
os.makedirs(OUT, exist_ok=True)
random.seed(7)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 96
    sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'None'
    world = bpy.data.worlds.new('W')
    sc.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
    world.node_tree.nodes['Background'].inputs[1].default_value = 0.22
    return sc


def setinput(node, names, value):
    for n in names:
        if n in node.inputs:
            node.inputs[n].default_value = value
            return


def ortho_cam(sc, scale, loc=(0, 0, 5), rot=(0, 0, 0)):
    cam = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam'))
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = scale
    cam.location = loc
    cam.rotation_euler = rot
    sc.collection.objects.link(cam)
    sc.camera = cam


def light(sc, kind, loc, rot, energy, size=None):
    ld = bpy.data.lights.new(kind, kind)
    ld.energy = energy
    if size and kind == 'AREA':
        ld.size = size
    if kind == 'SUN':
        ld.angle = math.radians(3)
    ob = bpy.data.objects.new(kind, ld)
    ob.location = loc
    ob.rotation_euler = [math.radians(a) for a in rot]
    sc.collection.objects.link(ob)


def satin():
    m = bpy.data.materials.new('Satin')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    setinput(b, ['Base Color'], (0.78, 0.76, 0.82, 1))
    setinput(b, ['Roughness'], 0.28)
    setinput(b, ['Anisotropic'], 0.75)
    setinput(b, ['Specular IOR Level', 'Specular'], 0.65)
    setinput(b, ['Sheen Weight', 'Sheen'], 0.6)
    setinput(b, ['Sheen Tint'], (1, 1, 1, 1))
    # hilos finos del tejido
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (900, 6, 1)
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 1.0
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.08
    nt.links.new(tc.outputs['UV'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
    nt.links.new(nz.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m


def ribbon_mesh(name, pts, width, roll=None, steps_w=6):
    """Cinta a lo largo de una curva 3D; el ancho va en el plano XY."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new()
    rows = []
    n = len(pts)
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        side = Vector((-t.y, t.x, 0)).normalized()
        if side.length == 0:
            side = Vector((1, 0, 0))
        up = t.cross(side).normalized()
        a = roll(i / (n - 1)) if roll else 0
        d = side * math.cos(a) + up * math.sin(a)
        row = []
        for j in range(steps_w + 1):
            s = j / steps_w - 0.5
            cup = 0.06 * width * (1 - (2 * s) ** 2)  # la cinta se curva un poco
            row.append(bm.verts.new(p + d * (s * width) + up * cup))
        rows.append(row)
    for i in range(n - 1):
        for j in range(steps_w):
            f = bm.faces.new((rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]))
            for k, l in enumerate(f.loops):
                ii = i + (1 if k in (2, 3) else 0)
                jj = j + (1 if k in (1, 2) else 0)
                l[uv_layer].uv = (ii / (n - 1), jj / steps_w)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    for poly in me.polygons:
        poly.use_smooth = True
    sol = ob.modifiers.new('grosor', 'SOLIDIFY')
    sol.thickness = 0.008
    sub = ob.modifiers.new('suave', 'SUBSURF')
    sub.levels = 1
    sub.render_levels = 2
    return ob


# ── 1. Papel con fibras ───────────────────────────────────────
def render_papel():
    sc = reset()
    bpy.ops.mesh.primitive_plane_add(size=2)
    pl = bpy.context.active_object
    m = bpy.data.materials.new('Papel')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    setinput(b, ['Roughness'], 0.85)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    # fibras largas
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (14, 2.2, 14)
    mp.inputs['Rotation'].default_value = (0, 0, math.radians(18))
    fib = nt.nodes.new('ShaderNodeTexNoise')
    fib.inputs['Scale'].default_value = 9
    fib.inputs['Detail'].default_value = 14
    setinput(fib, ['Roughness'], 0.62)
    # grano fino
    grain = nt.nodes.new('ShaderNodeTexNoise')
    grain.inputs['Scale'].default_value = 260
    grain.inputs['Detail'].default_value = 6
    # manchas suaves
    blot = nt.nodes.new('ShaderNodeTexNoise')
    blot.inputs['Scale'].default_value = 3
    mix = nt.nodes.new('ShaderNodeMath'); mix.operation = 'ADD'
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 0.35
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.35
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (0.90, 0.88, 0.88, 1)
    ramp.color_ramp.elements[1].color = (0.99, 0.985, 0.98, 1)
    nt.links.new(tc.outputs['Generated'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], fib.inputs['Vector'])
    nt.links.new(tc.outputs['Generated'], grain.inputs['Vector'])
    nt.links.new(tc.outputs['Generated'], blot.inputs['Vector'])
    nt.links.new(grain.outputs['Fac'], mul.inputs[0])
    nt.links.new(fib.outputs['Fac'], mix.inputs[0])
    nt.links.new(mul.outputs[0], mix.inputs[1])
    nt.links.new(mix.outputs[0], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    nt.links.new(blot.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    pl.data.materials.append(m)
    ortho_cam(sc, 2)
    light(sc, 'SUN', (0, 0, 3), (72, 0, 35), 3.2)  # luz rasante: resalta el relieve
    sc.render.resolution_x = sc.render.resolution_y = 1024
    sc.render.image_settings.file_format = 'JPEG'
    sc.render.image_settings.quality = 86
    sc.render.filepath = os.path.join(OUT, 'papel.jpg')
    bpy.ops.render.render(write_still=True)


# ── 2. Cinta de satín recta ───────────────────────────────────
def render_cinta():
    sc = reset()
    pts = []
    for i in range(240):
        x = -4 + 8 * i / 239
        z = 0.012 * math.sin(x * 2.1) + 0.006 * math.sin(x * 7.3 + 1)
        pts.append(Vector((x, 0, z)))
    ob = ribbon_mesh('Cinta', pts, 0.5, roll=lambda t: 0.04 * math.sin(t * 20), steps_w=10)
    ob.data.materials.append(satin())
    ortho_cam(sc, 8)
    light(sc, 'AREA', (0, -1.2, 2.2), (35, 0, 0), 45, size=6)
    light(sc, 'SUN', (0, 0, 3), (25, 0, 90), 0.35)
    sc.render.film_transparent = True
    sc.render.resolution_x, sc.render.resolution_y = 2400, 150
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.filepath = os.path.join(OUT, 'cinta.png')
    bpy.ops.render.render(write_still=True)


# ── 3. Moño (lazo) en 3D ──────────────────────────────────────
def render_lazo():
    sc = reset()
    mat = satin()
    W = 0.34

    def loop(sign):
        pts = []
        N = 120
        for i in range(N):
            t = i / (N - 1)
            x = sign * 1.15 * math.sin(math.pi * t) ** 0.9
            y = 0.42 * math.sin(2 * math.pi * t) + 0.08 * math.sin(math.pi * t)
            z = 0.16 * math.sin(math.pi * t) + 0.07 * math.sin(2 * math.pi * t)
            pts.append(Vector((x, y, z)))
        return ribbon_mesh('Lazo', pts, W, roll=lambda t: sign * 0.55 * math.sin(math.pi * t))

    def tail(sign):
        pts = []
        N = 80
        for i in range(N):
            t = i / (N - 1)
            x = sign * (0.05 + 0.55 * t + 0.08 * math.sin(t * 5))
            y = -0.05 - 1.25 * t
            z = 0.05 * math.sin(t * 6) + 0.02
            pts.append(Vector((x, y, z)))
        return ribbon_mesh('Cola', pts, W * 0.95, roll=lambda t: sign * 0.35 * math.sin(t * 4))

    for o in (loop(1), loop(-1), tail(1), tail(-1)):
        o.data.materials.append(mat)
    # nudo central
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(0, 0, 0.18))
    k = bpy.context.active_object
    k.scale = (0.2, 0.21, 0.11)
    bpy.ops.object.shade_smooth()
    k.data.materials.append(mat)

    ortho_cam(sc, 3.2, loc=(0, -0.35, 5))
    light(sc, 'AREA', (-1.5, 1.5, 3), (-30, -30, 0), 70, size=2.5)
    light(sc, 'AREA', (2, -2, 2), (50, 30, 0), 18, size=3)
    sc.render.film_transparent = True
    sc.render.resolution_x, sc.render.resolution_y = 900, 900
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.filepath = os.path.join(OUT, 'lazo.png')
    bpy.ops.render.render(write_still=True)


import sys
if '--solo-satin' not in sys.argv:
    render_papel()
render_cinta()
render_lazo()
print('LISTO', OUT)
