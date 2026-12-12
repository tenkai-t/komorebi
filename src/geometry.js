// Mesh authoring helpers. Positions are in model space until the bind pose is captured.
export const { PI, sin, cos, exp, sqrt, pow, abs, max, min } = Math;
export const tau = 2 * PI,
  mix = (a, b, f) => a + (b - a) * f,
  sat = (x) => min(1, max(0, x));
export const arc = (a, b, t) => sat((t - a) / (b - a)),
  bell = (t, w) => exp(-(t * t) / (w * w));
export function curve(points, t) {
  const v = sat(t) * (points.length - 1),
    k = min(points.length - 2, Math.floor(v)),
    f = v - k;
  const a = points[max(k - 1, 0)],
    b = points[k],
    c = points[k + 1],
    d = points[min(points.length - 1, k + 2)];
  return b.map(
    (x, i) =>
      x +
      0.5 *
        f *
        (c[i] -
          a[i] +
          f *
            (2 * a[i] -
              5 * x +
              4 * c[i] -
              d[i] +
              f * (3 * (x - c[i]) + d[i] - a[i]))),
  );
}
export function offset(a, b) {
  return a.map((x, i) => x + b[i]);
}
export function sculpt(T, bones, low = false) {
  const pos = [],
    rgb = [],
    indices = [],
    skin = [],
    weights = [],
    uv = [],
    cache = new Map(),
    style = [];
  const steps = (n, f = 0.52) => (low ? Math.max(3, Math.round(n * f)) : n);
  const color = (c) => {
    if (typeof c != "string") return c;
    if (!cache.has(c)) cache.set(c, new T.Color(c));
    return cache.get(c);
  };
  const blend = (a, b, t) => color(a).clone().lerp(color(b), sat(t));
  function vertex(p, c, bind, u, v, shine) {
    let [x, y, z] = p;
    let [a, b, w] = Array.isArray(bind) ? bind : [bind, bind, 0];
    let col = color(c);
    pos.push(x, y, z);
    rgb.push(col.r, col.g, col.b);
    uv.push(u, v);
    style.push(shine);
    skin.push(a ?? 0, b ?? 0, 0, 0);
    weights.push(1 - w, w, 0, 0);
  }
  function grid(
    cols,
    rows,
    fn,
    c,
    bone = 0,
    shine = 0,
    wrap = false,
    rev = false,
  ) {
    const start = pos.length / 3,
      stride = cols + (wrap ? 0 : 1);
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i < stride; i++) {
        const u = i / cols,
          v = j / rows,
          p = fn(u, v, i, j);
        vertex(
          p,
          typeof c === "function" ? c(u, v, p) : c,
          typeof bone === "function" ? bone(u, v, p) : bone,
          u,
          v,
          shine,
        );
        if (i < cols && j < rows) {
          const a = start + j * stride + i,
            b = start + j * stride + ((i + 1) % stride),
            d = a + stride,
            e = b + stride;
          if (rev) indices.push(a, d, b, b, d, e);
          else indices.push(a, b, d, b, e, d);
        }
      }
  }
  function oval(b, c, center, sc, n = 12, m = 7, r = 0, h = 0) {
    if (low && Math.max(...sc) < 0.024) return;
    grid(
      steps(n),
      steps(m),
      (u, v) => {
        const f = tau * u,
          t = (v - 0.5) * PI,
          x = sc[0] * cos(t) * sin(f),
          y = sc[1] * sin(t);
        return [
          center[0] + x * cos(r) - y * sin(r),
          center[1] + y * cos(r) + x * sin(r),
          center[2] + sc[2] * cos(t) * cos(f),
        ];
      },
      c,
      b,
      h,
      true,
    );
  }
  // Profiles run from bottom to top. Vertex colours hold hand-painted seams and shadows.
  function loft(b, c, rows, n = 24, fn = null, shine = 0) {
    grid(
      steps(n),
      rows.length - 1,
      (u, v, i, j) => {
        let a = tau * u,
          [y, w, d, z = 0, x = 0] = rows[j],
          p = [w * sin(a) + x, y, d * cos(a) + z];
        return fn ? fn(p, a, v, j) : p;
      },
      c,
      b,
      shine,
      true,
    );
  }
  function strand(
    b,
    c,
    path,
    w,
    n = 7,
    m = 9,
    flat = 1,
    h = 0,
    axis = [0, 0, 1],
  ) {
    if (low && typeof w === "number" && w < 0.008) return;
    let last, side, depth, radius;
    grid(
      steps(n),
      steps(m),
      (u, v, i, j) => {
        if (!i) {
          const p = curve(path, v),
            a = curve(path, v - 0.0004),
            d = curve(path, v + 0.0004);
          const dir = new T.Vec()
            .fromArray(d)
            .sub(new T.Vec().fromArray(a))
            .normalize();
          if (!dir.lengthSq()) dir.y = 1;
          let ax = new T.Vec().fromArray(axis);
          if (abs(ax.dot(dir)) > 0.99) ax.set(1, 0, 0);
          side = new T.Vec().crossVectors(dir, ax).normalize();
          depth = new T.Vec().crossVectors(side, dir).normalize();
          last = new T.Vec().fromArray(p);
          radius =
            typeof w === "number"
              ? w
              : typeof w === "function"
                ? w(v)
                : max(
                    0.0003,
                    curve(
                      w.map((x) => [x]),
                      v,
                    )[0],
                  );
        }
        return last
          .clone()
          .addScaledVector(side, radius * sin(u * tau))
          .addScaledVector(depth, flat * radius * cos(u * tau))
          .toArray();
      },
      c,
      b,
      h,
      true,
    );
  }
  function finish(skinned = true) {
    let g = new T.Geometry();
    for (let [key, data, n] of [
      ["position", pos, 3],
      ["color", rgb, 3],
      ["uv", uv, 2],
      ["lustre", style, 1],
    ])
      g.setAttribute(key, new T.Floats(data, n));
    if (skinned) {
      g.setAttribute("skinIndex", new T.Attr(new Uint16Array(skin), 4));
      g.setAttribute("skinWeight", new T.Floats(weights, 4));
    }
    g.setIndex(indices);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
  return { grid, oval, loft, strand, finish, blend, color, low, steps };
}
// Two tones for skin and cloth. Pigment and narrow highlights distinguish hair and metal.
export function silk(T, sky, faceMap = null) {
  const mat = new T.Shader({
    side: 2,
    uniforms: { night: sky.uNight, wet: sky.uWet, paint: { value: faceMap } },
    vertexShader: `
  #include <common>
  #include <skinning_pars_vertex>
  attribute float lustre;
  attribute vec3 color;
  varying vec3 tint, N, viewDir;
  varying float gloss;
  varying vec2 st;
  void main(){
    #include <beginnormal_vertex>
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <begin_vertex>
    #include <skinning_vertex>
    vec4 p=modelViewMatrix*vec4(transformed,1.);
    N=normalMatrix*objectNormal;
    viewDir=-p.xyz;
    gl_Position=projectionMatrix*p; tint=color; st=uv; gloss=lustre;
  }`,
    fragmentShader: `
  varying vec3 tint,N,viewDir;
  varying float gloss;
  varying vec2 st;
  uniform float night, wet;
  uniform sampler2D paint;
  void main(){
    vec3 n=normalize(N);vec3 v=normalize(viewDir);if(dot(n,v)<0.)n=-n;
    vec3 l=normalize(vec3(-.46,.68,.63));
    float d=dot(n,l);
    float lit=smoothstep(-.07,.08,d)*.76+smoothstep(.16,.96,d)*.24;
    vec3 base=${faceMap ? "texture2D(paint,st).rgb" : "tint"};
    vec3 shadow=${faceMap ? "vec3(.97,.80,.815)" : "vec3(.65,.53,.62)"};
    vec3 light=mix(shadow,vec3(1.075,1.026,1.012),lit);
    vec3 c=base*light;
    float spec=pow(max(0.,dot(n,normalize(v+l))),32.);
    c+=vec3(1.,.83,.7)*gloss*(.18*spec+.1*smoothstep(.94,1.,spec));
    c+=vec3(1.,.73,.65)*pow(1.-abs(dot(n,v)),3.)*(.02+.08*gloss)*smoothstep(-.2,.68,d);
    c*=mix(vec3(1.),vec3(.62,.67,.90),clamp(night+.18*wet,0.,1.));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`,
  });
  return mat;
}
