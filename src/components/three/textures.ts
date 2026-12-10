import * as THREE from "three";

/** Front label for the 3D battery: the shop's own mark (no third-party brand art). */
export function makeLabelTexture(title: string, sub: string, accent = "#1f4fa8") {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = accent;
  g.fillRect(0, 0, 1024, 512);
  // tricolour stripe from the logo
  g.fillStyle = "#e2231a"; g.fillRect(0, 0, 1024, 22);
  g.fillStyle = "#f7b500"; g.fillRect(0, 22, 1024, 12);
  // sun mark
  g.save();
  g.translate(880, 256);
  g.fillStyle = "#f7b500";
  for (let i = 0; i < 12; i++) {
    g.rotate(Math.PI / 6);
    g.beginPath(); g.moveTo(0, -58); g.lineTo(10, -96); g.lineTo(-10, -96); g.closePath(); g.fill();
  }
  g.beginPath(); g.arc(0, 0, 54, 0, Math.PI * 2); g.fill();
  g.fillStyle = accent; g.beginPath(); g.arc(-18, 14, 46, 0, Math.PI * 2); g.fill();
  g.restore();
  g.fillStyle = "#ffffff";
  g.font = "900 96px Archivo, system-ui, sans-serif";
  g.fillText(title, 56, 230);
  g.font = "600 52px Hind, system-ui, sans-serif";
  g.fillStyle = "rgba(255,255,255,.82)";
  g.fillText(sub, 58, 320);
  g.font = "700 34px system-ui";
  g.fillStyle = "#f7b500";
  g.fillText("12V  ·  SINCE 2003  ·  JAIPUR", 58, 420);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Globe texture echoing the logo: blue solar cells separated by white gaps. */
export function makePanelGlobeTexture() {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 2048, 1024);
  const cols = 18, rows = 9, gap = 14;
  const cw = 2048 / cols, ch = 1024 / rows;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const grad = g.createLinearGradient(i * cw, j * ch, i * cw + cw, j * ch + ch);
      grad.addColorStop(0, "#3f78d6");
      grad.addColorStop(0.5, "#1f4fa8");
      grad.addColorStop(1, "#143780");
      g.fillStyle = grad;
      g.fillRect(i * cw + gap / 2, j * ch + gap / 2, cw - gap, ch - gap);
      g.fillStyle = "rgba(255,255,255,.10)";
      g.fillRect(i * cw + gap / 2, j * ch + gap / 2, cw - gap, (ch - gap) * 0.35);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
