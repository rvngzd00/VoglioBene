import {
  LinearFilter,
  AmbientLight,
  BufferGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Mesh,
  MeshLambertMaterial,
  OrthographicCamera,
  Scene,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from "three";

// Orthographic reliefs. Each radial profile puts the rim, crust or filling at
// a different depth. The overhead artwork supplies surface colour and detail.
function dishGeometry(index) {
  const vertices = [],
    uv = [],
    indices = [];
  const slices = 144,
    rings = 50;
  for (let ring = 0; ring <= rings; ring++) {
    for (let i = 0; i < slices; i++) {
      const a = (i * Math.PI * 2) / slices;
      const radius =
        (ring / rings) *
        Math.min(
          1.07,
          1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))),
        );
      const x = radius * Math.cos(a),
        y = radius * Math.sin(a);
      const rim = Math.max(0, Math.min(1, (radius - 0.65) * 4));
      let height;
      if (index === 0) {
        const crust = (radius - 0.865 + 0.012 * Math.sin(7 * a)) / 0.105;
        height =
          (0.115 + 0.014 * Math.sin(12 * a) + 0.007 * Math.cos(21 * a)) *
            Math.exp(-crust * crust) +
          0.009 * Math.sin(24 * x) * Math.cos(14 * y);
      } else if (index === 1) {
        height =
          0.1 * rim +
          0.19 * Math.max(0, 1 - radius * radius * 1.6) +
          0.012 * Math.cos(28 * y) * Math.sin(21 * x);
      } else {
        const box = Math.max(
          Math.abs(x * 0.87 - y * 0.49) / 0.64,
          Math.abs(y * 0.87 + x * 0.49) / 0.39,
        );
        height = 0.1 * rim + 0.21 / (1 + Math.exp((box - 1) * 15));
      }
      vertices.push(x, y, height);
      uv.push(0.5 + x / 2, 0.5 + y / 2);
      if (ring > 0) {
        const p = (ring - 1) * slices + i,
          q = (ring - 1) * slices + ((i + 1) % slices);
        indices.push(p, p + slices, q + slices, p, q + slices, q);
      }
    }
  }
  const result = new BufferGeometry();
  result.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  result.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  result.setIndex(indices);
  result.computeVertexNormals();
  return result;
}

export function createScene(canvas, stage, photos) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return null;
  const renderer = new WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1.12, 1.12, 1.12, -1.12, 0.1, 10);
  camera.position.z = 4;
  const light = new DirectionalLight(0xfffaf1, 0.48);
  light.position.set(-3, 4, 6);
  scene.add(new AmbientLight(0xffffff, 2.78), light);
  let active,
    visible = false,
    disposed = false,
    lost = false,
    frame = 0,
    last = 0,
    chosen = -1;
  const meshes = new Map();
  const food = canvas.parentElement;
  const tilt = { x: 0, y: 0 };
  function request() {
    if (!frame && visible && active && !disposed && !lost && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (disposed || lost || !active || !visible || document.hidden) return;
    const factor = 1 - Math.exp(-Math.min(now - last || 16, 40) * 0.011);
    last = now;
    const { rotation: r, scale: s } = active;
    r.x += (tilt.x - r.x) * factor;
    r.y += (tilt.y - r.y) * factor;
    r.z += (-tilt.y * 0.35 - r.z) * factor;
    s.setScalar(s.x + (1 - s.x) * factor);
    renderer.render(scene, camera);
    food.classList.add("live");
    if (
      Math.abs(r.x - tilt.x) +
        Math.abs(r.y - tilt.y) +
        Math.abs(r.z + tilt.y * 0.35) +
        Math.abs(s.x - 1) >
      0.0008
    )
      request();
  }
  async function select(index) {
    if (chosen === index) return;
    food.classList.remove("live");
    const initial = chosen === -1;
    chosen = index;
    const image = photos[index];
    if (!image.complete || !image.naturalWidth) {
      food.classList.remove("live");
      active = null;
      try {
        await image.decode();
      } catch {
        return;
      }
      if (disposed || chosen !== index) return;
    }
    if (!meshes.has(index)) {
      // srcset images expose a density-adjusted naturalWidth, while WebGL
      // uploads all source pixels. Decode the same cached URL at native size.
      const pixels = new Image();
      pixels.src = image.currentSrc || image.src;
      try {
        await pixels.decode();
      } catch {
        food.classList.remove("live");
        return;
      }
      if (disposed || chosen !== index) return;
      const map = new Texture(pixels);
      map.colorSpace = SRGBColorSpace;
      map.generateMipmaps = false;
      map.minFilter = LinearFilter;
      map.needsUpdate = true;
      const mesh = new Mesh(
        dishGeometry(index),
        new MeshLambertMaterial({ map, transparent: true }),
      );
      scene.add(mesh);
      meshes.set(index, mesh);
    }
    active = meshes.get(index);
    for (const item of meshes.values()) item.visible = item === active;
    active.rotation.set(
      initial ? 0 : 0.18,
      initial ? 0 : -0.18,
      initial ? 0 : -0.48,
    );
    active.scale.setScalar(initial ? 1 : 0.84);
    request();
  }
  function move(e) {
    const bounds = stage.getBoundingClientRect();
    tilt.y = ((e.clientX - bounds.left) / bounds.width - 0.5) * 0.49;
    tilt.x = ((e.clientY - bounds.top) / bounds.height - 0.5) * 0.49;
    request();
  }
  function reset() {
    tilt.x = tilt.y = 0;
    request();
  }
  function resize() {
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, innerWidth < 740 ? 1.5 : 2),
    );
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    request();
  }
  function loss(event) {
    event.preventDefault();
    lost = true;
    food.classList.remove("live");
  }
  function recover() {
    lost = false;
    resize();
  }
  const size = new ResizeObserver(resize);
  const eye = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  });
  size.observe(canvas);
  eye.observe(stage);
  const listeners = [
    [stage, "pointermove", move],
    [stage, "pointerleave", reset],
    [stage, "pointercancel", reset],
    [document, "visibilitychange", request],
    [canvas, "webglcontextlost", loss],
    [canvas, "webglcontextrestored", recover],
  ];
  listeners.forEach(([target, name, fn]) => target.addEventListener(name, fn));
  resize();
  select(Number(stage.dataset.index));
  return {
    select,
    destroy() {
      disposed = true;
      food.classList.remove("live");
      cancelAnimationFrame(frame);
      size.disconnect();
      eye.disconnect();
      listeners.forEach(([target, name, fn]) =>
        target.removeEventListener(name, fn),
      );
      for (const mesh of meshes.values()) {
        mesh.material.map.dispose();
        mesh.material.dispose();
        mesh.geometry.dispose();
      }
      renderer.resetState();
      renderer.dispose();
    },
  };
}
