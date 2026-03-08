import * as THREE from "three";
import type { Engine } from "../engine";

export type ModeRuntime = { tick: () => void; dispose: () => void; title: string; desc: string; };

export function createCoreShowcase(engine: Engine): ModeRuntime {
  const { scene, camera } = engine;

  camera.position.set(0, 3.2, 7);

  const group = new THREE.Group();
  scene.add(group);

  const mat1 = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.45, roughness: 0.22, emissive: new THREE.Color(0x080808) });
  const mat2 = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.85, roughness: 0.25, emissive: new THREE.Color(0x110800) });
  const mat3 = new THREE.MeshStandardMaterial({ color: 0x7c3aed, metalness: 0.5, roughness: 0.35, emissive: new THREE.Color(0x060012) });

  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 2), mat1);
  orb.position.set(0, 1.35, 0);
  group.add(orb);

  const coin = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.22, 16, 28), mat2);
  coin.position.set(-2.2, 1.25, -1.5);
  coin.rotation.x = Math.PI / 2;
  group.add(coin);

  const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.6, 6), mat3);
  crystal.position.set(2.2, 1.1, -1.2);
  group.add(crystal);

  const spark = new THREE.PointLight(0xffd166, 1.4, 16);
  spark.position.set(-2.2, 1.6, -1.5);
  scene.add(spark);

  let t = 0;

  const tick = () => {
    const dt = Math.min(engine.clock.getDelta(), 0.035);
    t += dt;

    orb.rotation.y += dt * 0.75;
    orb.rotation.x += dt * 0.15;
    orb.position.y = 1.35 + Math.sin(t * 1.2) * 0.08;

    coin.rotation.z += dt * 2.4;
    coin.position.y = 1.25 + Math.sin(t * 1.6 + 1.0) * 0.06;

    crystal.rotation.y -= dt * 1.1;
    crystal.position.y = 1.1 + Math.sin(t * 1.4 + 2.0) * 0.07;

    // smooth camera drift for "premium" feel
    camera.position.x = Math.sin(t * 0.25) * 0.6;
    camera.lookAt(0, 1.2, 0);
  };

  const dispose = () => {
    scene.remove(group);
    scene.remove(spark);
    group.traverse((o) => {
      const m = (o as any).material;
      const g = (o as any).geometry;
      if (g?.dispose) g.dispose();
      if (m?.dispose) m.dispose();
    });
  };

  return {
    title: "Core Showcase",
    desc: "A polished 3D scene proving the engine works. AI should replace/extend this into the requested game.",
    tick,
    dispose,
  };
}
