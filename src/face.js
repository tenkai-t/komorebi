import {
  PI,
  tau,
  sin,
  cos,
  bell,
  sat,
  arc,
  sqrt,
  abs,
  mix,
  sculpt,
  silk,
} from "./geometry.js";
export const profiles = {
  パティ: [1, 1, 0, 0, 0],
  夏祭り: [1, 0.97, 0.004, 0, 0],
  オリジナル: [1, 0.98, 0.002, 0, 0],
  はな: [1.055, 1.01, 0.008, -0.004, 0.003],
  そら: [1.035, 1.04, -0.006, 0.009, -0.002],
  ほし: [0.967, 0.94, 0.004, -0.001, -0.003],
  のの: [1.043, 1.075, 0.002, 0.001, 0.003],
  かえで: [0.972, 0.965, -0.005, 0.006, 0.001],
  ゆき: [1.01, 0.89, 0.006, -0.003, -0.003],
  りん: [0.986, 1, 0.007, -0.007, 0.001],
  店員: [0.964, 0.91, -0.004, 0.003, 0.001],
};
const eyes = {
  brown: ["#2c192c", "#814044", "#f5b459"],
  blue: ["#1d2244", "#536c9d", "#a3e4ff"],
  green: ["#17323d", "#3b8078", "#d3ee90"],
  black: ["#151228", "#333045", "#978caa"],
};
export function portrait(T, sky, head, look, name) {
  const [width, size, drop, brow, spread] = profiles[name] || profiles.パティ;
  const boy = look.gender === "boy";
  const g = sculpt(T, []),
    h = 1.579,
    top = 0.222,
    bottom = -0.207;
  const facePoint = (u, v) => {
    const a = tau * (u - 0.5),
      y = mix(bottom, top, v),
      f = cos(a),
      s = sin(a);
    const rr = sqrt(Math.max(0.0001, 1 - (y / (y > 0 ? top : -bottom)) ** 2));
    const w =
      0.199 *
      width *
      rr *
      (1 - 0.18 * arc(-0.062, -0.2, y) + 0.035 * bell(y + 0.061, 0.044));
    const x = w * s,
      z = 0.184 * rr * (f > 0 ? 1 + 0.2 * s * s : 1.04) * f;
    const ridge =
      0.023 * bell(x, 0.019) * bell(y + 0.048, 0.022) +
      0.009 * bell(x, 0.018) * bell(y + 0.021, 0.051);
    return [
      x,
      y + h,
      z +
        0.034 * arc(-0.1, -0.2, y) +
        Math.max(f, 0) *
          (ridge +
            0.012 * bell(y + 0.096, 0.042) * bell(x, 0.071) -
            0.006 * bell(y, 0.042) * bell(abs(x) - 0.075, 0.042)),
    ];
  };
  g.grid(72, 42, facePoint, "#ffffff");
  const geo = g.finish(false);
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext("2d"),
    tex = new T.Canvas(canvas);
  tex.colorSpace = T.sRGB;
  tex.anisotropy = 2;
  const mat = silk(T, sky, tex),
    mesh = new T.Mesh(geo, mat);
  mesh.name = "Portrait • " + name;
  mesh.position.y = -1.37;
  head.add(mesh);
  const ink = boy ? "#302231" : "#42202e",
    [dark, iris, light] = eyes[look.eyeColor] || eyes.brown;
  function gradient(a, b, y, z) {
    let f = ctx.createLinearGradient(0, y, 0, z);
    f.addColorStop(0, a);
    f.addColorStop(1, b);
    return f;
  }
  function oval(x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, tau);
    ctx.fill();
  }
  function blush(x, y, w, h, c) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w, h);
    let s = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    s.addColorStop(0, c);
    s.addColorStop(1, "#ff897000");
    oval(0, 0, 1, 1, s);
    ctx.restore();
  }
  function line(d, c, w) {
    ctx.lineCap = "round";
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.stroke(new Path2D(d));
  }
  function shape(d, c) {
    ctx.fillStyle = c;
    ctx.fill(new Path2D(d));
  }
  let old = "";
  function draw(mood = "normal", lid = 0, voice = 0, gaze = 0, down = 0) {
    let key = [mood, lid, voice, gaze, down].join(".");
    if (old === key) return;
    old = key;
    const smile = mood === "smile" || mood === "wave",
      shy = mood === "shy",
      surprise = mood === "wow",
      sleep = mood === "sleep",
      sad = mood === "worry";
    ctx.setTransform(
      canvas.width / (tau * 200),
      0,
      0,
      canvas.height / 429,
      canvas.width * 0.5,
      (top * 1000 * canvas.height) / 429,
    );
    ctx.fillStyle = gradient("#ffc4ae", "#ffe3d4", -114, -24);
    ctx.fillRect(-660, -230, 1320, 450);
    blush(0, 109, 154, 100, "#ffae9a48");
    blush(0, 46, 21, 16, "#ed787d7a");
    shape("M-5 50Q-1 55 3 51L-1 53Z", "#b66766");
    oval(-3, 45, 3, 1.7, "#fff8ea");
    for (const k of [-1, 1]) {
      ctx.save();
      ctx.scale(k, 1);
      blush(119, 53, 70, 30, shy ? "#fa627cbd" : "#fa788775");
      if (!boy)
        for (let j = 0; j < 3; j++)
          line("M" + (105 + j * 8) + " 56l4 -5", "#e77f847e", 1.4);
      ctx.translate(81 + spread * 1000, 5);
      ctx.rotate(drop * 8 + (sad || shy ? 0.14 : 0));
      ctx.save();
      ctx.translate(0, -54 - brow * 1000 - (surprise ? 13 : 0));
      ctx.rotate(sad ? 0.22 : boy ? -0.13 : 0);
      shape(
        "M-36 3 Q-6 -16 32 -2 Q42 1 45 7 Q11 -7 -26 6Q-32 7 -36 3",
        boy ? "#5a3d3d" : "#98575a",
      );
      ctx.restore();
      const open = sleep
        ? 0
        : (1 - lid) * (smile ? 0.79 : shy ? 0.78 : surprise ? 1.15 : 1);
      ctx.scale(size * (boy ? 0.97 : 1), size * (boy ? 0.82 : 1));
      if (open < 0.13) {
        line(smile ? "M-36 6 Q0 -23 41 4" : "M-37 1 Q-4 24 41 -3", ink, 5);
        line("M32 2l14 -5", ink, 3);
      } else {
        ctx.translate(0, (1 - open) * 10);
        ctx.save();
        ctx.scale(1, open);
        const outline =
          "M-40 8 C-36 -30 -8 -39 21 -31 Q43 -25 41 -2 Q32 30 -1 30 Q-32 31 -40 8";
        shape(outline, gradient("#e3bfc2", "#fffafa", -25, -7));
        ctx.save();
        ctx.clip(new Path2D(outline));
        ctx.translate(-4 + gaze * 11 * k, down * 10);
        const radius = surprise ? 20 : 27;
        oval(0, -3, radius + 2, 35, dark);
        const pigment = gradient(dark, light, -19, 28);
        pigment.addColorStop(0.56, iris);
        oval(0, -3, radius, 33, pigment);
        for (let j = 0; j < 10; j++) {
          const a = (j / 9) * 2.5 + 0.32;
          oval((radius - 5) * cos(a), 23 * sin(a) - 1, 1.1, 2.2, "#ffe8a33d");
        }
        oval(0, -5, 12, 21, dark);
        oval(0, -5, 8, 16, "#20172e");
        line("M-12 19Q0 27 12 19", light, 2.2);
        oval(-k * 11, -14, 7.7, 8.8, "#fffdf9");
        oval(-k * 3, -23, 3.1, 3.7, "#fffefd");
        oval(13 * k, 13, 3.5, 3.4, "#fffdf9");
        ctx.restore();
        ctx.restore();
        ctx.save();
        ctx.scale(1, open);
        line("M-33 -23 Q2 -50 32 -30", "#b76a697c", 2);
        shape(
          "M-41 8 C-36 -38 5 -45 32 -33 Q42 -29 51 -40 Q50 -30 44 -26 L55 -29 Q49 -21 43 -19 Q46 -10 40 2 C38 -33 -21 -43 -41 8",
          ink,
        );
        if (!boy) shape("M29 -28 Q37 -33 36 -42 Q43 -38 39 -29Z", ink);
        line("M16 27 Q33 22 38 10", "#7b4145", 2.1);
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.save();
    ctx.translate(0, 93);
    if (surprise) {
      oval(0, 0, 10, 14, "#813b50");
      oval(0, 6, 7, 6, "#e68085");
    } else if (smile || voice > 0) {
      ctx.scale(smile ? 1 : 0.79, smile ? 1 : voice);
      shape("M-32 -7 Q-2 -2 32 -8 Q16 40 -8 24 Q-21 16 -32 -7", "#8f374f");
      shape("M-17 12 Q-3 1 18 13 Q1 40 -17 12", "#ff9291");
      shape("M-28 -6 Q0 -3 29 -7 L22 -1 Q1 4 -24 -1Z", "#fff9f3");
    } else
      line(
        sad
          ? "M-18 4Q0 -7 18 4"
          : sleep
            ? "M-10 1Q0 3 10 1"
            : "M-24 -4Q0 10 24 -5",
        "#983f50",
        3.1,
      );
    ctx.restore();
    tex.needsUpdate = true;
  }
  draw();
  return {
    draw,
    mesh,
    dispose() {
      tex.dispose();
      mat.dispose();
      geo.dispose();
    },
  };
}
