import * as THREE from "three";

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
