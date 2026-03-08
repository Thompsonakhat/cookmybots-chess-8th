import * as THREE from "three";
import type { Engine } from "../engine";

export type ModeRuntime = { tick: () => void; dispose: () => void; title: string; desc: string; };

export function createLaneRunnerStarter(engine: Engine): ModeRuntime {
  const { scene, camera } = engine;
  camera.position.set(0, 3.2, 7);

  const player = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.55, 1.0, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.35, roughness: 0.25 })
  );
  player.position.set(0, 1.2, 2);
  scene.add(player);

  const lanes: (-1|0|1)[] = [-1, 0, 1];
  const laneX = (l:-1|0|1) => l * 2;
  let lane: -1|0|1 = 0;

  const obsGeo = new THREE.BoxGeometry(1.1, 1.1, 1.1);
  const obsMat = new THREE.MeshStandardMaterial({ color: 0xff3b6a, metalness: 0.2, roughness: 0.35, emissive: new THREE.Color(0x22000f) });

  const obstacles: THREE.Mesh[] = [];
  for (let i=0;i<10;i++) {
    const o = new THREE.Mesh(obsGeo, obsMat);
    o.position.set(laneX(lanes[Math.floor(Math.random()*3)]), 1.1, -10 - i*7);
    scene.add(o);
    obstacles.push(o);
  }

  let dragX = 0;
  let dragging = false;
  const onDown = (e:PointerEvent) => { dragging = true; dragX = e.clientX; };
  const onUp = () => { dragging = false; };
  const onMove = (e:PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragX;
    if (Math.abs(dx) < 22) return;
    dragX = e.clientX;
    if (dx > 0) lane = (lane === -1 ? 0 : lane === 0 ? 1 : 1);
    else lane = (lane === 1 ? 0 : lane === 0 ? -1 : -1);
  };
  window.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointermove", onMove);

  const tick = () => {
    const dt = Math.min(engine.clock.getDelta(), 0.035);
    player.position.x += (laneX(lane) - player.position.x) * (1 - Math.pow(0.0001, dt));

    for (const o of obstacles) {
      o.position.z += dt * 10;
      if (o.position.z > 8) {
        o.position.z = -80 - Math.random()*10;
        o.position.x = laneX(lanes[Math.floor(Math.random()*3)]);
      }
    }

    camera.position.x += (player.position.x - camera.position.x) * 0.08;
    camera.lookAt(player.position.x, 1.6, -8);
  };

  const dispose = () => {
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointermove", onMove);
    scene.remove(player);
    for (const o of obstacles) scene.remove(o);
  };

  return {
    title: "Lane Runner Starter",
    desc: "Starter mode. The scaffold is generic; AI can replace this with any 3D gameplay style.",
    tick,
    dispose
  };
}
