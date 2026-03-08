export function mountHud() {
  const hud = document.createElement("div");
  hud.style.position = "fixed";
  hud.style.top = "12px";
  hud.style.left = "12px";
  hud.style.right = "12px";
  hud.style.display = "flex";
  hud.style.gap = "10px";
  hud.style.alignItems = "center";
  hud.style.justifyContent = "space-between";
  hud.style.fontFamily = "system-ui, -apple-system, Segoe UI, Roboto";
  hud.style.color = "white";
  hud.style.zIndex = "10";
  hud.style.pointerEvents = "none";

  hud.innerHTML = `
    <div style="pointer-events:auto; padding:10px 12px; border-radius:14px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.10)">
      <div style="font-size:12px; opacity:.8">Mode</div>
      <div id="modeName" style="font-size:14px; font-weight:800">core</div>
    </div>

    <div style="display:flex; gap:10px; pointer-events:auto;">
      <button id="modeBtn" style="border:none; cursor:pointer; padding:10px 12px; border-radius:14px; background:rgba(124,58,237,0.22); color:white; border:1px solid rgba(124,58,237,0.4)">
        Change Mode
      </button>
      <button id="resetBtn" style="border:none; cursor:pointer; padding:10px 12px; border-radius:14px; background:rgba(255,255,255,0.08); color:white; border:1px solid rgba(255,255,255,0.14)">
        Reset
      </button>
    </div>
  `;

  document.body.appendChild(hud);

  const modeName = hud.querySelector("#modeName") as HTMLDivElement;
  const modeBtn = hud.querySelector("#modeBtn") as HTMLButtonElement;
  const resetBtn = hud.querySelector("#resetBtn") as HTMLButtonElement;

  return { hud, modeName, modeBtn, resetBtn };
}

export function showModePicker(modes: { id: string; title: string; desc: string }[], onPick: (id: string) => void) {
  const wrap = document.createElement("div");
  wrap.style.position = "fixed";
  wrap.style.inset = "0";
  wrap.style.background = "rgba(0,0,0,0.55)";
  wrap.style.backdropFilter = "blur(6px)";
  wrap.style.zIndex = "20";
  wrap.style.display = "grid";
  wrap.style.placeItems = "center";

  const card = document.createElement("div");
  card.style.width = "min(520px, calc(100vw - 24px))";
  card.style.maxHeight = "min(70vh, 520px)";
  card.style.overflow = "auto";
  card.style.padding = "14px";
  card.style.borderRadius = "18px";
  card.style.background = "rgba(10,14,30,0.95)";
  card.style.border = "1px solid rgba(255,255,255,0.12)";
  card.style.boxShadow = "0 18px 80px rgba(0,0,0,0.6)";
  card.style.color = "white";
  card.style.fontFamily = "system-ui, -apple-system, Segoe UI, Roboto";

  const header = document.createElement("div");
  header.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
      <div>
        <div style="font-weight:900; font-size:16px;">Choose a 3D Mode</div>
        <div style="opacity:.75; font-size:12px; margin-top:2px;">
          This scaffold is generic. Each mode is a starting point — AI can create any 3D game by editing/adding modes.
        </div>
      </div>
      <button id="close" style="border:none; cursor:pointer; padding:8px 10px; border-radius:12px; background:rgba(255,255,255,0.08); color:white; border:1px solid rgba(255,255,255,0.12)">
        ✕
      </button>
    </div>
  `;

  const list = document.createElement("div");
  list.style.display = "grid";
  list.style.gap = "10px";
  list.style.marginTop = "12px";

  for (const m of modes) {
    const item = document.createElement("button");
    item.style.border = "1px solid rgba(255,255,255,0.12)";
    item.style.background = "rgba(255,255,255,0.06)";
    item.style.borderRadius = "16px";
    item.style.padding = "12px";
    item.style.textAlign = "left";
    item.style.cursor = "pointer";
    item.style.color = "white";
    item.innerHTML = `
      <div style="font-weight:900; font-size:14px;">${m.title}</div>
      <div style="opacity:.75; font-size:12px; margin-top:2px;">${m.desc}</div>
    `;
    item.onclick = () => onPick(m.id);
    list.appendChild(item);
  }

  card.appendChild(header);
  card.appendChild(list);
  wrap.appendChild(card);
  document.body.appendChild(wrap);

  (header.querySelector("#close") as HTMLButtonElement).onclick = () => wrap.remove();

  return () => wrap.remove();
}
