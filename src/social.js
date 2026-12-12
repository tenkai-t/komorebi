import { PI, sin, cos, mix, abs, arc } from "./geometry.js";
const el = (id) => document.getElementById(id);
const plain = (s) => s.replaceAll("<wbr>", "").replace(/<[^>]+>/g, "");
export function setupSocial(T, api) {
  const { hero, people, clerk, camera, store, sky, world } = api;
  const ui = el("ui");
  ui.insertAdjacentHTML(
    "beforeend",
    `
 <section id="talk" hidden aria-live="polite"><header><b id="speaker"></b><span id="hearts"></span><button id="bye" aria-label="会話を終える">×</button></header><p id="words"></p><div class="buttons" id="answers"></div></section>
 <div class="buttons" id="poses"><button data-pose="">自由</button><button data-pose="look">目線</button><button data-pose="smile">笑顔</button><button data-pose="wave">手を振る</button><button id="together">いっしょに</button></div>`,
  );
  let current = null,
    partner = null,
    pose = "",
    startYaw = 0,
    photoState = null,
    restore = null,
    frame = null,
    latest = null,
    lock = false;
  const actors = people.actors;
  const object = (a) => a.model.root.parent;
  function nearby() {
    return actors
      .filter((a) => object(a).position.distanceTo(hero.root.position) < 4.4)
      .sort(
        (a, b) =>
          object(a).position.distanceTo(hero.root.position) -
          object(b).position.distanceTo(hero.root.position),
      )[0];
  }
  function restorePhoto() {
    if (photoState && partner) {
      const r = object(partner);
      r.position.copy(photoState.p);
      r.rotation.y = photoState.yaw;
      partner.pause = 0.45;
      partner.faceT = 0;
      partner.lastX = r.position.x;
      partner.lastZ = r.position.z;
    }
    if (photoState) hero.root.rotation.y = photoState.hero;
    photoState = null;
    partner = null;
  }
  const near = camera.near;
  function resetView() {
    camera.near = near;
    camera.updateProjectionMatrix();
    if (restore) {
      api.restore(restore);
      restore = null;
    }
    frame = null;
    latest = null;
  }
  function shoot(state) {
    restorePhoto();
    pose = "";
    pick("");
    if (!state) {
      resetView();
      return;
    }
    el("toast").classList.remove("show");
    restore = api.snapshot();
    const n = nearby();
    el("together").disabled = !n || api.busy();
    el("together").textContent = n ? n.name + "と並ぶ" : "住人の近くで並べるよ";
  }
  function pick(v) {
    pose = v;
    if (!v && photoState) {
      restorePhoto();
      frame = null;
      latest = null;
    }
    for (const b of el("poses").querySelectorAll("[data-pose]"))
      b.classList.toggle("chosen", b.dataset.pose === v);
    el("together").classList.toggle("chosen", !!partner);
  }
  for (const b of el("poses").querySelectorAll("[data-pose]"))
    b.onclick = () => pick(b.dataset.pose);
  el("together").onclick = () => {
    if (partner) {
      restorePhoto();
      pick("look");
      return;
    }
    const other = nearby();
    if (!other || api.busy()) return;
    let p = hero.root.position,
      dir = camera.position.clone().sub(p);
    dir.y = 0;
    dir.normalize();
    let possible = null;
    for (let k of [1, -1]) {
      const x = p.x + dir.z * 0.844 * k,
        z = p.z - dir.x * 0.844 * k,
        y = world.coll.groundAt(x, z, p.y + 0.3, 0.75);
      if (!Number.isFinite(y) || abs(y - p.y) > 0.31) continue;
      const dest = world.coll.resolve(x, z, 0.31, y + 0.04, 1.6);
      if (Math.hypot(dest.x - x, dest.z - z) < 0.19) {
        possible = new T.Vec(x, y, z);
        break;
      }
    }
    if (!possible) {
      api.notify("少し広い場所で並ぼう");
      return;
    }
    partner = other;
    const group = object(partner);
    photoState = {
      p: group.position.clone(),
      yaw: group.rotation.y,
      hero: hero.root.rotation.y,
    };
    group.position.copy(possible);
    partner.pause = 10000;
    partner.faceT = 0;
    partner.lastX = possible.x;
    partner.lastZ = possible.z;
    group.rotation.y = hero.root.rotation.y = Math.atan2(dir.x, dir.z);
    pick(pose || "smile");
  };
  function close() {
    if (!current) return;
    current.concerned = false;
    current.faceT = 0;
    current.pause = 0.65;
    current = null;
    document.body.classList.remove("chatting");
    el("talk").hidden = true;
    resetView();
  }
  el("bye").onclick = close;
  function show(sentence, buttons) {
    el("words").textContent = plain(sentence);
    el("answers").replaceChildren();
    for (const [label, run, selected] of buttons) {
      const b = document.createElement("button");
      b.textContent = label;
      if (selected) b.className = "chosen";
      b.onclick = () => {
        if (!current || !b.isConnected) return;
        run();
      };
      el("answers").append(b);
    }
    const level = Math.min(
      5,
      Math.max(0, Math.floor(store.data.friends[current.name] || 0)),
    );
    el("hearts").textContent = "♥".repeat(level) + "♡".repeat(5 - level);
  }
  function open(name) {
    if (photoState || pose || document.body.classList.contains("photo")) return;
    if (current) return;
    const actor = actors.find((a) => a.name === name);
    if (!actor) return;
    document.exitPointerLock?.();
    current = actor;
    restore = api.snapshot();
    actor.pause = 1;
    actor.concerned = false;
    el("speaker").textContent = name;
    document.body.classList.add("chatting");
    el("talk").hidden = false;
    const d = object(actor).position.clone().sub(hero.root.position);
    startYaw = Math.atan2(d.x, d.z);
    actor.faceT = 0.8;
    actor.faceYaw = startYaw + PI;
    home();
  }
  const destinations = {
    はな: "花屋の前、小さな花車のそば",
    そら: "噴水広場の東、喫茶店の前",
    ほし: "東の丘にある展望台",
    のの: "街門を出て、川向こうの野花畑",
    かえで: "パティスリーから下る坂の分かれ道",
    ゆき: "広場の東から丘の坂道まで",
    りん: "広場の西から南の街門まで",
  };
  const stories = {
    はな: [
      "五色の花瓶",
      "届けてくれた花を、店先の花瓶に生けたよ。真ん中の黄色い花、背くらべで一等賞ね。",
      (d) =>
        d.bagVeg || d.farmStart?.some(Boolean)
          ? "畑のかぼちゃも、こんな色の花をつけたかな。"
          : "種ができたら、来年は花車いっぱいに咲かせたいな。",
    ],
    そら: [
      "ほどけない約束",
      "今日は、なくさないように結んできたよ。ちょうちょみたいに見える？",
      (d) =>
        d.cat
          ? "さっき、猫がこのリボンをじっと見てたよ。今度いっしょに遊ぼうね。"
          : "この髪で一緒に写真を撮ろうよ。噴水の水玉も入るかな！",
    ],
    ほし: [
      "夕焼けのつづき",
      "あの写真と同じ場所に、いちばん星を見つけたの。夕日が置いていった小さな灯りみたい。",
      (d) =>
        d.stars.length
          ? "見つけた星座のこと、今度教えてね。"
          : "今夜、晴れたら一緒に星を探さない？",
    ],
    のの: [
      "花のものさし",
      "あの背の高い花、今日も少し伸びてたよ。私、つま先立ちでも届かなくなっちゃった。",
      (d) =>
        d.fishCaught
          ? "川の魚からも見えてるかな。今度釣りをするとき、見てみてね。"
          : "川の向こうからでも見つけられるよ。帰り道に振り向いてみて！",
    ],
    かえで: [
      "旅の目印",
      "道標が読めるって教えてくれて、ほっとしたわ。迷っていた旅人も、無事に帰れたそうよ。",
      (d) =>
        d.museum.length
          ? "次は博物館の展示を見に来るんだって。あなたの集めた宝物、きっと喜ぶわ。"
          : "今度は博物館までの道も教えてあげよう。",
    ],
    ゆき: [
      "散歩道の色見本",
      "三つの花だまりの色で、布を染めてみたの。一枚だけ、朝の光で色が変わるのよ。",
      (d) =>
        d.homeItems.length
          ? "模様替えしたお部屋には、どんな色のカーテンが似合うかしら。"
          : "小さなクッションに仕立てて、お部屋に置きたいな。",
    ],
    りん: [
      "風の返事",
      "お参りしてくれた日の帰り道、森から鈴の音がしたの。ありがとう、って聞こえたよ。",
      () =>
        api.event()
          ? "今日は" +
            api.event() +
            "。あなたにも、すてきなことがありますように。"
          : "今度は私が、あなたの旅の無事をお願いする番ね。",
    ],
  };
  const dayWait = (n) =>
    n === "そら" && store.data.fulfilled?.[n] === api.day();
  const back = () => [
    ["戻る", home],
    ["またね", close],
  ];
  function story() {
    const n = current.name,
      [title, line, after] = stories[n];
    if (dayWait(n))
      return show("リボン、明日つけてくるね。楽しみにしてて！", back());
    show(line, [
      [
        "続きを聞く",
        () => {
          store.update({ stories: { ...store.data.stories, [n]: 1 } });
          show(after(store.data), [
            [
              "一緒に撮る",
              () => {
                close();
                el("photoBtn").click();
                el("together").click();
              },
            ],
            ...back(),
          ]);
        },
        true,
      ],
      ["またね", close],
    ]);
  }
  function inventory() {
    const d = store.data;
    return [
      ["野花", "bagFlowers", d.bagFlowers],
      ["かぼちゃ", "bagVeg", d.bagVeg],
      ...[...new Set(d.bagFish)].map((f) => [
        f,
        "bagFish",
        d.bagFish.filter((x) => x === f).length,
      ]),
    ].filter((q) => q[2] > 0);
  }
  function gifts() {
    const n = current.name;
    if (store.data.friendDay[n] === api.day())
      return show("今日のプレゼント、大事にするね。ありがとう！", back());
    const items = inventory();
    show(
      items.length
        ? "どれをひとつ、渡そうかな？"
        : "野花や、釣った魚、畑でとれたかぼちゃを贈れるよ。",
      [
        ...items.map(([label, key, num]) => [
          label + " × " + num,
          () => {
            const ready = performance.now() + 280;
            show(
              n + "さんに「" + label + "」をひとつ渡す？　残り " + (num - 1),
              [
                ["やめる", home],
                [
                  "渡す",
                  () => {
                    const d = store.data;
                    if (
                      performance.now() < ready ||
                      lock ||
                      !current ||
                      current.name !== n ||
                      d.friendDay[n] === api.day()
                    )
                      return;
                    if (
                      !inventory().some(
                        (x) => x[0] === label && x[1] === key && x[2] === num,
                      )
                    )
                      return gifts();
                    lock = true;
                    const value =
                      key === "bagFish"
                        ? d.bagFish.filter(
                            (x, i) => i !== d.bagFish.indexOf(label),
                          )
                        : d[key] - 1;
                    store.update({
                      [key]: value,
                      friends: {
                        ...d.friends,
                        [n]: Math.min(5, (d.friends[n] || 0) + 1),
                      },
                      friendDay: { ...d.friendDay, [n]: api.day() },
                    });
                    api.give();
                    api.refresh();
                    show(
                      "「" +
                        label +
                        "」をくれるの？　" +
                        (key === "bagFish"
                          ? "きれいな色だね。釣りの話も聞かせて。"
                          : key === "bagVeg"
                            ? "今夜のスープにぴったり！"
                            : "帰ったら、窓辺に飾るね。") +
                        "ありがとう！",
                      back(),
                    );
                    lock = false;
                  },
                  true,
                ],
              ],
            );
          },
        ]),
        ["やめる", home],
      ],
    );
  }
  function home() {
    current.concerned = false;
    const n = current.name,
      lines = current.lines,
      done = store.data.requests[n] === 2;
    const greeting = lines[current.lineIdx++ % lines.length];
    show(greeting, [
      [
        "話す",
        () => {
          const [phase, weather] = dayParts();
          const line =
            weather === "wet"
              ? "雨の音がすると、いつもの道も違って見えるね。"
              : weather === "snow"
                ? "雪が積もったら、足あとを並べて歩こうね。"
                : phase === "夜"
                  ? "街灯の明かりが、星みたいにきれいだね。"
                  : phase === "夕方"
                    ? "夕暮れの空、今日は何色に見えた？"
                    : api.season() === "spring"
                      ? "花びらが風に乗って、ここまで飛んできたよ。"
                      : lines[current.lineIdx++ % lines.length];
          show(line, back());
        },
      ],
      done
        ? ["後日談", story, !store.data.stories?.[n]]
        : [
            store.data.requests[n] === 1 ? "お願いのこと" : "お願いを聞く",
            () => {
              const msg = api.request(n);
              current.concerned = store.data.requests[n] === 1;
              show(
                msg || "花屋へのおつかいが終わったら、また話しかけてね。",
                back(),
              );
            },
          ],
      ["プレゼント", gifts],
      ["またね", close],
    ]);
  }
  function dayParts() {
    let h = sky.hour;
    return [
      h < 5 || h >= 19 ? "夜" : h < 11 ? "朝" : h < 16 ? "昼" : "夕方",
      sky.kind === "snow"
        ? "snow"
        : ["rain", "thunder"].includes(sky.kind)
          ? "wet"
          : "fair",
    ];
  }
  let selected = "はな",
    pinned = "",
    scheduled = "",
    guideOn = store.data.guide === true;
  const guide = document.createElement("button");
  guide.id = "guide";
  document.querySelector(".quest-card").append(guide);
  guide.innerHTML = "<b>↑</b><span></span>";
  guide.onclick = () => {
    guideOn = !guideOn;
    if (!guideOn) pinned = "";
    store.update({ guide: guideOn });
    navigate();
  };
  const shorten = document.createElement("label");
  shorten.innerHTML =
    '会話カメラの移動を短縮<input type="checkbox" id="quickTalk">';
  el("tabConfig").prepend(shorten);
  el("quickTalk").checked = !!store.data.quickTalk;
  el("quickTalk").onchange = (e) =>
    store.update({ quickTalk: e.target.checked });
  function navigate() {
    const { stage, cake, inside, counter, florist, door, heading } =
        api.route(),
      p = hero.root.position;
    let aim, title;
    const direct = (t, a) => {
      aim = a;
      title = t;
    };
    if (
      inside &&
      !(inside === "patisserie" && stage === 0 && !cake) &&
      !(inside === "florist" && ((stage === 0 && cake) || stage === 2))
    )
      direct("お店の出口", door(inside));
    else if (stage === 0 && !cake)
      inside === "patisserie"
        ? direct("カウンター", counter)
        : direct("パティスリー", door("patisserie"));
    else if (stage === 1) {
      if (p.z < 39) direct("南の街門", { x: 0, z: 43 });
      else if (p.z < 64) direct("川向こうの野花畑", { x: 0, z: 69 });
      else
        direct(
          "野花",
          world.flowers
            .filter((f) => !f.picked)
            .sort(
              (a, b) =>
                Math.hypot(a.x - p.x, a.z - p.z) -
                Math.hypot(b.x - p.x, b.z - p.z),
            )[0],
        );
    } else if (stage === 0 || stage === 2) {
      if (inside === "florist") direct("花屋の店員さん", florist);
      else if (p.z < -11 || p.z > 20) direct("噴水広場", { x: 0, z: 0 });
      else direct("花屋の入口", door("florist"));
    } else if (pinned)
      direct(
        pinned + "さん",
        object(actors.find((a) => a.name === pinned)).position,
      );
    guide.hidden = !aim || (stage >= 3 && !pinned);
    if (guide.hidden) return;
    const dx = aim.x - p.x,
      dz = aim.z - p.z,
      distance = Math.hypot(dx, dz);
    const arrow = guide.firstElementChild;
    arrow.hidden = !guideOn;
    arrow.style.transform = "rotate(" + (heading - Math.atan2(dx, dz)) + "rad)";
    guide.lastElementChild.textContent = guideOn
      ? (distance < 2.35 ? "すぐそば　" : "") + title + "　×"
      : "道案内をつける";
    guide.setAttribute("aria-pressed", String(guideOn));
  }
  function pages() {
    const list = el("records");
    if (!list || !el("tabRecords") || el("tabRecords").hidden) return;
    list.querySelector("#neighbors")?.remove();
    const section = document.createElement("section");
    section.id = "neighbors";
    list.prepend(section);
    const d = store.data;
    section.innerHTML =
      '<h3>住人のページ</h3><div class="neighbors"></div><article></article>';
    const bar = section.querySelector(".neighbors");
    for (const [i, a] of actors.entries()) {
      const btn = document.createElement("button");
      btn.dataset.name = a.name;
      btn.classList.toggle("on", selected === a.name);
      btn.innerHTML = "<span></span>" + a.name;
      btn.firstElementChild.style.backgroundPosition =
        (i * 100) / 6 + "% center";
      btn.onclick = () => {
        selected = a.name;
        pages();
      };
      bar.append(btn);
    }
    const page = section.querySelector("article"),
      n = selected,
      a = actors.find((x) => x.name === n),
      pr = api.progress(n),
      status = d.requests[n] || 0,
      story = stories[n],
      done = d.stories?.[n];
    const hint =
      status === 2
        ? dayWait(n)
          ? "リボンは明日から。もう一度会いに行こう。"
          : (done ? "思い出　" : "後日談　") + "「" + story[0] + "」"
        : status === 1
          ? plain(api.hint(n, pr.cur))
          : "話しかけて、お願いを聞いてみよう。";
    page.innerHTML =
      '<h4></h4><small></small><strong></strong><p></p><div class="memories"></div>';
    page.children[0].textContent =
      n +
      "　" +
      "♥".repeat(Math.min(5, d.friends[n] || 0)) +
      "♡".repeat(5 - Math.min(5, d.friends[n] || 0));
    page.children[1].textContent =
      dayParts()[0] + " ・ " + (a.hint || destinations[n]);
    page.children[2].textContent =
      status === 2
        ? "お願い達成"
        : status === 1
          ? "お願い　" + pr.cur + " / " + pr.max
          : "これからのお願い";
    page.children[3].textContent = hint;
    if (api.route().stage >= 3) {
      const btn = document.createElement("button");
      btn.className = "petal";
      btn.textContent = n + "さんへの道案内";
      btn.onclick = () => {
        pinned = n;
        guideOn = true;
        el("closeSettings").click();
        navigate();
      };
      page.append(btn);
    }
    const row = section.querySelector(".memories");
    for (const [i, name] of (d.companions || []).entries())
      if (name === n && d.album[i]) {
        const photo = new Image();
        photo.src = d.album[i];
        photo.className = "album-img";
        photo.dataset.idx = i;
        photo.alt = n + "との写真";
        row.append(photo);
      }
    if (!row.children.length)
      row.textContent = "一緒に撮った写真がここに残るよ。";
  }
  function schedule() {
    const [part, weather] = dayParts(),
      season = api.season(),
      key = part + weather + season;
    if (scheduled === key) return;
    scheduled = key;
    for (const a of actors) {
      const yuki = a.name === "ゆき",
        rin = a.name === "りん";
      const home = (a.home ??= object(a).position.clone());

      if (yuki || rin) {
        a.speed = yuki ? 0.89 : 0.98;
        const edge = yuki
          ? weather !== "fair"
            ? 2
            : part === "朝"
              ? 7
              : part === "夕方" || season === "spring"
                ? 5
                : part === "夜"
                  ? 2
                  : 4
          : part === "夜" || weather !== "fair"
            ? 1
            : 2;
        // Turn back at an existing waypoint so characters stay on the safe walkway.
        a.end = edge;
        if (a.target > edge) a.dir = -1;
        a.hint = yuki
          ? edge <= 2
            ? "噴水広場の東側"
            : "広場から坂道へお散歩中"
          : edge === 1
            ? "広場の西から街門の手前"
            : "広場の西から南の街門まで";
      } else {
        const v =
          weather !== "fair"
            ? 0
            : part === "朝"
              ? 0.54
              : part === "夕方"
                ? 1
                : part === "夜"
                  ? 0.18
                  : 0.7;
        const [dx, dz] = {
          はな: [0.51, 0.53],
          そら: [-0.93, 0.75],
          ほし: [-0.47, 0.76],
          のの: [0.6, -0.72],
          かえで: [0.5, 0.37],
        }[a.name];
        const q = { x: home.x + dx * v, z: home.z + dz * v };
        a.hint = null;
        if (a.name === "そら" && weather !== "fair") {
          q.x = 14.02;
          q.z = 4.36;
          a.hint = "喫茶店のひさしのそばで雨宿り中";
          if (weather === "snow") a.hint = "喫茶店の軒先で雪を見ているよ";
        } else if (a.name === "ほし" && part === "夕方") {
          q.x = 45.42;
          q.z = -5.28;
          a.hint = "展望台で夕焼けを待っているよ";
        } else if (a.name === "のの" && season === "spring") {
          q.x = 7.29;
          q.z = 77.02;
          a.hint = "川向こうの野花畑で花を探しているよ";
        }

        let test = world.coll.resolve(q.x, q.z, 0.32, home.y + 0.04, 1.63);
        if (Math.hypot(q.x - test.x, q.z - test.z) < 0.1) {
          a.stop = q;
          a.restYaw = a.homeYaw + v * (a.name === "ほし" ? -0.72 : 0.34);
        } else {
          a.stop = home;
          a.hint = null;
          a.restYaw = a.homeYaw;
        }
      }
    }
  }
  function settle(dt) {
    for (const a of actors) {
      if (!a.stop || a === partner || a === current || a.faceT > 0) continue;
      const r = object(a),
        p = r.position,
        dist = Math.hypot(
          hero.root.position.x - p.x,
          hero.root.position.z - p.z,
        );
      if (dist < 3.6) continue;
      const x = a.stop.x - p.x,
        z = a.stop.z - p.z,
        len = Math.hypot(x, z);
      if (len > 0.02) {
        const f = Math.min(1, (0.74 * dt) / len);
        const to = world.coll.resolve(
          p.x + x * f,
          p.z + z * f,
          0.29,
          p.y + 0.04,
          1.62,
        );
        const h = world.coll.groundAt(to.x, to.z, p.y + 0.2, 0.53);
        if (Number.isFinite(h)) p.set(to.x, h, to.z);
      }
      const rot = (len > 0.02 ? Math.atan2(x, z) : a.restYaw) - r.rotation.y;
      r.rotation.y +=
        Math.atan2(sin(rot), cos(rot)) * (1 - Math.exp(-dt * 4.5));
    }
  }
  function update(dt, delivery) {
    schedule();
    settle(dt);
    if (delivery && clerk) {
      const delta = clerk.root.parent.position.clone().sub(hero.root.position),
        a = hero.root.rotation.y,
        d = Math.atan2(delta.x, delta.z) - a;
      hero.root.rotation.y +=
        Math.atan2(sin(d), cos(d)) * (1 - Math.exp(-dt * 10));
    }
    if (current) {
      current.pause = 0.6;
      current.faceT = 0.48;
      current.faceYaw = startYaw + PI;
      let a = hero.root.rotation.y;
      hero.root.rotation.y +=
        Math.atan2(sin(startYaw - a), cos(startYaw - a)) *
        (1 - Math.exp(-dt * 7));
    }
    if (partner) partner.pause = 10000;
    if (pose && !api.busy()) {
      const a = camera.position.clone().sub(hero.root.position);
      hero.root.rotation.y = Math.atan2(a.x, a.z);
      if (partner) object(partner).rotation.y = hero.root.rotation.y;
    }
    if (!current && !partner && !delivery) {
      frame = null;
      latest = null;
    }
  }
  // Test several sight lines from the pair's midpoint and keep the better side of the aisle.
  function cameraFrame(dt, delivery) {
    const target =
      current || partner || (delivery && clerk ? { model: clerk } : null);
    if (!target) {
      if (camera.near !== near) {
        camera.near = near;
        camera.updateProjectionMatrix();
      }
      return;
    }
    const p = hero.root.position,
      q = object(target).position;
    const ctr = p.clone().lerp(q, 0.5);
    ctr.y += partner ? 1.03 : 1.37;
    const dx = q.x - p.x,
      dz = q.z - p.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 4) return;
    const yaw = Math.atan2(dx, dz),
      r = Math.max(
        2.48,
        (dist + (partner ? 0.93 : 1.15)) / (0.98 * camera.aspect),
      ),
      height = partner ? 0.12 : 0.21;
    const key =
      target.model.name +
      ":" +
      camera.aspect +
      ":" +
      (partner ? "pair" : "talk");
    if (!frame || frame.key !== key) {
      let score = -1e5;
      for (const s of [-1, 1])
        for (let a of [0, 0.39, -0.39, 0.78, -0.78]) {
          const theta = yaw + (s * PI) / 2 + a,
            ideal = ctr
              .clone()
              .add(new T.Vec(sin(theta) * r, height, cos(theta) * r));
          const free = world.coll.rayFree(
            ctr.x,
            ctr.y,
            ctr.z,
            ideal.x,
            ideal.y,
            ideal.z,
          );
          const v = Math.min(1, Math.max(0.15, free - 0.045)),
            where = ctr.clone().lerp(ideal, v);
          const room =
            (dist * abs(cos(a)) + 0.74) / Math.max(0.12, camera.aspect);
          const fits = v * r > room * 1.035;
          const test =
            v * 10 -
            camera.position.distanceTo(where) * 0.21 -
            abs(a) * 0.75 +
            (fits ? 4 : 0) +
            (partner
              ? Math.cos(theta) * 0.55
              : abs(a) > 0.2 && abs(a) < 0.6
                ? 0.9
                : 0);
          if (test > score) {
            score = test;
            frame = { pos: fits ? where : ideal, key };
          }
        }
    }
    if (!latest) latest = camera.position.clone();
    latest.lerp(frame.pos, partner || api.short() ? 1 : 1 - Math.exp(-dt * 8));
    camera.position.copy(latest);
    camera.lookAt(ctr);
    const cut = Math.max(
      near,
      latest.distanceTo(ctr) - (partner ? 0.84 : 1.04),
    );
    if (abs(camera.near - cut) > 0.018) {
      camera.near = cut;
      camera.updateProjectionMatrix();
    }
  }
  function key(e) {
    if (e.code === "Escape") {
      if (current) {
        close();
        return true;
      }
      if (document.body.classList.contains("photo")) {
        el("photoExitBtn").click();
        return true;
      }
    }
    return false;
  }
  return {
    update,
    pages,
    navigate,
    open,
    shoot,
    key,
    close,
    cameraFrame,
    get active() {
      return current?.name;
    },
    get photo() {
      return partner?.name;
    },
    get pose() {
      return pose;
    },
    get blocking() {
      return !!current || !!pose || !!partner;
    },
  };
}
