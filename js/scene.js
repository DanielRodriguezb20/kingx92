import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const MODEL_URL = "assets/kingx92.glb";
const AUTO_SPIN = 0.075;

export function initScene(canvas, host, { reduce = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (error) {
    host.dataset.error = "1";
    return;
  }

  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(host.clientWidth, host.clientHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, host.clientWidth / host.clientHeight, 0.1, 120);
  camera.position.set(5.2, 3.1, 6.6);

  const key = new THREE.DirectionalLight(0xdfe8ff, 2.6);
  key.position.set(4.5, 7, 3.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -5;
  key.shadow.camera.right = 5;
  key.shadow.camera.top = 5;
  key.shadow.camera.bottom = -5;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 24;
  key.shadow.bias = -0.0006;
  key.shadow.radius = 4;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x4f8ad8, 1.6);
  rim.position.set(-5, 2.4, -4.5);
  scene.add(rim);

  scene.add(new THREE.HemisphereLight(0x9fbde8, 0x050b16, 0.4));

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.34 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(3.6, 64),
    new THREE.MeshStandardMaterial({
      color: 0x0a1729,
      roughness: 0.72,
      metalness: 0.2,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      alphaMap: radialAlpha(),
    })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.002;
  disc.receiveShadow = true;
  disc.material.envMapIntensity = 0.35;
  scene.add(disc);

  function radialAlpha() {
    const size = 256;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.4, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  const car = new THREE.Group();
  scene.add(car);

  let rotY = 0.62;
  let scrollRot = 0;
  let velocity = 0;
  let dragging = false;
  let lastX = 0;
  let visible = true;
  let raf = 0;
  let last = performance.now();

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.load(
    MODEL_URL,
    (gltf) => {
      const model = gltf.scene;
      model.traverse((node) => {
        if (!node.isMesh) return;
        node.castShadow = true;
        node.receiveShadow = true;
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        for (const material of materials) {
          if ("envMapIntensity" in material) material.envMapIntensity = 1.0;
        }
      });

      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      model.scale.setScalar(4.2 / size.x);
      model.updateMatrixWorld(true);

      box.setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.set(-center.x, -box.min.y, -center.z);
      model.updateMatrixWorld(true);

      car.add(model);
      car.rotation.y = rotY + scrollRot;
      fit();
      host.classList.add("is-ready");
      render(performance.now());
    },
    undefined,
    (error) => {
      console.warn("No se pudo cargar el Dominus:", error);
      host.dataset.error = "1";
    }
  );

  function fit() {
    const box = new THREE.Box3().setFromObject(car);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const dist = (sphere.radius / Math.sin(Math.min(vFov, hFov) / 2)) * 1.02;

    camera.position.set(Math.sin(0.62) * dist, dist * 0.36, Math.cos(0.62) * dist);
    camera.lookAt(0, 0.52, 0);
  }

  function render(now) {
    if (!reduce) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!dragging) {
        rotY += velocity + AUTO_SPIN * dt;
        velocity *= Math.exp(-5 * dt);
      }
      car.rotation.y = rotY + scrollRot;
    }
    renderer.render(scene, camera);
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!visible || host.dataset.error) return;
    if (reduce) return;
    render(now);
  }

  if (!reduce) raf = requestAnimationFrame(loop);

  const redraw = () => {
    if (reduce) renderer.render(scene, camera);
  };

  canvas.addEventListener("pointerdown", (event) => {
    dragging = true;
    lastX = event.clientX;
    velocity = 0;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const delta = (event.clientX - lastX) * 0.008;
    lastX = event.clientX;
    rotY += delta;
    velocity = THREE.MathUtils.clamp(delta * 22, -1.4, 1.4);
    car.rotation.y = rotY + scrollRot;
    redraw();
  });

  const release = () => {
    dragging = false;
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener("lostpointercapture", release);

  let scrollRaf = 0;
  const readScroll = () => {
    scrollRaf = 0;
    const hero = host.closest(".hero") || host;
    const range = Math.max(1, hero.offsetHeight * 0.65);
    const p = Math.min(1, Math.max(0, scrollY / range));
    scrollRot = p * Math.PI * 1.15;
  };
  const onScroll = () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(readScroll);
  };

  if (!reduce) {
    addEventListener("scroll", onScroll, { passive: true });
    readScroll();
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    ).observe(host);
  }

  let resizeRaf = 0;
  const resize = () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      renderer.setSize(w, h, false);
      fit();
      redraw();
    });
  };

  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(host);
  else addEventListener("resize", resize);

  addEventListener("pagehide", () => cancelAnimationFrame(raf));
}

