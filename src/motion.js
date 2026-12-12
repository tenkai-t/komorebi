import {
  sin,
  cos,
  PI,
  tau,
  arc,
  abs,
  sat,
  mix,
  sculpt,
  bell,
} from "./geometry.js";
import { bouquet, decoration } from "./residents.js";
import { bow, pearl, gold, ruby, petals } from "./adorn.js";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function parcel(T, material, label) {
  const kind =
    label === "花かご"
      ? "basket"
      : label.includes("花束")
        ? "flowers"
        : label === "かき氷"
          ? "ice"
          : label.includes("焼き")
            ? "box"
            : "cakes";
  const item = decoration(T, material, (g) => {
    if (kind === "basket") {
      g.loft(
        0,
        "#c58b51",
        [
          [-0.232, 0.121, 0.087],
          [-0.212, 0.159, 0.105],
          [-0.104, 0.183, 0.126],
          [-0.1, 0.172, 0.116],
        ],
        30,
      );
      for (let j = 0; j < 5; j++)
        g.loft(
          0,
          "#e8b976",
          [
            [-0.212 + j * 0.025, 0.161 + j * 0.006, 0.106 + j * 0.006],
            [-0.205 + j * 0.025, 0.163 + j * 0.006, 0.107 + j * 0.006],
          ],
          30,
        );
      g.strand(
        0,
        "#945330",
        Array.from({ length: 13 }, (_, i) => [
          0.16 * cos((PI * i) / 12),
          -0.123 + 0.145 * sin((PI * i) / 12),
          0,
        ]),
        0.012,
        8,
        20,
      );
      for (let s of [-1, 1]) bouquet(g, [0.072 * s, -0.187, 0], 5, 0.77);
    } else if (kind === "flowers") {
      g.loft(
        0,
        "#fff1c5",
        [
          [-0.126, 0.031, 0.035],
          [0, 0.041, 0.043],
          [0.17, 0.141, 0.148],
        ],
        24,
      );
      bow(g, 0, 0, 0, 0.036, 0.64, 1, ruby, "#ffd391");
      bouquet(g, [0, 0.023, 0], 9, 1.55);
    } else {
      g.loft(
        0,
        "#9c5343",
        [
          [-0.017, 0.158, 0.131],
          [-0.01, 0.209, 0.167],
          [0.012, 0.218, 0.176],
          [0.013, 0.001, 0.001],
        ],
        36,
      );
      g.loft(
        0,
        gold,
        [
          [0.006, 0.218, 0.176],
          [0.017, 0.22, 0.177],
        ],
        36,
      );
      if (kind === "ice") {
        g.loft(
          0,
          "#8fbed6",
          [
            [0.014, 0.044, 0.044],
            [0.051, 0.035, 0.035],
            [0.125, 0.123, 0.123],
            [0.131, 0.124, 0.124],
          ],
          26,
        );
        g.oval(0, "#fff8f2", [0, 0.142, 0], [0.11, 0.089, 0.11]);
        g.oval(0, "#f56171", [0, 0.189, 0], [0.087, 0.056, 0.081]);
      } else if (kind === "box") {
        g.loft(
          0,
          "#d68662",
          [
            [0.016, 0.159, 0.123],
            [0.14, 0.163, 0.125],
            [0.142, 0, 0],
          ],
          8,
        );
        g.loft(
          0,
          pearl,
          [
            [0.115, 0.171, 0.128],
            [0.147, 0.174, 0.133],
            [0.151, 0, 0],
          ],
          8,
        );
        bow(g, 0, 0, 0.166, 0, 0.57, 1, ruby, pearl);
      } else
        for (const [i, [x, z]] of [
          [-0.09, 0.028],
          [0, -0.068],
          [0.09, 0.028],
        ].entries()) {
          let c = ["#cf4b60", "#745060", "#edbb4a"][i];
          g.loft(
            0,
            i === 1 ? "#885144" : "#e9b167",
            [
              [0.014, 0.058, 0.058, z, x],
              [0.091, 0.065, 0.065, z, x],
            ],
            14,
          );
          g.loft(
            0,
            pearl,
            [
              [0.047, 0.062, 0.062, z, x],
              [0.057, 0.063, 0.063, z, x],
              [0.087, 0.066, 0.066, z, x],
              [0.099, 0.066, 0.066, z, x],
              [0.104, 0.001, 0.001, z, x],
            ],
            16,
          );
          for (let j = 0; j < 6; j++)
            g.oval(
              0,
              pearl,
              [
                x + 0.045 * cos((j * PI) / 3),
                0.107,
                z + 0.045 * sin((j * PI) / 3),
              ],
              [0.017, 0.023, 0.017],
              7,
              5,
            );
          g.oval(0, c, [x, 0.129, z], [0.024, 0.032, 0.024], 9, 6);
        }
    }
  });
  item.name = label;
  item.kind = kind;
  return item;
}
export function packages(T, material, bike) {
  const instances = new Map(),
    crank = new T.Group();
  crank.position.set(0, 0.259, 0);
  bike.add(crank);
  for (let s of [-1, 1]) {
    const pedal = decoration(T, material, (g) => {
      g.strand(
        0,
        "#514745",
        [
          [s * 0.047, 0, 0],
          [s * 0.079, 0, 0],
          [s * 0.09, s * 0.14, 0],
          [s * 0.138, s * 0.14, 0],
        ],
        0.013,
        7,
        9,
      );
      g.oval(
        0,
        "#373031",
        [s * 0.105, s * 0.14, 0],
        [0.067, 0.019, 0.061],
        9,
        5,
      );
    });
    crank.add(pedal);
  }
  // The wheels, grips and rim share the town palette. Spokes follow the actual wheel hubs.
  const metal = "#d5ccb2",
    frame = "#ba5557",
    tyre = "#423538";
  const details = decoration(T, material, (g) => {
    const tube = (a, b, c, r, n = 7) =>
      g.strand(
        0,
        c,
        [a, b],
        r,
        n,
        2,
        1,
        0.48,
        Math.abs(a[2] - b[2]) > 0.01 ? [1, 0, 0] : [0, 0, 1],
      );
    for (let s of [-1, 1]) {
      const z = s * 0.46;
      tube([-0.07, 0.34, z], [0.07, 0.34, z], metal, 0.043, 12);
      for (let i = 0; i < 14; i++) {
        const a = (i * tau) / 14;
        tube(
          [i % 2 ? 0.021 : -0.021, 0.34, z],
          [0, 0.34 + 0.312 * cos(a), z + 0.312 * sin(a)],
          metal,
          0.006,
          4,
        );
      }
      tube([0, 0.34, z], [0, 0.259, 0], frame, 0.019);
      tube([s * 0.13, 0.9, 0.22], [s * 0.234, 0.9, 0.22], tyre, 0.026, 10);
      g.oval(
        0,
        gold,
        [s * 0.234, 0.9, 0.22],
        [0.013, 0.029, 0.029],
        9,
        6,
        0,
        0.67,
      );
    }
    tube([0, 0.259, 0], [0, 0.855, -0.234], frame, 0.024);
    tube([0, 0.879, 0.21], [0, 0.75, 0.52], metal, 0.018);
    tube([0, 0.75, 0.52], [0, 0.435, 0.444], metal, 0.015);
    g.oval(
      0,
      "#ffcf70",
      [0, 0.773, 0.652],
      [0.051, 0.053, 0.038],
      13,
      7,
      0,
      0.9,
    );
    g.oval(0, "#fff4c4", [0, 0.779, 0.67], [0.042, 0.045, 0.03], 12, 7);
    for (let i = 0; i < 5; i++) {
      const y = 0.64 + i * 0.046;
      g.loft(
        0,
        i === 4 ? "#764539" : "#e9b774",
        [
          [y, 0.155, 0.123, 0.52],
          [y + 0.014, 0.155, 0.123, 0.52],
        ],
        8,
        (p, a) => [
          p[0] * Math.min(1.38, 1 / Math.max(0.01, Math.abs(sin(a)))),
          p[1],
          0.52 +
            (p[2] - 0.52) *
              Math.min(1.33, 1 / Math.max(0.01, Math.abs(cos(a)))),
        ],
      );
    }
  });
  bike.add(details);

  let previous;
  return function sync(hero, label, riding, hidden) {
    crank.rotation.x = hero.ridePhase;
    if (previous) previous.visible = false;
    if ((!hero.carrying && !hero.motion?.handover) || hidden) return;
    if (!instances.has(label)) instances.set(label, parcel(T, material, label));
    const item = instances.get(label);
    previous = item;
    const special = hero.meshy,
      anchor = riding ? bike : special ? hero.meshyTray : hero.model.tray;
    if (!anchor || (!riding && !anchor.visible)) return;
    if (item.parent !== anchor) anchor.add(item);
    item.visible = true;
    item.position.set(
      0,
      riding
        ? 0.82 + (item.kind === "basket" ? 0.22 : 0)
        : special && item.kind === "basket"
          ? -0.015
          : 0,
      riding ? 0.52 : 0,
    );
    item.scale.setScalar(riding ? 0.76 : 1);
  };
}
// Two-link leg solver in the sagittal plane. Targets are in local character units.
function planted(bones, s, y, z, pitch) {
  const h = 0.355,
    l = 0.337,
    r = clamp(Math.hypot(y, z), 0.045, h + l - 0.00001);
  const bend = Math.acos(clamp((r * r - h * h - l * l) / (2 * h * l), -1, 1));
  const ang = Math.atan2(-z, y) - Math.atan2(l * sin(bend), h + l * cos(bend));
  bones[s.hip].rotation.x = ang;
  bones[s.knee].rotation.x = bend;
  bones[s.ankle].rotation.x = pitch - ang - bend;
}
export function hemRig(mesh, B, look) {
  const geo = mesh.geometry,
    pos = geo.attributes.position,
    idx = geo.attributes.skinIndex,
    ids = [],
    base = pos.array.slice();
  for (let i = 0; i < pos.count; i++)
    if (idx.getX(i) === B.skirt) ids.push(i * 3);
  let last = "";
  return function bend(f, w, walking) {
    if (!ids.length || !mesh.visible) return;
    const key = [f, w, walking].map((x) => Math.round(x * 40)).join(".");
    if (key === last) return;
    last = key;
    const robe = B.robe,
      long = robe || look.outfit === "evening";
    const xz = pos.array;
    for (const i of ids) {
      const x = base[i],
        y = base[i + 1],
        z = base[i + 2],
        d = 0.958 - y,
        front = arc(-0.126, 0.125, z),
        q = sat(d / (long ? 0.788 : 0.39));
      const walk = long ? walking * arc(0.95, 0.34, y) * (1 - f) : 0;
      const open = walk * (0.62 + 0.38 * sin(6 * x + w)) * Math.abs(w);
      const expand = robe ? 0.19 : 0.096;
      xz[i] = x * (1 + q * f * 0.085);
      const drape = arc(0.0, 0.32, d),
        fold = front * drape;
      xz[i + 2] =
        z +
        walk * expand * Math.sign(z) * (0.38 + 0.79 * abs(w)) +
        open * x * 0.16 +
        f *
          (fold * (robe ? 0.356 : 0.198) +
            0.028 * q +
            arc(0.2, 0.36, d) * (1 - front) * 0.119);

      xz[i + 1] =
        y +
        f *
          (long
            ? Math.min(0.5, d) * (0.29 + 0.27 * front) * drape
            : 0.023 + 0.041 * front) *
          drape +
        0.03 * open;
    }
    pos.needsUpdate = true;
  };
}
export function act(m, dt, opt, w) {
  const { B, bones, arms, body, skirt, head } = m,
    pose = opt.pose,
    run = !!opt.run,
    walk = m.pace;
  const f = 1 - Math.exp(-dt * 13),
    to = (key, n) => (m[key] = mix(m[key] || 0, n, f));
  const chair = to("sit", +(pose === "sit")),
    bike = to("cycle", +(pose === "ride")),
    jump = to("air", +!!opt.jump),
    sleep = pose === "lie",
    seated = chair + bike;
  const emote = opt.resident?.pose || opt.photo;
  const act = opt.action || "",
    pick = act === "pick" || act === "cat";
  let bend = to("reach", pick ? 1 : 0);
  if (!opt.resident) {
    body.rotation.x = 0.15 * run * walk + 0.54 * bike + 0.47 * bend;
    head.rotation.x = -0.09 * walk - 0.36 * bike + 0.15 * bend;
    body.rotation.y = sin(m.gait) * 0.081 * walk;
    head.rotation.y = -body.rotation.y * 0.73;
    m.mood = sleep
      ? "sleep"
      : opt.storm && !walk
        ? "worry"
        : act === "give" || act === "cat"
          ? "smile"
          : act === "pick"
            ? "shy"
            : opt.jump
              ? "wow"
              : opt.talking
                ? "smile"
                : "normal";
    m.talking = opt.talking;
  }
  if (opt.resident && m.pace < 0.06 && !emote) {
    m.flex?.(0, 0, 0);
    m.flexFar?.(0, 0, 0);
    return;
  }
  const root = bones[0];
  root.position.y -= bend * 0.212;
  for (const [i, s] of B.sides.entries()) {
    const k = i * 2 - 1,
      a = arms[i],
      t = m.gait + i * PI,
      phase = (opt.ride || 0) + i * PI;
    const rise = Math.max(0, -cos(t));
    const step = (run ? 0.322 : 0.231) * (B.robe ? 0.77 : 1) * walk;
    const z = mix(
      mix(-sin(t) * step, 0.34, chair),
      0.21 + 0.142 * sin(phase),
      bike,
    );
    const ground = (opt.floor?.(k, z) || 0) * (1 - seated);
    const y = mix(
      mix(
        0.692 +
          root.position.y -
          0.769 -
          ground -
          rise * (run ? 0.21 : 0.119) * walk -
          jump * (i ? 0.061 : 0.039),
        0.363 + (opt.drop || 0),
        chair,
      ),
      0.554 - 0.142 * cos(phase),
      bike,
    );
    planted(
      bones,
      s,
      y,
      z + jump * k * 0.072,
      walk * rise * 0.41 + jump * 0.21,
    );
    if (seated > 0.01) {
      const rx = mix(-0.43, -1.05, bike),
        fx = mix(-0.89, -0.51, bike);
      a.arm.rotation.set(mix(a.arm.rotation.x, rx, seated), 0, k * 0.029);
      a.fore.rotation.set(mix(a.fore.rotation.x, fx, seated), 0, 0);
      a.arm.scale.y = 1 + 0.123 * bike;
      a.fore.scale.y = 1 + 0.1 * bike;
    } else {
      a.arm.scale.y = 1;
      a.fore.scale.y = 1;
    }
    if (bend > 0.01) {
      a.arm.rotation.x = -bend * 0.39;
      a.fore.rotation.x = -0.26 - bend * (0.41 + 0.19 * sin(m.step * 9));
      a.arm.rotation.z = k * 0.09;
    }
    if (jump > 0.04) a.arm.rotation.z = k * (0.24 + jump * 0.77);
    if (bike > 0.04) {
      a.hand.rotation.x = -0.47 * bike;
      a.hand.rotation.z = k * 0.09 * bike;
    } else a.hand.rotation.x = 0;
    if (act === "fish" || act === "give") {
      a.arm.rotation.x = -0.45;
      a.fore.rotation.x = -0.97;
      a.arm.rotation.z = -k * 0.054;
    }
  }
  if (opt.carry) {
    body.rotation.y = 0;
    body.rotation.x *= 0.18;
    if (opt.parcel === "花かご") {
      arms[1].arm.rotation.x = -0.28;
      arms[1].fore.rotation.x = -0.51;
      arms[1].arm.rotation.z = 0.265;
      arms[1].hand.rotation.z = 0;
      m.tray.position.set(0.36, 0.861, 0.267);
    } else if (opt.parcel?.includes("花束")) {
      arms.forEach(({ arm, fore, hand }, i) => {
        arm.rotation.x = -0.27;
        arm.rotation.z = i ? -0.15 : 0.15;
        fore.rotation.x = -1.33;
        fore.rotation.z = i ? -0.41 : 0.41;
        hand.rotation.z = 0;
      });
      m.tray.position.set(0, 1.08, 0.282);
    } else
      m.tray.position.y += root.position.y - 0.769 + 0.008 * sin(m.step * 2.8);
  }
  if (emote) {
    m.mood = emote === "look" ? "normal" : emote;
    m.talking = false;
    m.head.rotation.x = 0;
    m.head.rotation.y = 0;
    if (emote === "wave") {
      const a = arms[0];
      a.arm.rotation.z = -1.076;
      a.arm.rotation.x = -0.26;
      a.fore.rotation.set(-0.24, 0, -1.41 + 0.35 * sin(m.step * 7));
    }
  }
  skirt.rotation.x = -0.041 * walk - 0.11 * seated;
  m.flex?.(seated, w, Math.max(walk, jump));
  m.flexFar?.(seated, w, walk);
}
