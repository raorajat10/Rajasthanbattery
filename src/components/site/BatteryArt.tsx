import type { Product } from "@/lib/data";
import { brands } from "@/lib/data";

type Props = { product: Pick<Product, "shape" | "brand" | "capacity" | "model">; className?: string };

/* Original vector illustrations of each battery form. Brand shown as plain text, no brand logos reproduced. */
export default function BatteryArt({ product, className }: Props) {
  const accent = brands.find((b) => b.name === product.brand)?.color ?? "#1f4fa8";
  const id = product.model.replace(/[^a-z0-9]/gi, "");
  const cap = product.capacity.split("·")[0].trim();

  const dims = {
    car: { x: 40, w: 160, y: 70, h: 100, top: 18 },
    bike: { x: 78, w: 84, y: 58, h: 112, top: 14 },
    tubular: { x: 62, w: 116, y: 34, h: 140, top: 16 },
    truck: { x: 28, w: 184, y: 72, h: 100, top: 18 },
    inverter: { x: 44, w: 152, y: 52, h: 120, top: 14 },
    lithium: { x: 70, w: 100, y: 22, h: 152, top: 10 },
  }[product.shape];
  const { x, w, y, h, top } = dims;
  const dark = product.shape !== "inverter" && product.shape !== "lithium";

  return (
    <svg viewBox="0 0 240 200" className={className} role="img" aria-label={`${product.brand} ${product.model} illustration`}>
      <defs>
        <linearGradient id={`b${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={dark ? "#2a3347" : "#f4f6fa"} />
          <stop offset=".55" stopColor={dark ? "#1a2132" : "#e6eaf2"} />
          <stop offset="1" stopColor={dark ? "#0f1422" : "#cfd6e3"} />
        </linearGradient>
        <linearGradient id={`t${id}`} y1="0" y2="1">
          <stop offset="0" stopColor={dark ? "#4a5570" : "#ffffff"} />
          <stop offset="1" stopColor={dark ? "#2b3348" : "#e9edf4"} />
        </linearGradient>
        <radialGradient id={`s${id}`}>
          <stop offset="0" stopColor="#081229" stopOpacity=".28" />
          <stop offset="1" stopColor="#081229" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="120" cy={y + h + 8} rx={w * 0.62} ry="10" fill={`url(#s${id})`} />
      {/* body */}
      <rect x={x} y={y} width={w} height={h} rx="10" fill={`url(#b${id})`} />
      {/* lid */}
      <path d={`M${x + 4} ${y + 2} L${x + 14} ${y - top} H${x + w - 14} L${x + w - 4} ${y + 2} Z`} fill={`url(#t${id})`} />
      <rect x={x} y={y} width={w} height="8" rx="3" fill={dark ? "#3a445c" : "#dfe4ee"} />

      {/* terminals */}
      {(product.shape === "car" || product.shape === "truck" || product.shape === "tubular" || product.shape === "bike") && (
        <>
          <rect x={x + 18} y={y - top - 10} width="16" height="14" rx="3" fill="#e2231a" />
          <rect x={x + w - 34} y={y - top - 10} width="16" height="14" rx="3" fill="#111827" />
          <text x={x + 26} y={y - top - 14} textAnchor="middle" fontSize="12" fontWeight="800" fill="#e2231a">+</text>
          <text x={x + w - 26} y={y - top - 14} textAnchor="middle" fontSize="12" fontWeight="800" fill="#374151">−</text>
        </>
      )}

      {/* vent caps on tubular */}
      {product.shape === "tubular" &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={x + 24 + i * ((w - 48) / 5)} cy={y - top / 2 + 1} r="4.5" fill="#f7b500" />
        ))}

      {/* label band */}
      {product.shape !== "inverter" && product.shape !== "lithium" && (
        <>
          <rect x={x} y={y + h * 0.3} width={w} height={h * 0.42} fill={accent} />
          <rect x={x} y={y + h * 0.3} width={w} height="3" fill="#f7b500" />
          <text x={x + 12} y={y + h * 0.3 + h * 0.2} fontSize={w < 100 ? 11 : 14} fontWeight="800" fill="#fff" fontFamily="system-ui">{product.brand.toUpperCase()}</text>
          <text x={x + 12} y={y + h * 0.3 + h * 0.35} fontSize={w < 100 ? 10 : 12} fontWeight="600" fill="#ffffffcc" fontFamily="system-ui">{cap}</text>
        </>
      )}

      {/* inverter: display + vents */}
      {product.shape === "inverter" && (
        <>
          <rect x={x + 16} y={y + 22} width="64" height="34" rx="5" fill="#0b1630" />
          <text x={x + 24} y={y + 45} fontSize="15" fontWeight="700" fill="#7cf29a" fontFamily="ui-monospace, monospace">230V</text>
          <rect x={x + 16} y={y + 64} width={w - 32} height="5" rx="2" fill={accent} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={x + 96} y={y + 24 + i * 7} width={w - 112} height="3" rx="1.5" fill="#b8c1d3" />
          ))}
          <circle cx={x + 26} cy={y + 92} r="6" fill="#e2231a" />
          <circle cx={x + 46} cy={y + 92} r="6" fill="#1fa855" />
          <text x={x + w - 16} y={y + h - 14} textAnchor="end" fontSize="13" fontWeight="800" fill={accent} fontFamily="system-ui">{product.brand.toUpperCase()}</text>
        </>
      )}

      {/* lithium: slim wall unit with charge bar */}
      {product.shape === "lithium" && (
        <>
          <rect x={x + 14} y={y + 26} width={w - 28} height="10" rx="5" fill="#dfe4ee" />
          <rect x={x + 14} y={y + 26} width={(w - 28) * 0.82} height="10" rx="5" fill="#1fa855" />
          <rect x={x} y={y + h - 40} width={w} height="6" fill={accent} />
          <text x={x + w / 2} y={y + 72} textAnchor="middle" fontSize="13" fontWeight="800" fill={accent} fontFamily="system-ui">{product.brand.toUpperCase()}</text>
          <text x={x + w / 2} y={y + 92} textAnchor="middle" fontSize="11" fontWeight="600" fill="#5b6782" fontFamily="system-ui">Li-ion</text>
        </>
      )}

      {/* highlight edge */}
      <rect x={x + 3} y={y + 10} width="3" height={h - 20} rx="1.5" fill="#ffffff" opacity={dark ? 0.12 : 0.6} />
    </svg>
  );
}
