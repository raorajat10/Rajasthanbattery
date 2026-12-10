"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { makeLabelTexture } from "./textures";

export type Kind = "car" | "tubular" | "lithium";

const SPEC: Record<Kind, { w: number; h: number; d: number; title: string; sub: string; accent: string; body: string }> = {
  car: { w: 2.3, h: 1.45, d: 1.25, title: "RBH POWER", sub: "Car & SUV · 35–74 Ah", accent: "#1f4fa8", body: "#161c2b" },
  tubular: { w: 1.75, h: 2.35, d: 1.05, title: "RBH TUBULAR", sub: "Inverter · 150–200 Ah", accent: "#e2231a", body: "#1b2232" },
  lithium: { w: 1.45, h: 2.3, d: 0.55, title: "RBH LITHIUM", sub: "Li-ion · zero maintenance", accent: "#1f4fa8", body: "#eef1f6" },
};

/** Procedural battery: shell, lid, terminals, vent caps, label and a live charge bar. */
export default function BatteryModel({ kind }: { kind: Kind }) {
  const s = SPEC[kind];
  const label = useMemo(() => makeLabelTexture(s.title, s.sub, s.accent), [s]);
  const charge = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);
  const appear = useRef(0);
  const light = kind === "lithium";

  useFrame((state, dt) => {
    appear.current = Math.min(1, appear.current + dt * 2.2);
    const e = 1 - Math.pow(1 - appear.current, 3);
    if (group.current) group.current.scale.setScalar(0.6 + 0.4 * e);
    if (charge.current) {
      const t = (state.clock.elapsedTime * 0.35) % 1.2;
      const fill = Math.min(1, t);
      charge.current.scale.x = Math.max(0.02, fill);
      charge.current.position.x = -((s.w - 0.5) / 2) * (1 - fill);
    }
  });

  const bodyMat = (
    <meshPhysicalMaterial color={s.body} roughness={light ? 0.35 : 0.42} metalness={0.05} clearcoat={0.8} clearcoatRoughness={0.25} />
  );

  return (
    <group ref={group}>
      {/* shell */}
      <RoundedBox args={[s.w, s.h, s.d]} radius={0.08} smoothness={5} castShadow>
        {bodyMat}
      </RoundedBox>

      {/* lid */}
      {!light && (
        <RoundedBox args={[s.w + 0.04, 0.16, s.d + 0.04]} radius={0.05} smoothness={4} position={[0, s.h / 2 + 0.02, 0]}>
          <meshPhysicalMaterial color="#2b3449" roughness={0.5} clearcoat={0.4} />
        </RoundedBox>
      )}

      {/* front label */}
      <mesh position={[0, light ? 0.25 : -0.02, s.d / 2 + 0.002]}>
        <planeGeometry args={[s.w - 0.12, light ? 0.75 : s.h * 0.48]} />
        <meshStandardMaterial map={label} roughness={0.45} />
      </mesh>

      {/* charge indicator bar */}
      <group position={[0, light ? -0.55 : -s.h / 2 + 0.22, s.d / 2 + 0.004]}>
        <mesh>
          <planeGeometry args={[s.w - 0.5, 0.09]} />
          <meshBasicMaterial color={light ? "#d6dce8" : "#2c3550"} />
        </mesh>
        <mesh ref={charge} position={[0, 0, 0.002]}>
          <planeGeometry args={[s.w - 0.5, 0.09]} />
          <meshBasicMaterial color="#f7b500" toneMapped={false} />
        </mesh>
      </group>

      {/* terminals */}
      {!light &&
        ([
          [-s.w / 2 + 0.32, "#e2231a"],
          [s.w / 2 - 0.32, "#141414"],
        ] as const).map(([x, col]) => (
          <group key={x} position={[x, s.h / 2 + 0.1, 0]}>
            <mesh position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.13, 0.15, 0.12, 32]} />
              <meshStandardMaterial color={col} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.065, 0.075, 0.16, 24]} />
              <meshStandardMaterial color="#c9ccd3" metalness={0.95} roughness={0.22} />
            </mesh>
          </group>
        ))}

      {/* vent caps on tubular */}
      {kind === "tubular" &&
        Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i} position={[-s.w / 2 + 0.3 + i * ((s.w - 0.6) / 5), s.h / 2 + 0.14, 0.18]}>
            <cylinderGeometry args={[0.07, 0.07, 0.07, 20]} />
            <meshStandardMaterial color="#f7b500" roughness={0.5} />
          </mesh>
        ))}

      {/* carry handle on car battery */}
      {kind === "car" && (
        <mesh position={[0, s.h / 2 + 0.11, -0.15]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.42, 0.035, 12, 48, Math.PI]} />
          <meshStandardMaterial color="#0d0f15" roughness={0.6} />
        </mesh>
      )}

      {/* lithium: status leds */}
      {light &&
        [0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-0.3 + i * 0.2, 0.85, s.d / 2 + 0.004]}>
            <circleGeometry args={[0.04, 20]} />
            <meshBasicMaterial color={i < 3 ? "#1fd16a" : "#cfd6e3"} toneMapped={false} />
          </mesh>
        ))}
    </group>
  );
}
