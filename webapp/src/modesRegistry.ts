import type { Engine } from "./engine";
import { createCoreShowcase } from "./modes/coreShowcase";
import { createLaneRunnerStarter } from "./modes/laneRunnerStarter";

export type ModeId = "core" | "runner";
export type ModeMeta = { id: ModeId; title: string; desc: string };
export type ModeRuntime = { tick: () => void; dispose: () => void; title: string; desc: string };

export const MODES: ModeMeta[] = [
  { id: "core", title: "Core Showcase", desc: "Polished 3D base scene (generic core)." },
  { id: "runner", title: "Lane Runner Starter", desc: "Starter mode. AI can replace with any 3D game type." }
];

export function createMode(id: ModeId, engine: Engine): ModeRuntime {
  if (id === "runner") return createLaneRunnerStarter(engine);
  return createCoreShowcase(engine);
}
