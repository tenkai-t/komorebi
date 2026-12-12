// Retain the original immutable placements and draw just the visible instances.
// Keep a margin outside the view for swaying branches and cast shadows.
export function controlDetail(renderer, town, camera) {
  const batches = [];
  town.group.traverse((object) => {
    if (!object.isInstancedMesh || !object.userData.placements || !object.count)
      return;
    const xyz = object.instanceMatrix.array.slice(),
      colors = object.instanceColor?.array.slice();
    object.geometry.computeBoundingSphere();
    const { radius, center } = object.geometry.boundingSphere;
    const items = object.userData.placements.map(
      ({ x, z, s = 1, sx = 1, sy = 1 }, i) => ({
        x,
        z,
        y: xyz[i * 16 + 13] + center.y * s * sy,
        r: radius * s * Math.max(sx, sy, 1) + 0.3,
        scale: s,
      }),
    );
    batches.push({ object, items, xyz, colors });
  });
  let count = 0,
    cost = 0,
    slow = 0,
    fast = 0,
    level = 0,
    preset = "";
  const gl = renderer.gl;
  function adaptive(delta) {
    if (preset !== renderer.quality) {
      preset = renderer.quality;
      level = slow = fast = count = cost = 0;
    }
    if (document.hidden || delta <= 0 || delta > 0.35) return;
    cost += Math.min(delta, 0.09);
    if (++count < 75) return;
    const frame = cost / count;
    cost = count = 0;
    slow = frame > 0.035 ? slow + 1 : 0;
    fast = frame < 0.021 ? fast + 1 : 0;
    const next =
      slow >= 2
        ? Math.min(3, level + 1)
        : fast >= 4
          ? Math.max(0, level - 1)
          : level;
    if (next === level) return;
    level = next;
    slow = fast = 0;
    gl.shadowMap.enabled = renderer.preset.shadows && level < 2;
    const top = Math.min(
      window.devicePixelRatio || 1,
      renderer.preset.pixelRatio,
    );
    gl.setPixelRatio(Math.max(0.78, top * [1, 0.86, 0.79, 0.7][level]));
    renderer.resize();
  }
  return function prepare(dt, focus, menu) {
    if (!focus && !menu) adaptive(dt);
    if (menu) return;
    camera.updateMatrixWorld(true);
    const m = camera.matrixWorldInverse.elements;
    const y = Math.tan((camera.fov * Math.PI) / 360),
      x = y * camera.aspect;
    for (const { object, items, xyz, colors } of batches) {
      let n = 0,
        changed = false;
      for (let i = 0; i < items.length; i++) {
        const o = items[i],
          a = o.x,
          b = o.y,
          c = o.z;
        const depth = -(m[2] * a + m[6] * b + m[10] * c + m[14]),
          pad = o.r + (gl.shadowMap.enabled ? 6 : 0.7);
        if (depth < -pad || depth > camera.far + pad) continue;
        if (
          Math.abs(m[0] * a + m[4] * b + m[8] * c + m[12]) >
          depth * x + pad * Math.hypot(1, x)
        )
          continue;
        if (
          Math.abs(m[1] * a + m[5] * b + m[9] * c + m[13]) >
          depth * y + pad * Math.hypot(1, y)
        )
          continue;
        if (
          object.userData.canopy &&
          depth < (focus ? 6.2 : 3.7) &&
          Math.abs(m[0] * a + m[4] * b + m[8] * c + m[12]) <
            (focus ? 4.6 : 2.56) * o.scale
        )
          continue;
        const matrix = object.instanceMatrix.array;
        if (
          matrix[16 * n + 12] !== xyz[16 * i + 12] ||
          matrix[16 * n + 14] !== xyz[16 * i + 14] ||
          matrix[16 * n + 13] !== xyz[16 * i + 13]
        ) {
          matrix.set(xyz.subarray(i * 16, i * 16 + 16), n * 16);
          if (colors)
            object.instanceColor.array.set(
              colors.subarray(i * 3, i * 3 + 3),
              n * 3,
            );
          changed = true;
        }
        n++;
      }
      object.count = n;
      if (changed) {
        object.instanceMatrix.needsUpdate = true;
        if (colors) object.instanceColor.needsUpdate = true;
      }
    }
  };
}
