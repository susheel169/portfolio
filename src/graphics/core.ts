// A single indexed mesh. Each strip follows a machined profile between two radii.
// The four extra attributes hold the surface finish, atlas coordinates and local occlusion.
const tau = 2 * Math.PI
type Point = [number, number, number]
function makeMesh(small: boolean) {
  const vertices: number[] = [],
    elements: number[] = []
  const resolution = small ? 112 : 176
  const samples: Point[] = []
  function v(p: Point, n: Point, finish: number, u: number, w: number, ao = 1) {
    const index = vertices.length / 12
    vertices.push(...p, ...n, finish, u, w, ao, 0, 0)
    return index
  }
  function join(a: number, b: number, c: number, d: number) {
    elements.push(a, b, c, c, b, d)
  }
  // Coaxial arc sections, with actual chamfers, side walls and end caps.
  function arc(
    lo: number,
    hi: number,
    base: number,
    top: number,
    finish: number,
    bevel: number,
    start = 0,
    end = tau,
  ) {
    const count = Math.max(2, Math.ceil(((end - start) * resolution) / tau))
    const b = Math.min(bevel, (top - base) * 0.42, (hi - lo) * 0.4)
    const profile = [
      [lo, base + b],
      [lo + b, base],
      [hi - b, base],
      [hi, base + b],
      [hi, top - b],
      [hi - b, top],
      [lo + b, top],
      [lo, top - b],
    ]
    for (let k = 0; k < 8; k++) {
      const [r, z] = profile[k],
        [R, Z] = profile[(k + 1) % 8]
      const h = Math.hypot(r - R, z - Z)
      if (!h) continue
      for (let j = 0; j <= count; j++) {
        const t = start + ((end - start) * j) / count,
          c = Math.cos(t),
          s = Math.sin(t)
        const normal: Point = [(c * (Z - z)) / h, (s * (Z - z)) / h, (r - R) / h]
        const m = k % 2 === 0 && finish < 2 ? 1 : finish
        const i = v([r * c, r * s, z], normal, m, j / count, 0, k === 3 ? 0.62 : 1)
        v([R * c, R * s, Z], normal, m, j / count, 1, k === 7 ? 0.6 : 1)
        if (j) join(i - 2, i - 1, i, i + 1)
      }
    }
    if (end - start < tau - 0.001)
      for (const t of [start, end]) {
        const c = Math.cos(t),
          s = Math.sin(t),
          sign = t === start ? -1 : 1
        const n: Point = [-s * sign, c * sign, 0]
        const i = v(
          [((hi + lo) * c) / 2, ((hi + lo) * s) / 2, (top + base) / 2],
          n,
          finish,
          0.5,
          0.5,
        )
        for (const [r, z] of profile)
          v([r * c, r * s, z], n, finish, (r - lo) / (hi - lo), (z - base) / (top - base))
        for (let j = 0; j < 8; j++) elements.push(i, i + 1 + j, i + 1 + ((j + 1) % 8))
      }
  }
  function plate(radius: number, base: number, top: number, finish: number, b: number) {
    // Cut-corner die, inlaid lid and stacked interposer.
    const q = radius * 0.78
    const corners = [
      [radius, q],
      [q, radius],
      [-q, radius],
      [-radius, q],
      [-radius, -q],
      [-q, -radius],
      [q, -radius],
      [radius, -q],
    ]
    samples.length = 0
    for (let i = 0; i < 8; i++) {
      const [x, y] = corners[i],
        [X, Y] = corners[(i + 1) % 8]
      const length = Math.hypot(y - Y, x - X)
      const n: Point = [(Y - y) / length, (x - X) / length, 0]
      const j = v([x, y, base], n, finish, 0, 0, 0.48)
      v([X, Y, base], n, finish, 1, 0, 0.48)
      v([x, y, top - b], n, finish, 0, 1)
      v([X, Y, top - b], n, finish, 1, 1)
      join(j, j + 1, j + 2, j + 3)
      const f = 1 - b / radius,
        p: Point = [x * f, y * f, top],
        P: Point = [X * f, Y * f, top]
      const edge: Point = [n[0], n[1], 1]
      const m = finish === 2 ? 2 : 1
      const l = v([x, y, top - b], edge, m, 0, 0)
      v([X, Y, top - b], edge, m, 1, 0)
      v(p, edge, m, 0, 1)
      v(P, edge, m, 1, 1)
      join(l, l + 1, l + 2, l + 3)
      samples.push(p)
    }
    for (const side of [1, -1]) {
      const n: Point = [0, 0, side],
        z = side === 1 ? top : base,
        mat = side === 1 ? finish : 0
      const center = v([0, 0, z], n, mat, 0.5, 0.5)
      for (const [x, y] of samples)
        v([x, y, z], n, mat, 0.5 + x / (2 * radius), 0.5 + y / (2 * radius))
      for (let i = 0; i < 8; i++) elements.push(center, center + i + 1, center + 1 + ((i + 1) % 8))
    }
  }
  // Heat spreader and alternating dark fins. Gaps reveal the inner light guides.
  arc(0.02, 2.42, -1.33, -1.08, 0, 0.06)
  arc(0.02, 2.64, -1.11, 0.1, 0, 0.04)
  for (let i = 0; i < 5; i++) {
    const h = -1.13 + i * 0.178,
      r = 2.77 + 0.095 * i
    arc(2.5, r, h, h + 0.103, i === 0 ? 1 : 0, 0.021)
    arc(2.58, r - 0.17, h + 0.103, h + 0.178, i === 2 ? 2 : 0, 0.008)
  }
  arc(0.03, 3.12, -0.26, -0.11, 1, 0.035)
  arc(2.48, 3.04, -0.1, 0.03, 2, 0.02)
  arc(0.02, 3.15, 0.035, 0.21, 0, 0.026)
  arc(0.01, 2.75, 0.204, 0.25, 3, 0)
  arc(2.55, 2.58, 0.25, 0.27, 2, 0)
  arc(2.62, 2.65, 0.25, 0.31, 1, 0.008)
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.06) * tau) / 8,
      z = ((i + 0.94) * tau) / 8
    arc(2.73, 3.19, 0.2, 0.5, 1, 0.047, a, z)
    // A recessed gauge on each contact bank.
    for (let j = 0; j < 9; j++) {
      const t = a + 0.072 + j * 0.016
      arc(2.915, j % 4 === 0 ? 3.073 : 3.008, 0.5, 0.503, j === 0 ? 2 : 0, 0, t, t + 0.005)
    }
    arc(2.83, 2.848, 0.5, 0.505, 0, 0, a + 0.037, z - 0.037)
    arc(2.72, 3.12, 0.21, 0.335, 0, 0.018, z + 0.008, z + 0.086)
    arc(2.79, 3.08, 0.334, 0.348, 2, 0, z + 0.032, z + 0.062)
    arc(2.32, 2.48, 0.25, 0.33, 0, 0.016, a + 0.01, z - 0.01)
    arc(2.355, 2.375, 0.33, 0.335, 2, 0, a + 0.06, a + 0.22)
  }
  plate(1.33, 0.25, 0.38, 0, 0.034)
  plate(1.21, 0.38, 0.5, 1, 0.035)
  plate(1.08, 0.5, 0.73, 0, 0.04)
  plate(1.09, 0.73, 0.84, 2, 0.015)
  plate(1.16, 0.84, 1.02, 1, 0.04)
  plate(1.04, 1.02, 1.065, 4, 0.022)
  if (vertices.length / 12 >= 65535) throw Error('Core mesh exceeds 16-bit index limit')
  return { vertices: new Float32Array(vertices), elements: new Uint16Array(elements) }
}
// Channels hold the copper paths, packet lanes and die engraving. Upload once with mipmaps.
function etching(small: boolean) {
  const atlas = document.createElement('canvas')
  atlas.width = atlas.height = small ? 768 : 1536
  const ctx = atlas.getContext('2d')!
  ctx.scale(atlas.width / 800, atlas.height / 800)
  ctx.translate(400, 400)
  ctx.fillStyle = '#000'
  ctx.fillRect(-400, -400, 800, 800)
  ctx.lineCap = 'round'
  for (let side = 0; side < 4; side++) {
    ctx.rotate(Math.PI / 2)
    for (let i = -21; i <= 21; i++) {
      const x = i * 8,
        y = 205 + (i % 4) * 3,
        dx = x * 0.33,
        Y = y + Math.abs(dx)
      const end = Math.sqrt((333 - (i % 5 === 0 ? 20 : 0)) ** 2 - (x + dx) ** 2)
      ctx.strokeStyle = i % 5 === 0 ? '#80ff00' : '#b00000'
      ctx.lineWidth = i % 5 === 0 ? 3 : 1.8
      ctx.beginPath()
      ctx.moveTo(x, 176)
      ctx.lineTo(x, y)
      ctx.lineTo(x + dx, Y)
      ctx.lineTo(x + dx, Math.max(Y, end))
      ctx.stroke()
      ctx.fillStyle = i % 5 === 0 ? '#ffff00' : '#ee0000'
      ctx.beginPath()
      ctx.arc(x + dx, Math.max(Y, end), i % 5 === 0 ? 4 : 2.6, 0, tau)
      ctx.fill()
      ctx.fillRect(x - 2, 194, 4, 10)
    }
    for (let i = 0; i < 64; i++) {
      ctx.rotate(tau / 256)
      ctx.fillStyle = i % 8 ? '#900000' : '#ff0000'
      ctx.fillRect(-1, 354, 2, i % 8 ? 6 : 13)
    }
    ctx.rotate(-Math.PI / 2)
  }
  ctx.globalCompositeOperation = 'lighter'
  ctx.scale(1, -1)
  ctx.fillStyle = '#0000ff'
  ctx.save()
  ctx.scale(8.8, 8.8)
  ctx.translate(-28, -16)
  ctx.fill(
    new Path2D(
      'M11 1h18l-4 7H14l-2 4h10l4 5-8 14H0l4-7h10l3-5H7l-4-5zM33 1h8l-7 12L46 1h10L40 16l4 15h-8l-4-14-8 14h-7zM49 24h8l-4 7h-8z',
    ),
  )
  ctx.restore()
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2)
    for (let j = -22; j <= 22; j++) {
      ctx.fillStyle = j % 4 ? '#000069' : '#0000d0'
      ctx.fillRect(j * 12, 335, 4, j % 4 ? 10 : 20)
    }
  }
  return atlas
}
const vertex = `#version 300 es
layout(location=0) in vec3 P;
layout(location=1) in vec3 N;
layout(location=2) in vec3 info;
layout(location=3) in vec3 occ;
uniform vec4 view;
out vec3 pos,norm,local;
out vec2 tex;
out float shade;
flat out float mat;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 move(vec3 p){
 p.xy=rot(-.435)*p.xy;
 p.yz=rot(view.y)*p.yz;
 p.xz=rot(view.x)*p.xz;
 p.xy=rot(view.z)*p.xy;
 return p;
}
void main(){
 pos=move(P);norm=move(N);local=P;tex=info.yz;mat=info.x;shade=occ.x;
 gl_Position=vec4(pos.xy*view.w,-pos.z*.16,1.-pos.z*.020);
}`
const fragment = `#version 300 es
precision highp float;
in vec3 pos,norm,local;
in vec2 tex;
in float shade;
flat in float mat;
uniform sampler2D atlas;
uniform bool wire;
uniform float clock;
out vec4 color;
float strip(float x,float width){return exp(-x*x/(width*width));}
const vec3 ice=vec3(.36,.73,1.);
const vec3 silver=vec3(.84,.935,1.);
void main(){
 vec3 n=normalize(norm);
 vec3 eye=normalize(vec3(0.,0.,14.)-pos);
 vec3 ref=reflect(-eye,n);
 float rad=length(local.xy);
 float light=dot(ref,normalize(vec3(.67,.72,.19)))+pos.x*.095-pos.y*.072;
 float side=dot(ref,normalize(vec3(.78,-.22,.63)))+pos.x*.051;
 float h=clamp(.54-.16*pos.x+.08*pos.y,0.,1.);
 float fresnel=pow(1.-min(1.,abs(dot(n,eye))),3.);
 float brush=fract(sin(dot(floor(local*640.),vec3(7.83,45.36,12.71)))*4375.)-.5;
 vec3 c=vec3(.052,.071,.099)+silver*(.31*h+.24*strip(light-.72,.28));
 c+=silver*(.61*strip(light-.84,.095)+.48*strip(light-.42,.025)+.58*strip(side+.8,.15));
 c+=ice*(.8*strip(light+.64,.2)+.65*strip(side-.62,.13)+.52*fresnel);
 c+=silver*(.8*strip(side+.48,.042)+.55*strip(side-.36,.04)+.1*brush);
 if(mat==0.) c*=vec3(.19,.24,.30);
 if(mat==1.) {
    float grain=cos(rad*315.)*(1.-smoothstep(1.,4.,fwidth(rad)*315.));
    c*=.85+.10*grain;
    c+=silver*(.43*strip(light-.47,.11)+.22*strip(side+.18,.15));
    c+=ice*.28*strip(rad-3.14,.009);
 }
 float edge=max(abs(local.x),abs(local.y));
 float packet=strip(fract(rad*.86-clock*.75+local.x*.14)-.5,.12);
 if(mat==2.) c=ice*(1.14+.30*packet)+silver*(.15+.42*h);
 if(mat==3.){
   vec2 route=texture(atlas,local.xy/5.5+.5).rg;
   c=c*.17+route.r*silver*(.39+.36*h)+route.g*ice*(.83+packet);
   c+=ice*.18*strip(rad-2.56,.085);
   c*=.56+.44*smoothstep(1.27,1.64,edge);
 }
 if(mat==4.){
   float brand=texture(atlas,tex).b;
   float d=max(abs(tex.x-.5),abs(tex.y-.5));
   c=vec3(.026,.064,.12)+ice*(.24*strip(d,.34)+.42*strip(d-.5,.043))+.23*c;
   c+=silver*(brand*1.08+.26*strip(d-.468,.003));
 }
 float ao=clamp(.81+.1*pos.z+.19*local.z,.45,1.);
 if(mat!=2. && mat!=4.) c*=shade*ao;
 c+=ice*(.34*strip(local.z+.04,.145)*smoothstep(2.4,3.1,rad)+.42*strip(local.z-.77,.16)*(1.-smoothstep(1.05,1.4,edge)));
 if(wire){
  vec2 g=tex*vec2(mat==3.?48.:8.,1.);
  vec2 dist=abs(fract(g-.5)-.5)/max(fwidth(g),vec2(.0001));
  float line=1.-smoothstep(.0,1.,min(dist.x,dist.y));
  c=vec3(.015,.045,.08)+ice*(line*.63+.18*fresnel)+c*(mat>2.?.75:.11);
 }
 color=vec4(c,1.);
}`
export const initialView = [0, -0.86, -0.26, 0.292] as const
export function createCore(canvas: HTMLCanvasElement, small = false) {
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  })
  if (!gl) throw Error('WebGL 2 unavailable')
  const program = gl.createProgram()!
  function compile(type: number, source: string) {
    const shader = gl!.createShader(type)!
    gl!.shaderSource(shader, source)
    gl!.compileShader(shader)
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS))
      throw Error(gl!.getShaderInfoLog(shader) || 'Could not compile shader')
    gl!.attachShader(program, shader)
    gl!.deleteShader(shader)
  }
  compile(gl.VERTEX_SHADER, vertex)
  compile(gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Could not link shader program')
  gl.useProgram(program)
  const { vertices, elements } = makeMesh(small)
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, etching(small))
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.generateMipmap(gl.TEXTURE_2D)
  const clock = gl.getUniformLocation(program, 'clock')
  const vb = gl.createBuffer(),
    ib = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vb)
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
  for (let i = 0; i < 4; i++) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 48, i * 12)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, elements, gl.STATIC_DRAW)
  gl.enable(gl.DEPTH_TEST)
  const view = gl.getUniformLocation(program, 'view'),
    wire = gl.getUniformLocation(program, 'wire')
  return {
    draw(x = 0, y = 0, z = 0, mesh = false, time = 0) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform4f(view, initialView[0] + x, initialView[1] + y, initialView[2] + z, initialView[3])
      gl.uniform1f(clock, time)
      gl.uniform1i(wire, mesh ? 1 : 0)
      gl.drawElements(gl.TRIANGLES, elements.length, gl.UNSIGNED_SHORT, 0)
    },
    dispose() {
      gl.deleteTexture(texture)
      gl.deleteBuffer(ib)
      gl.deleteBuffer(vb)
      gl.deleteProgram(program)
    },
  }
}
