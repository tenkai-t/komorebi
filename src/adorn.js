function hairstyles(g, B, look, lock, tone) {
  const { base, shine, shade } = tone,
    b = B.tail;
  const style = look.hairstyle;
  const bag = look.accessory === "backpack";
  if (style === "ponytail" || style === "twintail") {
    for (let s of style === "ponytail" ? [0] : [-1, 1]) {
      const x = 0.197 * s,
        z = s ? -0.117 : -0.218;
      g.oval(b, ruby, [x, 1.642, z], [0.075, 0.063, 0.07], 14, 8);
      for (let i = -2; i <= 2; i++) {
        const off = 0.035 * i;
        lock(
          b,
          [
            [x, 1.64, z],
            [x + off + s * 0.054, 1.692, z - 0.1],
            [x + off + s * 0.089, 1.544, z - 0.167],
            [x + off + s * 0.1, 1.34 + off, z - (bag ? 0.255 : 0.182)],
            [
              x + off * 1.25 + s * 0.063 + 0.021,
              1.189 + 0.044 * abs(i),
              z - (bag ? 0.22 : 0.116),
            ],
          ],
          [0.023, 0.048, 0.048, 0.04, 0.003],
          [i * 0.25, 0, -1],
          0.96,
          i,
        );
      }
    }
  }
  if (style === "braid") {
    for (let i = 0; i < 9; i++) {
      g.oval(
        b,
        i % 2 ? shade : base,
        [
          sin(i * PI + 0.6) * 0.024,
          1.439 - i * 0.051,
          bag ? -0.255 - 0.023 * i : -0.238,
        ],
        [0.047, 0.061, 0.041],
        12,
        8,
        i % 2 ? 0.54 : -0.54,
        0.18,
      );
    }
    bow(g, b, 0, 1.021, bag ? -0.468 : -0.278, 0.56, -1, ruby, pearl);
    lock(
      b,
      [
        [0, 1.02, bag ? -0.45 : -0.24],
        [0, 0.972, bag ? -0.46 : -0.239],
        [0.028, 0.879, bag ? -0.44 : -0.19],
      ],
      [0.023, 0.042, 0.001],
      [0, 0, -1],
      0.7,
    );
  }
  if (style === "long") {
    for (let i = -6; i <= 6; i++) {
      const x = 0.036 * i,
        z = -0.243 + i * i * 0.0048;
      lock(
        b,
        [
          [x * 0.66, 1.761, z * 0.63],
          [x, 1.593, z],
          [x * 0.97, 1.418, z - 0.009],
          [x * 1.09, 1.227, z - (bag ? 0.138 : 0.05)],
          [x * 1.16, 1.06, z - (bag ? 0.163 : 0.046)],
          [
            x * 1.22 - 0.021,
            0.909 + 0.067 * cos(i * 1.3),
            z - (bag ? 0.16 : 0.08),
          ],
        ],
        [0.012, 0.054, 0.054, 0.056, 0.04, 0.001],
        [x * 3, 0, -1],
        0.67,
        i,
      );
    }
  }
}

import {
  PI,
  sin,
  cos,
  tau,
  bell,
  arc,
  abs,
  sqrt,
  curve,
  mix,
} from "./geometry.js";
export const gold = "#d99643",
  pearl = "#fff2cb",
  ruby = "#bf3456",
  skin = "#ffd9c6";
export function petals(g, b, x, y, z, s = 1, k = 1, c = "#fff2d6") {
  for (let i = 0; i < 5; i++) {
    let a = (tau * i) / 5;
    g.oval(
      b,
      c,
      [x + sin(a) * 0.018 * s, y + cos(a) * 0.018 * s, z],
      [0.012 * s, 0.018 * s, 0.007 * s],
      8,
      5,
      -a,
      0.1,
    );
  }
  g.oval(
    b,
    gold,
    [x, y, z + 0.006 * k * s],
    [0.011 * s, 0.011 * s, 0.008 * s],
    9,
    5,
    0,
    0.72,
  );
}
export function bow(g, b, x, y, z, s, k, c, trim, tilt = 0) {
  const at = (a, d, e) => [
    x + s * (a * cos(tilt) - d * sin(tilt)),
    y + s * (a * sin(tilt) + d * cos(tilt)),
    z + k * s * e,
  ];
  for (let side of [-1, 1])
    for (let tail of [true, false]) {
      g.grid(
        8,
        g.steps(14),
        (u, v) => {
          let q = 2 * u - 1;
          const [a, d, e, w] = tail
            ? curve(
                [
                  [0.006, 0, 0.003, 0.015],
                  [0.034, -0.038, 0, 0.02],
                  [0.059, -0.081, 0.013, 0.023],
                  [0.063, -0.124, 0.021, 0.026],
                ],
                v,
              )
            : curve(
                [
                  [0.009, 0, 0.002, 0.014],
                  [0.055, 0.016, 0.008, 0.026],
                  [0.099, 0.022, 0, 0.035],
                  [0.105, 0.022, 0.024, 0.034],
                  [0.071, 0.014, 0.047, 0.029],
                  [0.014, 0.001, 0.025, 0.013],
                ],
                v,
              );
          return tail
            ? at(
                side * (a + w * q),
                d + w * q * 0.46 + v ** 10 * (1 - abs(q)) * 0.016,
                e + 0.005 * sin(q * 4) + v * (k < 0 ? 0.091 : 0),
              )
            : at(side * a, d + q * w, e + 0.009 * sin(q * 5) * sin(PI * v));
        },
        (u, v) =>
          g.blend(
            c,
            trim,
            abs(u - 0.5) > 0.43 ? 0.76 : 0.16 + 0.12 * cos(u * 11 + v * 4),
          ),
        b,
        0.34,
      );
    }
  g.oval(
    b,
    gold,
    at(0, 0, 0.033),
    [0.028 * s, 0.032 * s, 0.013 * s],
    14,
    8,
    0,
    0.8,
  );
  g.oval(
    b,
    c,
    at(0, 0, 0.043),
    [0.019 * s, 0.022 * s, 0.009 * s],
    12,
    7,
    0,
    0.9,
  );
  g.oval(
    b,
    pearl,
    at(-0.006, 0.008, 0.05),
    [0.005 * s, 0.006 * s, 0.004 * s],
    6,
    4,
  );
}
export function hair(g, b, links, look, who, tone) {
  const { strand, oval, loft, blend, low } = g,
    { base, shade, shine } = tone;
  const deep = blend(shade, "#341b36", 0.44),
    light = blend(shine, "#ffe3d0", 0.22),
    style = look.hairstyle;
  const bob = style === "bob",
    short = style === "short",
    buns = style === "buns",
    hat = ["straw", "cap"].includes(look.accessory);
  const tilt =
    {
      はな: -0.02,
      そら: 0.025,
      ほし: -0.04,
      ゆき: 0.02,
      店員: 0.046,
      りん: -0.031,
      かえで: 0.028,
    }[who] || 0;
  function lock(bind, path, radii, axis = [0, 0, 1], ratio = 0.42, seed = 0) {
    strand(
      bind,
      (u, v) => {
        const high = bell(
            v - 0.42 - 0.04 * cos(seed * 7) - 0.033 * sin(19 * u),
            0.057,
          ),
          t = cos(tau * u);
        return blend(
          blend(
            deep,
            base,
            0.38 + 0.57 * t + 0.12 * sin(v * PI) + 0.08 * cos(17 * u),
          ),
          light,
          0.65 * high +
            0.17 * bell(v - 0.37, 0.26) * t +
            0.11 * bell(v - 0.83, 0.11),
        );
      },
      path,
      radii,
      low ? 9 : 10,
      14,
      ratio,
      0.15,
      axis,
    );
    if (!low && radii[1] > 0.026 && abs(axis[0]) < 0.57) {
      const trace = Array.from({ length: 7 }, (_, i) => {
        const t = 0.14 + i * 0.104,
          p = curve(path, t),
          r =
            curve(
              radii.map((w) => [w]),
              t,
            )[0] * ratio;
        return p.map((x, j) => x + axis[j] * r * 1.01);
      });
      strand(
        bind,
        blend(base, light, 0.35),
        trace,
        [0.0001, 0.0016, 0.0002],
        4,
        7,
      );
    }
  }
  function ear(s) {
    oval(
      b,
      skin,
      [s * 0.195, 1.509, 0.026],
      [0.033, 0.05, 0.032],
      14,
      8,
      -s * 0.2,
    );
    oval(
      b,
      "#ec9991",
      [s * 0.207, 1.507, 0.05],
      [0.013, 0.028, 0.009],
      9,
      6,
      -s * 0.25,
    );
  }
  if (look.gender === "boy") {
    ear(-1);
    ear(1);
    croppedHair(g, links, style, hat, tone, lock);
    return;
  }
  g.grid(
    g.steps(40),
    g.steps(15),
    (u, v) => {
      const a = u * tau,
        t = v * (2.85 - 1.77 * arc(-0.04, 0.88, cos(a)));
      return [
        0.224 * sin(a) * sin(t),
        1.579 + 0.247 * cos(t),
        -0.018 + 0.224 * cos(a) * sin(t),
      ];
    },
    (u, v) => blend(deep, base, 0.82 + 0.1 * cos(tau * u * 19) - 0.6 * v * v),
    b,
    0.18,
    true,
    true,
  );
  for (let i = -6; i <= 6; i++) {
    let a = PI + i * 0.243,
      l = bob ? 0.105 : 0;
    const pt = (t, r, y) => [sin(t) * r, y, -0.018 + cos(t) * r];
    lock(
      b,
      [
        [tilt, 1.824, -0.021],
        pt(a - 0.13, 0.16, 1.764),
        pt(a, 0.218, 1.62),
        pt(a + 0.046, 0.206, 1.492),
        pt(a + 0.13, 0.146 + l * 0.52, 1.396 - l + 0.018 * sin(2 * i)),
      ],
      [0.008, 0.032, 0.043, 0.042, 0.0005],
      [sin(a), 0, cos(a)],
      0.52,
      i,
    );
  }
  for (const s of [-1, 1]) {
    ear(s);
    if (!short)
      oval(
        b,
        gold,
        [s * 0.206, 1.477, 0.057],
        [0.009, 0.014, 0.009],
        9,
        5,
        0,
        0.8,
      );
    let end = short ? 1.514 : bob ? 1.345 : 1.381;
    lock(
      b,
      [
        [s * 0.04 + tilt, 1.815, 0.037],
        [s * 0.162, 1.742, 0.109],
        [s * 0.187, 1.613, 0.106],
        [s * 0.175, 1.521, 0.113],
        [s * 0.148, 1.466 + (short ? 0.09 : 0), 0.138],
      ],
      [0.009, 0.05, 0.04, 0.025, 0.001],
      [s * 0.42, 0, 0.9],
      0.57,
      s,
    );
    lock(
      links.wisp,
      [
        [s * 0.167, 1.71, 0.117],
        [s * 0.194, 1.575, 0.099],
        [s * 0.179, 1.493, 0.116],
        [s * 0.196, end + 0.041, 0.094],
        [s * 0.175, end, 0.127],
      ],
      [0.016, 0.016, 0.013, 0.008, 0.001],
      [s * 0.46, 0, 0.88],
      0.6,
      s + 2,
    );
    if (bob)
      for (let j = 0; j < 3; j++)
        lock(
          b,
          [
            [s * 0.163, 1.73, 0.05],
            [s * (0.209 + j * 0.008), 1.595, 0.056 - j * 0.057],
            [s * (0.216 + j * 0.008), 1.414, 0.066 - j * 0.065],
            [s * 0.165, 1.327 + j * 0.015, 0.06 - j * 0.056],
          ],
          [0.018, 0.047, 0.05, 0.001],
          [s * 0.88, 0, 0.47],
          0.65,
          j,
        );
  }
  const mirror = ["はな", "ゆき", "かえで", "店員"].includes(who) ? -1 : 1;
  for (let i = 0; i < 6; i++) {
    let x = [-0.157, -0.126, -0.102, -0.068, -0.017, 0.154][i],
      end =
        [1.568, 1.605, 1.616, 1.624, 1.639, 1.643][i] +
        (short ? 0.013 : 0) +
        (who === "そら" ? 0.02 : 0);
    let m = [-0.168, -0.131, -0.083, -0.033, 0.021, 0.102][i];
    const pt = (x, y, r) => [
        mirror * x + tilt * (y - 1.56) * 2.4,
        y,
        sqrt(Math.max(0.003, r * r - x * x)),
      ],
      rr = i === 5 ? 0.059 : 0.043;
    lock(
      b,
      [
        pt(0.023, 1.811, 0.07),
        pt(m * 0.62, 1.779, 0.151),
        pt(m, 1.716, 0.202),
        pt((m + x) * 0.5, end + 0.035, 0.216),
        pt(x, end, 0.207),
      ],
      [0.022, rr, rr, 0.68 * rr, 0.0008],
      [mirror * m * 2, 0, 1],
      0.54,
      i,
    );
  }
  if (!short)
    for (let j = 0; j < 2; j++) {
      let pts = [-1, 0, 1].map((v) => {
        let x = 0.118 + 0.037 * v;
        return [
          mirror * x,
          1.685 + j * 0.018 + v * (j ? 0.015 : -0.015),
          sqrt(0.229 ** 2 - x * x) + 0.03,
        ];
      });
      strand(b, gold, pts, 0.0045, 6, 6, 1, 0.91);
    }
  if (buns || style === "sideUpdo")
    for (const s of style === "sideUpdo" ? [1] : [-1, 1]) {
      const bind = links.tail,
        x = s * (buns ? 0.203 : 0.175),
        z = buns ? -0.114 : -0.177,
        y = buns ? 1.45 : 1.483,
        r = buns ? 0.102 : 0.127;
      oval(bind, shade, [x, y, z], [r, r * 0.96, r], 18, 12);
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6,
          pts = Array.from({ length: 7 }, (_, j) => {
            const t = (j * PI) / 6,
              l = a + j * 0.205;
            return [
              x + s * (r * sin(t) * sin(l)),
              y + r * cos(t) * 0.96,
              z + r * sin(t) * cos(l),
            ];
          });
        lock(
          bind,
          pts,
          [0.012, 0.036, 0.054, 0.032, 0.005],
          [s * sin(a + 0.62), 0, cos(a + 0.62)],
          0.32,
          i,
        );
      }
      petals(g, bind, x - s * 0.006, y + 0.039, z + r + 0.023, 1.05);
      petals(g, bind, x + s * 0.04, y + 0.021, z + r + 0.019, 0.68);
      if (!buns)
        bow(
          g,
          bind,
          x + 0.074,
          y + 0.031,
          z + 0.069,
          0.86,
          1,
          ruby,
          "#ffb799",
          -0.3,
        );
    }
  if (look.outfit === "patisserie" && !hat && who !== "そら") {
    const cap = (p, a, v) => [
      p[0],
      p[1] + 0.031 + p[0] * 0.184 + 0.003 * cos(6 * a) * v,
      p[2] + 0.041,
    ];
    loft(
      b,
      "#693047",
      [
        [1.754, 0.185, 0.165, -0.031],
        [1.803, 0.208, 0.188, -0.045],
        [1.838, 0.228, 0.19, -0.062, -0.021],
        [1.882, 0.185, 0.156, -0.067, -0.038],
        [1.901, 0.102, 0.091, -0.068, -0.048],
        [1.91, 0, 0, -0.07, -0.045],
      ],
      36,
      cap,
      0.09,
    );
    loft(
      b,
      ruby,
      [
        [1.762, 0.192, 0.17, -0.029],
        [1.793, 0.209, 0.19, -0.035],
      ],
      40,
      cap,
    );
    g.grid(
      g.steps(105),
      4,
      (u, v) => {
        const a = u * tau,
          r = 0.213 + 0.008 * sin(a * 20) + v * 0.006;
        return [
          r * sin(a),
          1.773 + r * sin(a) * 0.184 + v * 0.04 + 0.007 * cos(20 * a),
          0.012 + (r - 0.006) * cos(a),
        ];
      },
      (u) => blend("#ce8a7e", pearl, 0.55 + 0.42 * cos(20 * tau * u)),
      b,
      0.05,
      true,
    );
    bow(g, b, -0.205, 1.754, 0.128, 0.83, 1, ruby, "#ffa8ab", 0.47);
  }
  hairstyles(g, links, look, lock, tone);
}

// Layered cuts share a hairline that clears the ears and follows the nape.
function croppedHair(g, links, style, hat, tone, lock) {
  const { head, wisp } = links,
    bob = style === "bob",
    spikes = style === "spiky";
  const part = bob ? -0.014 : spikes ? -0.04 : 0.057;
  const edge = (a) => {
    const side = arc(0.945, 0.38, cos(a)),
      back = arc(0.06, -0.68, cos(a));
    return 1.02 + 0.6 * side + (bob ? 0.78 : 0.61) * back;
  };
  const scalp = (a, t, extra = 0) => [
    (0.216 + extra) * sin(a) * sin(t),
    1.579 + (0.239 + extra) * cos(t),
    -0.009 + (0.208 + extra) * cos(a) * sin(t),
  ];
  g.grid(
    g.steps(48),
    g.steps(16),
    (u, v) => scalp(tau * u, v * edge(tau * u)),
    (u, v) =>
      g.blend(
        tone.shade,
        tone.base,
        0.85 - 0.7 * v * v + 0.09 * cos(16 * tau * u),
      ),
    head,
    0.13,
    true,
    true,
  );

  // Staggered ends break up the silhouette, tapering just behind the ears.
  for (let i = -8; i <= 8; i++) {
    const a = PI + 0.258 * i,
      temple = Math.abs(i) >= 6,
      end = edge(a),
      wave = sin(i * 2.36 + 0.5),
      tip = scalp(
        a + wave * 0.065 + 0.044,
        end + 0.13 + 0.068 * wave,
        spikes ? 0.025 : 0.006,
      );
    if (bob) {
      tip[1] -= temple ? 0.112 : 0.04;
      tip[0] *= temple ? 0.92 : 1.03;
    }
    lock(
      head,
      [
        [part * 0.64, 1.805, -0.058],
        scalp(a - 0.14, 0.68, 0.003),
        scalp(a - 0.056, 1.24, 0.009),
        scalp(a, end - 0.17, 0.006),
        tip,
      ],
      [0.014, 0.036, 0.044, 0.036, 0.0004],
      [sin(a), 0.32, cos(a)],
      0.43,
      i,
    );
  }
  for (const s of [-1, 1]) {
    const side = (x, y, z) => [s * x, y, z];
    lock(
      head,
      [
        side(0.079, 1.78, 0.076),
        side(0.158, 1.717, 0.112),
        side(0.184, 1.616, 0.097),
        side(0.18, 1.563, 0.093),
        side(bob ? 0.164 : 0.177, bob ? 1.435 : 1.506, 0.104),
      ],
      [0.02, 0.042, 0.039, 0.027, 0.0005],
      [s * 0.8, 0, 0.53],
      0.45,
      6 + s,
    );
    if (bob) {
      lock(
        head,
        [
          side(0.067, 1.796, 0.044),
          side(0.17, 1.726, 0.049),
          side(0.211, 1.598, 0.065),
          side(0.202, 1.473, 0.055),
          side(0.157, 1.399, 0.024),
        ],
        [0.013, 0.052, 0.065, 0.048, 0.001],
        [s, 0, 0.37],
        0.47,
        s,
      );
    }
  }

  // Each fringe runs from the part to a different point over the brow.
  const fringe = bob
    ? [
        [-0.178, -0.182, 1.527],
        [-0.142, -0.158, 1.572],
        [-0.096, -0.13, 1.596],
        [-0.058, -0.088, 1.632],
        [0.037, 0.054, 1.601],
        [0.076, 0.11, 1.626],
        [0.123, 0.163, 1.558],
        [0.171, 0.18, 1.502],
      ]
    : spikes
      ? [
          [-0.163, -0.182, 1.584],
          [-0.125, -0.157, 1.64],
          [-0.071, -0.108, 1.652],
          [-0.026, -0.042, 1.63],
          [0.02, 0.062, 1.655],
          [0.079, 0.128, 1.647],
          [0.123, 0.162, 1.611],
          [0.166, 0.18, 1.565],
        ]
      : [
          [-0.16, -0.186, 1.563],
          [-0.121, -0.148, 1.613],
          [-0.082, -0.114, 1.65],
          [-0.043, -0.087, 1.633],
          [0.003, -0.041, 1.597],
          [0.046, 0.008, 1.648],
          [0.115, 0.159, 1.63],
          [0.162, 0.18, 1.56],
        ];
  const front = (x, y, r) => [x, y, sqrt(Math.max(0.002, r * r - x * x))];
  fringe.forEach(([x, tip, y], i) => {
    const outer = abs(x) > 0.15,
      r = 0.041 + 0.005 * sin(i * 4.4),
      peak = hat ? 0 : spikes ? 0.009 : 0.004;
    lock(
      wisp,
      [
        [part, 1.798, 0.041],
        front(mix(part, x, 0.56), 1.771 + peak, 0.142),
        front(x, 1.714, 0.197 + peak),
        front(mix(x, tip, 0.68), mix(y, 1.714, 0.4), outer ? 0.209 : 0.218),
        front(tip, y, outer ? 0.202 : 0.206),
      ],
      [0.016, r, r, r * 0.58, 0.0005],
      [x * 3, 0.23, 1],
      0.45,
      i + 3,
    );
  });
  if (hat || bob) return;
  // Offset the tips along the flow of the hair rather than a radial fan.
  const flick = (path, w, id, axis = [0, 0, 1]) =>
    lock(head, path, [w * 0.56, w, w * 0.62, 0.0004], axis, 0.61, id);
  if (!spikes) {
    flick(
      [
        [0.086, 1.765, -0.033],
        [0.014, 1.799, -0.036],
        [-0.062, 1.816, -0.047],
        [-0.139, 1.802, -0.043],
      ],
      0.032,
      4,
    );
    flick(
      [
        [0.055, 1.781, 0.012],
        [-0.008, 1.805, 0.01],
        [-0.043, 1.83, 0.012],
        [-0.064, 1.846, 0.013],
      ],
      0.025,
      5,
    );
    return;
  }
  flick(
    [
      [-0.07, 1.751, 0.03],
      [-0.034, 1.806, 0.033],
      [-0.006, 1.85, 0.023],
      [0.046, 1.893, 0.012],
    ],
    0.063,
    1,
  );
  flick(
    [
      [0.016, 1.753, 0.019],
      [0.063, 1.805, 0.023],
      [0.115, 1.835, 0.022],
      [0.149, 1.865, 0.009],
    ],
    0.056,
    2,
  );
  flick(
    [
      [-0.031, 1.741, -0.062],
      [-0.088, 1.785, -0.055],
      [-0.152, 1.809, -0.025],
      [-0.181, 1.843, 0.002],
    ],
    0.064,
    3,
  );
  for (const s of [-1, 1]) {
    const at = (x, y, z) => [s * x, y + (s === 1 ? 0.014 : 0), z];
    flick(
      [
        at(0.103, 1.732, 0.055),
        at(0.163, 1.749, 0.061),
        at(0.198, 1.758, 0.064),
        at(0.25, 1.776, 0.041),
      ],
      0.052,
      4 + s,
    );
    flick(
      [
        at(0.147, 1.697, -0.035),
        at(0.19, 1.693, -0.027),
        at(0.222, 1.69, -0.044),
        at(0.263, 1.708, -0.082),
      ],
      0.049,
      7 + s,
    );
    flick(
      [
        at(0.125, 1.747, -0.081),
        at(0.12, 1.763, -0.133),
        at(0.116, 1.775, -0.175),
        at(0.119, 1.81, -0.215),
      ],
      0.05,
      9 + s,
      [s, 0, 0],
    );
    flick(
      [
        at(0.123, 1.738, -0.108),
        at(0.141, 1.682, -0.142),
        at(0.156, 1.631, -0.187),
        at(0.186, 1.593, -0.206),
      ],
      0.049,
      12 + s,
      [s, 0, 0],
    );
  }
  flick(
    [
      [0, 1.783, -0.054],
      [-0.011, 1.798, -0.109],
      [0.001, 1.821, -0.166],
      [0.031, 1.834, -0.198],
    ],
    0.052,
    14,
    [1, 0, 0],
  );
}
