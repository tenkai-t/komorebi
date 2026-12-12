// Keep try-ons outside the saved slot until the player accepts them.
export function wardrobe(T, api) {
  const { hero, store, load, normalize, choices, spinner, notify } = api;
  const el = (id) => document.getElementById(id),
    settings = el("settings"),
    tab = el("tabDress");
  const label = document.createElement("label");
  label.innerHTML =
    '瞳の色<select id="iris"><option value="brown">琥珀</option><option value="blue">空色</option><option value="green">若葉</option><option value="black">黒曜</option></select>';
  el("hairSelect").parentNode.after(label);
  let draft,
    model,
    serial = 0,
    dirty = false,
    open = false,
    busy = false,
    mode = "full",
    keeper = null;
  const fields = {
    genderSelect: "gender",
    styleSelect: "hairstyle",
    hairSelect: "hairColor",
    iris: "eyeColor",
    accSelect: "accessory",
    outfitSelect: "outfit",
  };
  const tools = document.createElement("div");
  tools.id = "tryView";
  tools.innerHTML =
    '<button data-mode="full">全身</button><button data-mode="face">顔</button><button data-mode="back">うしろ</button><button data-mode="walk">歩いてみる</button>';
  settings.before(tools);
  const status = document.createElement("small");
  status.id = "tryError";
  status.textContent =
    "読み込めませんでした。今の姿はそのままです。もう一度選んでください。";
  status.hidden = true;
  tab.before(status);
  const bar = document.createElement("div");
  bar.id = "tryDecision";
  bar.innerHTML =
    '<button id="undoLook">元に戻す</button><button id="keepLook">これに決める</button>';
  tab.before(bar);
  function sync() {
    el("charSelect").value = model ? "meshy:" + model : draft.character;
    choices(draft.gender);
    const personal = !model && draft.character === "original";
    for (const [key, id] of Object.entries(fields)) {
      el(key).value = draft[id];
      el(key).disabled = !personal;
      el(key).parentElement.hidden = !personal;
    }
    for (const btn of tools.children)
      btn.classList.toggle("chosen", btn.dataset.mode === mode);
    el("keepLook").disabled = busy;
    el("undoLook").disabled = !dirty && !busy;
  }
  function reset() {
    status.hidden = true;
    serial++;
    spinner(false);
    busy = false;
    if (dirty) {
      hero.clearMeshyModel();
      hero.setLook(store.data.appearance);
      if (keeper) {
        hero.meshy = keeper;
        hero.visual.add(keeper.group);
        hero.model.root.visible = false;
        keeper.current = "";
      }
    }
    draft = normalize(store.data.appearance);
    model = hero.modelId;
    keeper = hero.meshy;
    dirty = false;
    sync();
  }
  function show(on) {
    if (on === open) return;
    open = on;
    if (on) {
      mode = "full";
      api.turn(0);
      reset();
    } else {
      reset();
      keeper = null;
    }
  }
  function apply(look) {
    serial++;
    busy = false;
    spinner(false);
    dirty = true;
    draft = normalize(look);
    model = "";
    hero.clearMeshyModel();
    hero.setLook(draft);
    sync();
  }
  el("charSelect").onchange = async (e) => {
    hero.meshyToken++;
    status.hidden = true;
    let id = e.target.value;
    if (!id.startsWith("meshy:")) {
      apply(
        id === "original" ? { ...draft, character: id } : { character: id },
      );
      return;
    }
    let token = ++serial;
    busy = true;
    sync();
    spinner(true);
    id = id.slice(6);
    el("charSelect").value = "meshy:" + id;
    try {
      const file = await load(id);
      if (token !== serial) return;
      if (keeper?.id === id) {
        hero.clearMeshyModel();
        hero.meshy = keeper;
        hero.visual.add(keeper.group);
        hero.model.root.visible = false;
        keeper.current = "";
        model = id;
        dirty = true;
        return;
      }
      if (!file?.scene || !file.animations?.length) throw Error("モデル");
      hero.installMeshy(id, file);
      model = id;
      dirty = true;
    } catch (err) {
      if (token === serial) {
        el("tryError").hidden = false;
        notify("読み込めなかったため、今の姿を残しました。");
      }
    } finally {
      if (token === serial) {
        busy = false;
        spinner(false);
        sync();
      }
    }
  };
  for (const [key, id] of Object.entries(fields))
    el(key).onchange = (e) => apply({ ...draft, [id]: e.target.value });
  for (const btn of tools.children)
    btn.onclick = () => {
      mode = btn.dataset.mode;
      api.turn(mode === "back" ? Math.PI : 0);
      sync();
    };
  el("undoLook").onclick = () => {
    reset();
    api.turn(0);
  };
  el("keepLook").onclick = () => {
    if (busy) return;
    if (dirty) {
      store.update({ appearance: { ...draft }, model });
      dirty = false;
      keeper = hero.meshy;
      api.seat();
    }
    el("closeSettings").click();
  };
  const scene = new T.Scene(),
    camera = new T.Camera(28, 1, 0.02, 60);
  const bg = document.createElement("canvas");
  bg.width = bg.height = 512;
  const ctx = bg.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#fae9d5");
  grad.addColorStop(0.65, "#f9f0e5");
  grad.addColorStop(1, "#d7b8a8");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = "#fffdf683";
  for (let i = 0; i < 42; i++) {
    ctx.beginPath();
    ctx.arc(
      (7 + i * 79) % 512,
      (138 + i * i * 73) % 512,
      1 + (i % 5),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  const tex = new T.Canvas(bg);
  tex.colorSpace = T.sRGB;
  scene.background = tex;
  function render(renderer, rotation, lights) {
    let w = innerWidth,
      h = innerHeight,
      rect = settings.getBoundingClientRect(),
      tall = matchMedia("(max-width:720px) and (orientation:portrait)").matches;
    const areaW = tall ? w : Math.max(120, rect.left),
      areaH = (tall ? rect.top : h) - 64;
    const face = mode === "face",
      c = hero.root,
      source = c.parent,
      savedPos = c.position.clone(),
      savedRot = c.rotation.y;
    const height = face ? 0.768 : 2.13;
    const distance =
      ((height * 0.5) / Math.tan((Math.PI * 28) / 360)) *
      Math.max(1, (0.69 * areaH) / areaW);
    const cy = face ? (hero.meshy ? 1.49 : 1.532) : 0.94;
    const v = Math.max(0.13, areaH / h);
    camera.fov =
      (Math.atan(Math.tan((Math.PI * 28) / 360) / v) * 360) / Math.PI;
    camera.setViewOffset(w, h, (w - areaW) * 0.5, (h - areaH) * 0.5 - 5, w, h);
    camera.position.set(
      Math.sin(rotation) * distance,
      cy + 0.025,
      Math.cos(rotation) * distance,
    );
    camera.lookAt(0, cy, 0);
    if (!scene.userData.hasLights) {
      for (const l of lights) scene.add(l.clone());
      scene.userData.hasLights = true;
    }
    scene.add(c);
    c.position.set(0, 0, 0);
    c.rotation.y = 0;
    const old = hero.model.tray.visible,
      tilt = hero.visual.rotation.x,
      lift = hero.visual.position.y;
    hero.model.tray.visible = false;
    hero.visual.rotation.x = 0;
    hero.visual.position.y = 0;
    try {
      renderer.render(scene, camera);
    } finally {
      hero.visual.rotation.x = tilt;
      hero.visual.position.y = lift;
      source.add(c);
      c.position.copy(savedPos);
      c.rotation.y = savedRot;
      hero.model.tray.visible = old;
    }
  }
  return {
    show,
    render,
    get walking() {
      return mode === "walk";
    },
    get opened() {
      return open;
    },
  };
}
