import { sin, cos, PI, tau, abs, sat, mix, sculpt } from "./geometry.js";
import { bow, petals, pearl, gold, ruby } from "./adorn.js";
const traits = {
  はな: [0.93, 0.055, 0.014, "shy"],
  そら: [1.18, -0.015, 0.105, "smile"],
  ほし: [0.91, -0.09, 0.015, "normal"],
  のの: [1.04, -0.04, 0.06, "wow"],
  かえで: [1.1, -0.017, 0.016, "smile"],
  ゆき: [0.86, 0.033, 0.013, "normal"],
  りん: [0.94, 0.084, 0.032, "shy"],
  店員: [1, 0.037, 0.032, "smile"],
};
export function signature(g, B, name) {
  const { head, chest, skirt } = B;
  if (name === "はな" || name === "店員") {
    const clerk = name === "店員";
    for (let i = 0; i < 3; i++)
      petals(
        g,
        clerk ? chest : head,
        (clerk ? -0.097 : 0.174) + i * 0.022,
        (clerk ? 1.181 : 1.614) - i * 0.015,
        (clerk ? 0.126 : 0.174) - i * (clerk ? 0 : 0.02),
        0.64,
        1,
        ["#fff7db", "#ee9989", "#fcce78"][i],
      );
    if (clerk)
      for (let a of B.sides)
        g.loft(
          a.fore,
          "#637859",
          [
            [0.863, 0.063, 0.061, 0, a === B.sides[0] ? -0.209 : 0.209],
            [0.936, 0.064, 0.064, 0, a === B.sides[0] ? -0.209 : 0.209],
          ],
          12,
        );
  } else if (name === "ほし") {
    g.grid(
      10,
      1,
      (u, v) => {
        let a = u * tau,
          r = v * ((u * 10) % 2 === 0 ? 0.036 : 0.016);
        return [
          -0.144 + r * sin(a),
          1.644 + r * cos(a),
          0.215 + 0.025 * sin(a) * v,
        ];
      },
      gold,
      head,
      0.9,
      true,
    );
    for (let i = -4; i <= 4; i++)
      g.oval(
        skirt,
        pearl,
        [
          0.357 * sin(i * 0.34),
          0.285 + 0.022 * cos(i * 3),
          0.295 * cos(i * 0.34),
        ],
        [0.008, 0.011, 0.009],
        8,
        5,
        0,
        0.7,
      );
  } else if (name === "かえで")
    bow(g, head, 0, 1.692, -0.247, 0.78, -1, "#d36e36", "#ffc46f");
  else if (name === "のの")
    petals(g, head, 0.178, 1.604, 0.145, 1.1, 1, "#ffbb58");
  else if (name === "りん")
    bow(g, head, 0, 1.699, -0.248, 0.85, -1, "#685486", "#e3bbda");
  else if (name === "ゆき")
    petals(g, head, -0.181, 1.601, 0.147, 1.12, 1, "#cee1ff");
}
export function bouquet(g, center, n = 5, scale = 1) {
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n,
      x = cos(a) * 0.084 * scale,
      y = (0.16 + 0.035 * sin(i * 8)) * scale,
      z = 0.06 * sin(a) * scale;
    const [X, Y, Z] = center;
    g.strand(
      0,
      "#598558",
      [
        [X, Y, Z],
        [X + x * 0.5, Y + y * 0.38, Z + z * 0.52],
        [X + x, Y + y, Z + z],
      ],
      0.005 * scale,
      6,
      4,
    );
    g.oval(
      0,
      "#8faf5a",
      [X + x * 0.6, Y + y * 0.56, Z + z * 0.4],
      [0.019 * scale, 0.052 * scale, 0.012 * scale],
      7,
      5,
      cos(a),
    );
    petals(
      g,
      0,
      X + x,
      Y + y,
      Z + z,
      scale * 1.23,
      1,
      ["#ffe575", "#ffbcc6", pearl, "#e4817c", "#d4b0fa"][i % 5],
    );
  }
}
export function decoration(T, material, fn) {
  const g = sculpt(T, []);
  fn(g);
  let mesh = new T.Mesh(g.finish(false), material);
  return mesh;
}
export function decorate(T, m, material) {
  if (m.name === "そら") {
    m.ribbon = decoration(T, material, (g) =>
      bow(g, 0, 0.227, 0.166, 0.068, 0.899, 1, "#f45586", "#ffe1ec", -0.18),
    );
    m.head.add(m.ribbon);
    m.ribbon.visible = false;
  } else if (m.name === "はな") {
    m.bunch = decoration(T, material, (g) => bouquet(g, [0, 0, 0], 4, 0.89));
    m.bunch.position.set(0, 1.043, 0.262);
    m.root.add(m.bunch);
  }
}
export function gesture(m, dt, ctx) {
  const [rate, tilt, lift, mood] = traits[m.name] || [1, 0, 0, "normal"];
  const t = m.step * rate,
    f = 1 - Math.exp(-dt * 7),
    near = ctx.close,
    talking = ctx.talking;
  const moving = m.pace > 0.17,
    still = 1 - m.pace;
  const k = (sin(t * 2) + 1) * 0.5 * still,
    a = m.arms,
    meet = ctx.meet || 0;
  if (m.ribbon) m.ribbon.visible = !!ctx.ribbon;
  m.mood =
    ctx.pose ||
    (ctx.concerned ? "worry" : null) ||
    (talking || meet > 0.25
      ? mood
      : m.name === "ほし" && k > 0.93
        ? "smile"
        : "normal");
  m.talking = talking;
  m.gaze = ctx.look || 0;
  m.down = m.name === "店員" && meet > 0.49 ? 1 : 0;
  m.head.rotation.y = mix(
    m.head.rotation.y,
    ctx.look * 0.31 + 0.12 * sin(t * 0.74) * !talking,
    f,
  );
  m.head.rotation.x = mix(
    m.head.rotation.x,
    tilt * (1 - meet) +
      0.056 * k +
      (m.down ? 0.34 : 0) +
      0.035 * sin(t * 7) * talking,
    f,
  );
  m.body.rotation.y = mix(m.body.rotation.y, ctx.look * 0.21, f * 0.58);
  m.body.rotation.x = 0;
  m.bones[0].position.y += lift * (0.48 + 0.48 * cos(m.gait * 2)) * m.pace;
  if (m.bunch) m.bunch.visible = !moving && !ctx.pose;
  if (moving || ctx.pose) return;
  const together = (angle, fold, dist) => {
    a.forEach(({ arm, fore }, i) => {
      arm.rotation.x = angle;
      arm.rotation.z = (i ? 1 : -1) * dist;
      fore.rotation.x = fold;
      fore.rotation.z = (i ? 1 : -1) * -0.42;
    });
  };
  switch (m.name) {
    case "はな":
      together(-0.27, -1.49 - 0.13 * k, -0.173);
      m.bunch.rotation.z = 0.15 * sin(t * 2);
      m.head.rotation.x += 0;
      break;
    case "そら":
      m.head.rotation.z = 0.105 * sin(t * 2);
      if (near) {
        a[0].arm.rotation.z = -1.03;
        a[0].fore.rotation.z = -1.36 + sin(7 * t) * 0.31;
      }
      break;
    case "ほし":
      if (talking) {
        a[0].arm.rotation.x = -0.44;
        a[0].fore.rotation.x = -1.77;
        m.head.rotation.x += 0.02 * sin(t * 2);
      } else m.head.rotation.x = -0.15 - k * 0.16;
      break;
    case "のの":
      m.bones[0].position.y += k ** 4 * 0.053;
      a[1].arm.rotation.x = -0.28 - 1.72 * k;
      a[1].fore.rotation.x = -0.44;
      break;
    case "かえで":
      if (talking || k > 0.64) {
        a[0].arm.rotation.z = -1.08;
        a[0].arm.rotation.x = -0.45;
        a[0].fore.rotation.x = -0.27;
      }
      break;
    case "ゆき":
      m.body.rotation.x = 0.25 * k;
      m.bones[0].position.y -= 0.047 * k;
      together(-0.1, -0.99, 0.027);
      break;
    case "りん":
      if (ctx.done || talking) together(-0.69, -1.79, -0.205);
      else m.head.rotation.z = 0.057;
      break;
    case "店員":
      if (meet || talking || ctx.carry)
        together(-0.44, -1.29 + 0.22 * k, -0.08);
      break;
  }
}
export function animateResident(n, dt, ctx) {
  const m = n.model,
    o = m.root.parent,
    d = ctx.hero.position,
    dx = d.x - o.position.x,
    dz = d.z - o.position.z;
  const dist = Math.hypot(dx, dz),
    chat = ctx.active === m.name,
    close = dist < 3.4;
  const focused = chat || ctx.photo === m.name || n.faceT > 0 || ctx.meet > 0;
  if (m.far) {
    const detailed = focused || dist < (m.detailed.visible ? 17.5 : 14.5);
    if (!detailed && m.detailed.visible) m.face.draw("normal", 0);
    m.detailed.visible = detailed;
    m.far.visible = !detailed;
    m.root.visible = focused || dist < 110;
    n.elapsed = (n.elapsed || 0) + dt;
    if (
      !detailed &&
      (!m.root.visible || n.elapsed < (dist > 42 ? 0.14 : 0.066))
    )
      return;
    dt = Math.min(n.elapsed, 0.084);
    n.elapsed = 0;
  }
  const face = chat || n.faceT > 0 || (close && m.name === "店員");
  const da = face ? Math.atan2(dx, dz) - o.rotation.y : 0,
    look = face ? Math.sin(da) : 0;
  if (face) {
    let r = Math.atan2(sin(da), cos(da));
    o.rotation.y += r * (1 - Math.exp(-dt * (chat ? 5 : 3)));
    n.pause = Math.max(n.pause || 0, 0.16);
  }
  const speed =
    n.lastX == null
      ? 0
      : Math.hypot(n.lastX - o.position.x, n.lastZ - o.position.z) /
        Math.max(0.00001, dt);
  n.lastX = o.position.x;
  n.lastZ = o.position.z;
  m.tick(dt, {
    speed: Math.min(1.6, speed),
    resident: {
      ...ctx,
      concerned: n.concerned,
      talking: chat || n.faceT > 0,
      close,
      look,
      pose: ctx.photo === m.name ? ctx.pose : null,
      done: ctx.data.requests[m.name] === 2,
    },
  });
}
