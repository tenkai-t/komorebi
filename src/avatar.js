import { act, hemRig } from "./motion.js";
import { signature, decorate, gesture } from "./residents.js";
import { sculpt, silk, sin, cos, PI, arc, mix, abs, sat } from "./geometry.js";
import { portrait } from "./face.js";
import { hair, hairstyles } from "./adorn.js";
import { limbs, bodice, kimono, accents } from "./dress.js";

const HEAD_SCALE = 0.86;

export function atelier(T, sky, closet) {
  const bodyMat = silk(T, sky);
  function create(parent, opts, who = "") {
    const look = closet.normalize(opts),
      outfit = look.outfit,
      colors = closet.outfits[outfit];
    const p =
      who === "そら"
        ? { ...colors, accent: "#de925c", light: "#fff1d2" }
        : colors;
    const name =
      who ||
      { patty: "パティ", festival: "夏祭り", original: "オリジナル" }[
        look.character
      ];
    const root = new T.Group();
    root.name = "Atelier · " + name;
    let bones = [],
      anchors = [];
    function joint(label, x, y, z, parent = -1) {
      const b = new T.Bone(),
        id = bones.length;
      b.name = label;
      b.position.set(x, y, z);
      if (parent >= 0) {
        b.position.sub(anchors[parent]);
        bones[parent].add(b);
      } else root.add(b);
      bones.push(b);
      anchors.push(new T.Vec(x, y, z));
      return id;
    }
    const pelvis = joint("Hips", 0, 0.769, 0),
      chest = joint("Spine", 0, 0.95, 0, pelvis),
      head = joint("Neck", 0, 1.37, 0, chest);
    const robe = ["yukata", "festival"].includes(outfit),
      pants = ["blazer", "casual", "forest", "pajama"].includes(outfit),
      legWidth = robe ? 0.071 : 0.087;
    const B = {
      pelvis,
      chest,
      head,
      robe,
      pants,
      legWidth,
      skirt: joint("Hem", 0, 0.958, 0, pelvis),
      back: joint("Ribbon", 0, 0.958, -0.113, pelvis),
      wisp: joint("Fringe", 0, 1.626, 0, head),
      tail: joint("Hair", 0, 1.574, -0.14, head),
    };
    B.sides = [-1, 1].map((s) => {
      const x = s * legWidth,
        k = s === 1 ? "L" : "R";
      const hip = joint("Thigh" + k, x, 0.783, 0, pelvis),
        knee = joint("Knee" + k, x, 0.428, 0, hip),
        ankle = joint("Foot" + k, x, 0.091, 0, knee);
      const arm = joint("Shoulder" + k, s * 0.171, 1.245, 0, chest),
        fore = joint("Elbow" + k, s * 0.209, 1.05, 0, arm),
        hand = joint("Wrist" + k, s * 0.209, 0.836, 0, fore);
      return { hip, knee, ankle, arm, fore, hand };
    });
    const face = portrait(T, sky, bones[head], look, name);
    function make(low) {
      const g = sculpt(T, bones, low);
      limbs(g, B, look, p);
      bodice(g, B, look, p);
      if (B.robe) kimono(g, B, p);
      const { lock } = hair(
        g,
        head,
        B,
        look,
        name,
        closet.tones[look.hairColor],
      );
      hairstyles(g, B, look, lock, closet.tones[look.hairColor]);
      accents(g, B, look, p, name);
      signature(g, B, name);
      const mesh = new T.Skinned(g.finish(), bodyMat);
      mesh.name = name + " • " + (low ? "遠景" : "近景");
      mesh.frustumCulled = false;
      root.add(mesh);
      return mesh;
    }
    const detailed = make(false),
      far = who ? make(true) : null;
    if (far) far.visible = false;
    for (const body of [detailed, far]) {
      if (!body) continue;
      body.boundingSphere = body.geometry.boundingSphere.clone();
      body.boundingSphere.radius += 0.52;
      body.frustumCulled = true;
    }
    root.updateMatrixWorld(true);
    const skeleton = new T.Skeleton(bones);
    detailed.bind(skeleton);
    if (far) far.bind(skeleton);
    // Apply after both binds so the skinned hair and the attached face scale together.
    bones[head].scale.setScalar(HEAD_SCALE);
    parent.add(root);
    const tray = new T.Group();
    root.add(tray);
    tray.position.set(0.207, 1.114, 0.265);
    const arms = B.sides.map((s) => ({
      arm: bones[s.arm],
      fore: bones[s.fore],
      hand: bones[s.hand],
    }));
    const spring = { x: 0, v: 0 };
    const m = {
      root,
      bones,
      B,
      name,
      look,
      detailed,
      far,
      face,
      head: bones[head],
      body: bones[chest],
      skirt: bones[B.skirt],
      legs: B.sides.map((s) => bones[s.hip]),
      knees: B.sides.map((s) => bones[s.knee]),
      arms,
      tray,
      step: Math.random() * 3,
      gait: 0,
      pace: 0,
      blink: 2.3 + Math.random() * 2,
      flex: hemRig(detailed, B, look),
      flexFar: far ? hemRig(far, B, look) : null,
      dispose() {
        root.removeFromParent();
        face.dispose();
        skeleton.dispose();
        detailed.geometry.dispose();
        far?.geometry.dispose();
        tray.clear();
      },
      tick(dt, opt = {}) {
        const { speed = 0, carry = false, run = false } = opt;
        this.step += dt;
        this.blink -= dt;
        if (this.blink < -0.175) this.blink = 2.4 + Math.random() * 3.7;
        let t = this.step,
          amount = sat(speed / 1.3),
          f = 1 - Math.exp(-dt * 12);
        this.pace = mix(this.pace, amount, f);
        this.gait += dt * speed * (run ? 3.8 : 5.07);
        const w = sin(this.gait) * this.pace,
          sway = cos(this.gait) * this.pace;
        const lid =
          this.blink >= 0
            ? 0
            : Math.round(4 * sin((-this.blink * PI) / 0.175)) / 4;

        this.body.position.y = 0.181 + 0.004 * sin(2.8 * t);
        this.head.rotation.z = 0.021 * sin(t * 1.7);
        bones[pelvis].position.y =
          0.769 - 0.017 * this.pace * (1 + cos(this.gait * 2));
        for (let i = 0; i < 2; i++) {
          arms[i].fore.rotation.z = 0;
          const k = 2 * i - 1,
            leg = B.sides[i],
            bend = Math.max(0, -sway * k) * 0.63;
          bones[leg.hip].rotation.x =
            -k * w * (run ? 0.72 : 0.46) - 0.44 * bend;
          bones[leg.knee].rotation.x = bend;
          bones[leg.ankle].rotation.x = -bend * 0.6 + k * w * 0.33;
          arms[i].arm.rotation.z = k * (carry && i ? 0.031 : 0.204);
          arms[i].arm.rotation.x = carry && i ? -0.22 : 0.07 + k * w * 0.43;
          arms[i].fore.rotation.x = carry && i ? -1.48 : -0.19;
        }
        spring.v +=
          ((w * 0.115 +
            cos(t * 2) * 0.018 +
            sky.uWind.value * 0.043 -
            spring.x) *
            94 -
            13 * spring.v) *
          dt;
        spring.x += spring.v * dt;
        bones[B.wisp].rotation.z = spring.x * 0.26;
        bones[B.tail].rotation.x = spring.x * 0.56;
        this.skirt.rotation.set(-0.056 * this.pace, 0.057 * sway, 0.051 * w);
        bones[B.back].rotation.set(
          0.08 + 0.19 * this.pace + spring.x,
          0.088 * sway,
          spring.x,
        );
        this.tray.visible = carry;
        if (opt.resident) gesture(this, dt, opt.resident);

        if (carry) {
          const { arm, fore, hand } = arms[1];
          arm.rotation.x = -0.21;
          fore.rotation.x = -1.42;
          hand.rotation.z = -1.25;
          this.tray.position.set(0.223, 1.102, 0.291);
        } else arms[1].hand.rotation.z = 0;
        act(this, dt, opt, w);
        if (!far?.visible)
          face.draw(
            this.mood || "normal",
            lid,
            this.talking ? 0.4 + Math.round(sin(15 * t) * 2) * 0.18 : 0,
            Math.round((this.gaze || 0) * 2) / 2,
            this.down || 0,
          );
      },
    };
    decorate(T, m, bodyMat);
    m.tick(0);
    return m;
  }
  return { create, material: bodyMat };
}
