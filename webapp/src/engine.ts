import * as THREE from "three";

export type Engine = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  clock: THREE.Clock;
  resize: () => void;
  dispose: () => void;
};

export function createEngine(canvas: HTMLCanvasElement): Engine {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x050812, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x050812, 10, 120);

  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
  camera.position.set(0, 3.2, 7);

  // Lights for a premium look
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.15);
  key.position.set(4, 10, 2);
  scene.add(key);

  const rim = new THREE.PointLight(0x7c3aed, 1.8, 60);
  rim.position.set(-6, 4, -8);
  scene.add(rim);

  const fill = new THREE.PointLight(0x00ffd5, 1.2, 50);
  fill.position.set(6, 2.5, 0);
  scene.add(fill);

  // A simple "world base"
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0x0b1230, roughness: 0.95, metalness: 0.15 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  scene.add(ground);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(120, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0x0b1030, side: THREE.BackSide })
  );
  scene.add(sky);

  const clock = new THREE.Clock();

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const onResize = () => resize();
  window.addEventListener("resize", onResize);
  resize();

  const dispose = () => {
    window.removeEventListener("resize", onResize);
    try { renderer.dispose(); } catch {}
  };

  return { renderer, scene, camera, clock, resize, dispose };
}
