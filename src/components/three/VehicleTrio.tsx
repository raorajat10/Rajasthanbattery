"use client";
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useOnScreen } from "./useOnScreen";

/* Brand palette from the logo */
const RED = "#e2231a";
const BLUE = "#1f4fa8";
const SUN = "#f7b500";

export type VehicleKey = "car" | "truck" | "bike";
type V3 = [number, number, number];

/* ───────────── shared materials (physically based, tuned for studio reflections) ───────────── */
function useMats() {
  return useMemo(() => {
    const paint = (c: string) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.45, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.25 });
    return {
      rubber: new THREE.MeshStandardMaterial({ color: "#15171b", roughness: 0.86, metalness: 0 }),
      rim: new THREE.MeshPhysicalMaterial({ color: "#dfe3ea", metalness: 0.8, roughness: 0.3, clearcoat: 0.6 }),
      rimInner: new THREE.MeshStandardMaterial({ color: "#5b6069", metalness: 0.9, roughness: 0.45, side: THREE.DoubleSide }),
      steel: new THREE.MeshStandardMaterial({ color: "#c4c9d1", metalness: 0.65, roughness: 0.38 }),
      disc: new THREE.MeshStandardMaterial({ color: "#8d929a", metalness: 1, roughness: 0.42 }),
      hub: new THREE.MeshStandardMaterial({ color: "#2a2f38", metalness: 0.8, roughness: 0.35 }),
      chrome: new THREE.MeshStandardMaterial({ color: "#f4f6f8", metalness: 1, roughness: 0.06 }),
      satin: new THREE.MeshStandardMaterial({ color: "#1c1f25", metalness: 0.5, roughness: 0.42 }),
      black: new THREE.MeshStandardMaterial({ color: "#0d0f13", metalness: 0, roughness: 0.62 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#0a1220", metalness: 0.55, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.8 }),
      lens: new THREE.MeshPhysicalMaterial({ color: "#dfe6ee", metalness: 0.9, roughness: 0.08, clearcoat: 1 }),
      lamp: new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#fff3d6", emissiveIntensity: 2.4, toneMapped: false }),
      drl: new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#e8f1ff", emissiveIntensity: 3, toneMapped: false }),
      tail: new THREE.MeshPhysicalMaterial({ color: "#b3120c", emissive: "#ff1a10", emissiveIntensity: 1.4, roughness: 0.15, clearcoat: 1, toneMapped: false }),
      amber: new THREE.MeshStandardMaterial({ color: SUN, emissive: "#ff9d00", emissiveIntensity: 1.3, toneMapped: false }),
      plate: new THREE.MeshStandardMaterial({ color: "#f1f1ec", roughness: 0.45 }),
      caliper: paint(RED),
      paint,
    };
  }, []);
}
type Mats = ReturnType<typeof useMats>;

/* ───────────── helpers ───────────── */

/* Place a group so its local Y axis runs from a to b; children are built along Y in [-len/2, len/2] */
function Along({ a, b, children }: { a: V3; b: V3; children: (len: number) => React.ReactNode }) {
  const { pos, quat, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const d = B.clone().sub(A);
    return { pos: A.clone().add(B).multiplyScalar(0.5), len: d.length(), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a.join(), b.join()]);
  return <group position={pos} quaternion={quat}>{children(len)}</group>;
}

function Rod({ a, b, r, mat }: { a: V3; b: V3; r: number; mat: THREE.Material }) {
  return <Along a={a} b={b}>{(len) => <mesh material={mat} castShadow><cylinderGeometry args={[r, r, len, 16]} /></mesh>}</Along>;
}

/* Coil spring between two points (for the bike's rear shocks) */
function Spring({ a, b, r, mat }: { a: V3; b: V3; r: number; mat: THREE.Material }) {
  return (
    <Along a={a} b={b}>
      {(len) => <SpringGeo len={len} r={r} mat={mat} />}
    </Along>
  );
}
function SpringGeo({ len, r, mat }: { len: number; r: number; mat: THREE.Material }) {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const turns = 9, n = 180;
    for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, -len * 0.4 + t * len * 0.8, Math.sin(a) * r)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, r * 0.2, 8, false);
  }, [len, r]);
  return <mesh geometry={geo} material={mat} />;
}

/* Extrude a side profile (x = length, y = height) into a body; front points to +Z.
   The body is then pinched in plan (rounded nose and tail) and given tumblehome, with smooth creased normals. */
function sideExtrude(shape: THREE.Shape, width: number, { bevel = 0.07, size, len = 2.1, plan = 0.12, tumble = 0, y0 = 0, y1 = 1 }: { bevel?: number; size?: number; len?: number; plan?: number; tumble?: number; y0?: number; y1?: number } = {}) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: size ?? bevel * 0.8, bevelSegments: 8, curveSegments: 40 });
  g.translate(0, 0, -(width - bevel * 2) / 2);
  g.rotateY(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const u = Math.min(1, Math.abs(p.getZ(i)) / len);
    const t = THREE.MathUtils.clamp((p.getY(i) - y0) / (y1 - y0), 0, 1);
    p.setX(i, p.getX(i) * (1 - plan * u ** 3) * (1 - tumble * t * t));
  }
  g.deleteAttribute("normal");
  return toCreasedNormals(g, 0.55);
}

/* ───────────── wheels ───────────── */
type WheelStyle = "alloy" | "steel" | "bike";

function tyreGeo(r: number, w: number, r0: number, round: number) {
  const c = w * round, pts: THREE.Vector2[] = [];
  pts.push(new THREE.Vector2(r0, -w / 2 + 0.002));
  pts.push(new THREE.Vector2(r0 + (r - r0) * 0.35, -w / 2 - w * 0.03)); // sidewall bulge
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(r - c + Math.cos(a) * c, -w / 2 + c + Math.sin(a) * c)); }
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(r - c + Math.cos(a) * c, w / 2 - c + Math.sin(a) * c)); }
  pts.push(new THREE.Vector2(r0 + (r - r0) * 0.35, w / 2 + w * 0.03));
  pts.push(new THREE.Vector2(r0, w / 2 - 0.002));
  return new THREE.LatheGeometry(pts, 64);
}

/* Axle along X. `side` is which way the wheel face points (+1 right, -1 left). */
function Wheel({ r, w, m, side = 1, style = "alloy", spin = true }: { r: number; w: number; m: Mats; side?: number; style?: WheelStyle; spin?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const rimR = style === "bike" ? r * 0.8 : style === "steel" ? r * 0.6 : r * 0.68;
  const tyre = useMemo(() => tyreGeo(r, w, rimR, style === "bike" ? 0.5 : 0.3), [r, w, rimR, style]);
  useFrame((_, dt) => { if (spin && ref.current) ref.current.rotation.x -= dt * 1.4; });
  const face = style === "bike" ? 0 : side * w * 0.3;
  const X: V3 = [0, 0, Math.PI / 2]; // cylinder axis → X
  const spokeAngles = style === "alloy" ? [0, 1, 2, 3, 4].flatMap((i) => [i * 1.2566 - 0.1, i * 1.2566 + 0.1]) : style === "bike" ? [0, 1, 2, 3, 4].map((i) => i * 1.2566) : [];
  const hubR = r * (style === "bike" ? 0.12 : 0.17);
  const spokeLen = rimR - hubR;
  return (
    <group>
      <group ref={ref} userData={{ bake: true }}>
        <mesh geometry={tyre} material={m.rubber} rotation={X} castShadow />
        {/* rim barrel and outer lip */}
        <mesh rotation={X} material={m.rimInner}><cylinderGeometry args={[rimR, rimR, w * 0.84, 48, 1, true]} /></mesh>
        <mesh position={[face, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={m.rim}><torusGeometry args={[rimR, Math.max(0.008, r * 0.03), 10, 64]} /></mesh>
        {style !== "bike" && <mesh position={[-side * w * 0.26, 0, 0]} rotation={X} material={m.black}><cylinderGeometry args={[rimR * 0.98, rimR * 0.98, 0.01, 40]} /></mesh>}

        {/* spokes */}
        {spokeAngles.map((a, i) => (
          <mesh key={i} material={m.rim} position={[face, Math.cos(a) * (hubR + spokeLen / 2), Math.sin(a) * (hubR + spokeLen / 2)]} rotation={[a, 0, 0]}>
            <boxGeometry args={[style === "bike" ? w * 0.25 : r * 0.07, spokeLen, style === "bike" ? r * 0.05 : r * 0.075]} />
          </mesh>
        ))}

        {/* steel truck wheel: dished disc, vent holes, hub, nuts */}
        {style === "steel" && (
          <group position={[face, 0, 0]}>
            <mesh rotation={X} material={m.steel}><cylinderGeometry args={[rimR * 0.97, rimR * 0.97, 0.02, 48]} /></mesh>
            <mesh rotation={[0, Math.PI / 2, 0]} material={m.steel} position={[side * 0.012, 0, 0]}><torusGeometry args={[rimR * 0.62, r * 0.025, 8, 48]} /></mesh>
            {Array.from({ length: 6 }).map((_, i) => { const a = (i / 6) * Math.PI * 2; return (
              <mesh key={i} rotation={X} position={[side * 0.004, Math.cos(a) * rimR * 0.74, Math.sin(a) * rimR * 0.74]} material={m.black}><cylinderGeometry args={[r * 0.06, r * 0.06, 0.03, 16]} /></mesh>
            ); })}
            <mesh rotation={X} position={[side * 0.05, 0, 0]} material={m.satin}><cylinderGeometry args={[r * 0.15, r * 0.22, 0.1, 24]} /></mesh>
            {Array.from({ length: 8 }).map((_, i) => { const a = (i / 8) * Math.PI * 2; return (
              <mesh key={`n${i}`} rotation={X} position={[side * 0.03, Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3]} material={m.chrome}><cylinderGeometry args={[r * 0.035, r * 0.035, 0.05, 6]} /></mesh>
            ); })}
          </group>
        )}

        {/* hub, centre cap, wheel nuts */}
        {style !== "steel" && (
          <group position={[face, 0, 0]}>
            <mesh rotation={X} material={style === "bike" ? m.satin : m.rim}><cylinderGeometry args={[hubR, hubR, style === "bike" ? w * 1.4 : 0.04, 24]} /></mesh>
            {style === "alloy" && <>
              <mesh rotation={X} position={[side * 0.024, 0, 0]} material={m.black}><cylinderGeometry args={[hubR * 0.45, hubR * 0.45, 0.012, 24]} /></mesh>
              {[0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2 + 0.4; return (
                <mesh key={i} rotation={X} position={[side * 0.024, Math.cos(a) * hubR * 0.68, Math.sin(a) * hubR * 0.68]} material={m.chrome}><cylinderGeometry args={[r * 0.022, r * 0.022, 0.016, 6]} /></mesh>
              ); })}
            </>}
          </group>
        )}
      </group>

      {/* brake disc + caliper stay still while the wheel turns */}
      {style === "alloy" && (
        <group position={[side * w * 0.06, 0, 0]}>
          <mesh rotation={X} material={m.disc}><cylinderGeometry args={[rimR * 0.82, rimR * 0.82, 0.018, 48]} /></mesh>
          <mesh rotation={X} material={m.satin}><cylinderGeometry args={[rimR * 0.4, rimR * 0.4, 0.024, 32]} /></mesh>
          <RoundedBox args={[w * 0.28, r * 0.34, r * 0.14]} radius={0.015} position={[side * 0.02, Math.sin(2.3) * rimR * 0.7, Math.cos(2.3) * rimR * 0.7]} rotation={[2.3 - Math.PI / 2, 0, 0]} material={m.caliper} />
        </group>
      )}
    </group>
  );
}

/* ───────────── Car: compact hatchback, front +Z ───────────── */
const Car = memo(function Car({ m }: { m: Mats }) {
  const W = 1.78;
  const body = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.98, 0.3);
    s.lineTo(-2.04, 0.66);
    s.quadraticCurveTo(-2.06, 0.96, -1.8, 1.0);
    s.lineTo(1.0, 0.98);
    s.quadraticCurveTo(1.82, 0.93, 2.0, 0.78);
    s.quadraticCurveTo(2.12, 0.58, 2.04, 0.34);
    s.lineTo(1.86, 0.3);
    s.absarc(1.34, 0.36, 0.5, 0, Math.PI, false);
    s.lineTo(0.84, 0.3);
    s.lineTo(-0.84, 0.3);
    s.absarc(-1.34, 0.36, 0.5, 0, Math.PI, false);
    s.lineTo(-1.84, 0.3);
    s.lineTo(-1.98, 0.3);
    return sideExtrude(s, W, { bevel: 0.15, size: 0.08, plan: 0.12 });
  }, []);
  const glassG = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.74, 0.94);
    s.lineTo(1.06, 0.94);
    s.quadraticCurveTo(0.62, 1.28, 0.26, 1.46);
    s.lineTo(-1.06, 1.47);
    s.quadraticCurveTo(-1.56, 1.34, -1.74, 0.94);
    return sideExtrude(s, W - 0.2, { bevel: 0.06, size: 0.03, plan: 0.1, tumble: 0.18, y0: 0.94, y1: 1.5 });
  }, []);
  const roofG = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.12, 1.42);
    s.lineTo(0.32, 1.42);
    s.quadraticCurveTo(0.26, 1.5, 0.12, 1.53);
    s.lineTo(-1.02, 1.53);
    s.quadraticCurveTo(-1.16, 1.5, -1.12, 1.42);
    return sideExtrude(s, W - 0.14, { bevel: 0.05, size: 0.03, plan: 0.1, tumble: 0.18, y0: 0.94, y1: 1.5 });
  }, []);
  const paint = useMemo(() => m.paint(BLUE), [m]);
  // x of the flank at a given z, so side details sit on the skin
  const flank = (z: number) => 0.89 * (1 - 0.12 * (Math.abs(z) / 2.1) ** 3);
  return (
    <group>
      <mesh geometry={body} material={paint} castShadow />
      <mesh geometry={glassG} material={m.glass} />
      <mesh geometry={roofG} material={paint} castShadow />

      {/* pillars: body-colour A and C, black B, black belt line */}
      {[-1, 1].map((sx) => (
        <group key={`p${sx}`}>
          <Rod a={[sx * 0.775, 0.97, 1.0]} b={[sx * 0.66, 1.45, 0.27]} r={0.035} mat={paint} />
          <Rod a={[sx * 0.77, 0.97, -1.68]} b={[sx * 0.66, 1.45, -1.06]} r={0.07} mat={paint} />
          <Rod a={[sx * 0.79, 0.97, -0.3]} b={[sx * 0.67, 1.45, -0.38]} r={0.03} mat={m.black} />
          <mesh position={[sx * 0.8, 0.975, -0.34]} material={m.black}><boxGeometry args={[0.02, 0.03, 2.7]} /></mesh>
          {/* roof rail */}
          <Rod a={[sx * 0.58, 1.565, 0.12]} b={[sx * 0.58, 1.565, -0.98]} r={0.018} mat={m.black} />
        </group>
      ))}

      {/* front: headlamp clusters with projector + DRL, grille, bumper intake, plate */}
      {[-1, 1].map((sx) => (
        <group key={`h${sx}`} position={[sx * 0.56, 0.77, 2.05]} rotation={[-0.55, sx * 0.32, 0]}>
          <RoundedBox args={[0.46, 0.16, 0.12]} radius={0.05} material={m.satin} />
          <RoundedBox args={[0.42, 0.12, 0.04]} radius={0.04} position={[0, 0.01, 0.05]} material={m.lens} />
          <mesh position={[-sx * 0.08, 0.015, 0.07]} material={m.lamp}><sphereGeometry args={[0.042, 20, 16]} /></mesh>
          <mesh position={[sx * 0.08, 0.015, 0.07]} material={m.lamp}><sphereGeometry args={[0.036, 20, 16]} /></mesh>
          <mesh position={[0, -0.05, 0.072]} material={m.drl}><boxGeometry args={[0.38, 0.014, 0.01]} /></mesh>
        </group>
      ))}
      <RoundedBox args={[0.86, 0.2, 0.08]} radius={0.05} position={[0, 0.63, 2.13]} rotation={[-0.25, 0, 0]} material={m.black} />
      <RoundedBox args={[0.9, 0.035, 0.04]} radius={0.015} position={[0, 0.74, 2.12]} rotation={[-0.25, 0, 0]} material={m.chrome} />
      {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.58 + i * 0.05, 2.17 - i * 0.012]} material={m.satin}><boxGeometry args={[0.8, 0.012, 0.02]} /></mesh>)}
      <mesh position={[0, 0.47, 2.165]} material={m.plate}><boxGeometry args={[0.52, 0.11, 0.012]} /></mesh>
      <RoundedBox args={[1.2, 0.12, 0.08]} radius={0.04} position={[0, 0.36, 2.1]} material={m.black} />
      {[-1, 1].map((sx) => <mesh key={`f${sx}`} position={[sx * 0.66, 0.4, 2.1]} rotation={[Math.PI / 2, 0, 0]} material={m.lamp}><cylinderGeometry args={[0.035, 0.035, 0.03, 20]} /></mesh>)}

      {/* rear: wrap-around tail lamps, plate, diffuser */}
      {[-1, 1].map((sx) => (
        <group key={`t${sx}`} position={[sx * 0.6, 0.84, -2.08]} rotation={[0, sx * -0.38, 0]}>
          <RoundedBox args={[0.44, 0.13, 0.07]} radius={0.04} material={m.tail} />
          <mesh position={[0, -0.02, -0.036]} material={m.drl}><boxGeometry args={[0.1, 0.03, 0.01]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.58, -2.135]} material={m.plate}><boxGeometry args={[0.52, 0.11, 0.012]} /></mesh>
      <RoundedBox args={[1.5, 0.14, 0.1]} radius={0.04} position={[0, 0.36, -2.07]} material={m.black} />
      <Rod a={[0.5, 0.3, -2.06]} b={[0.5, 0.3, -2.16]} r={0.035} mat={m.chrome} />
      {/* rear wiper + shark-fin antenna */}
      <Rod a={[0, 1.02, -1.83]} b={[0.32, 1.22, -1.64]} r={0.008} mat={m.black} />
      <RoundedBox args={[0.06, 0.06, 0.18]} radius={0.025} position={[0, 1.56, -0.92]} material={m.black} />

      {/* flank: arch cladding, sills, door shut lines, handles, mirrors */}
      {[-1, 1].map((sx) => (
        <group key={`s${sx}`}>
          {[1.34, -1.34].map((z) => (
            <mesh key={z} position={[sx * (flank(z) - 0.03), 0.36, z]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1, 0.6]} material={m.black}>
              <torusGeometry args={[0.47, 0.04, 10, 40, Math.PI]} />
            </mesh>
          ))}
          <RoundedBox args={[0.06, 0.1, 1.62]} radius={0.03} position={[sx * 0.87, 0.34, 0]} material={m.black} />
          {[[0.88, 0.62, 0.5], [-0.32, 0.65, 0.58], [-0.84, 0.74, 0.4]].map(([z, y, h]) => (
            <mesh key={z} position={[sx * (flank(z) + 0.002), y, z]} material={m.black}><boxGeometry args={[0.006, h, 0.007]} /></mesh>
          ))}
          {[0.32, -0.72].map((z) => <RoundedBox key={z} args={[0.025, 0.035, 0.16]} radius={0.012} position={[sx * (flank(z) + 0.01), 0.88, z]} material={m.chrome} />)}
          <Rod a={[sx * 0.8, 1.0, 0.92]} b={[sx * 0.9, 1.04, 0.88]} r={0.02} mat={m.black} />
          <RoundedBox args={[0.2, 0.12, 0.12]} radius={0.045} position={[sx * 0.98, 1.06, 0.86]} material={paint} />
          <mesh position={[sx * 0.98, 1.06, 0.795]} material={m.glass}><boxGeometry args={[0.16, 0.08, 0.01]} /></mesh>
        </group>
      ))}
      {/* wipers */}
      {[-0.1, 0.5].map((x) => <Rod key={x} a={[x - 0.3, 1.0, 1.02]} b={[x + 0.12, 1.02, 0.98]} r={0.008} mat={m.black} />)}

      {/* wheels */}
      {[1.34, -1.34].map((z) => [-1, 1].map((sx) => (
        <group key={`${z}${sx}`} position={[sx * 0.74, 0.36, z]}><Wheel r={0.36} w={0.24} m={m} side={sx} style="alloy" /></group>
      )))}
    </group>
  );
});

/* ───────────── Truck: cab-over goods carrier, faces camera (+Z) ───────────── */
const Truck = memo(function Truck({ m }: { m: Mats }) {
  const cab = useMemo(() => m.paint(RED), [m]);
  const box = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#eef1f5", metalness: 0.2, roughness: 0.4, clearcoat: 0.5 }), []);
  const stripe = useMemo(() => m.paint(BLUE), [m]);
  const gold = useMemo(() => m.paint(SUN), [m]);
  const deflector = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.5, 2.9);
    s.lineTo(1.9, 2.9);
    s.quadraticCurveTo(1.15, 3.02, 0.5, 3.5);
    s.lineTo(0.5, 2.9);
    return sideExtrude(s, 2.3, { bevel: 0.05, size: 0.03, plan: 0, len: 10 });
  }, []);
  const ribs = useMemo(() => Array.from({ length: 9 }, (_, i) => 0.28 - i * 0.54), []);
  return (
    <group>
      {/* chassis rails + subframe */}
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.52, 0.76, -1.0]} material={m.satin}><boxGeometry args={[0.16, 0.26, 6.3]} /></mesh>)}
      <mesh position={[0, 0.97, -1.85]} material={m.black}><boxGeometry args={[1.6, 0.12, 4.5]} /></mesh>

      {/* cargo body: ribbed aluminium box with brand bands */}
      <RoundedBox args={[2.46, 2.5, 4.6]} radius={0.06} smoothness={4} position={[0, 2.28, -1.85]} material={box} castShadow />
      <RoundedBox args={[2.5, 0.22, 4.52]} radius={0.04} position={[0, 1.5, -1.85]} material={stripe} />
      <RoundedBox args={[2.5, 0.07, 4.52]} radius={0.02} position={[0, 1.68, -1.85]} material={gold} />
      {[-1, 1].map((sx) => (
        <group key={`r${sx}`}>
          {ribs.map((z) => <mesh key={z} position={[sx * 1.245, 2.28, z]} material={m.rim}><boxGeometry args={[0.03, 2.44, 0.05]} /></mesh>)}
          <mesh position={[sx * 1.25, 3.5, -1.85]} material={m.rim}><boxGeometry args={[0.04, 0.07, 4.6]} /></mesh>
          <mesh position={[sx * 1.25, 1.06, -1.85]} material={m.rim}><boxGeometry args={[0.04, 0.07, 4.6]} /></mesh>
        </group>
      ))}
      {/* rear doors: split line, hinges, locking bars, lamps, under-run bar, mud flaps */}
      <mesh position={[0, 2.28, -4.155]} material={m.black}><boxGeometry args={[0.02, 2.4, 0.01]} /></mesh>
      {[-0.75, -0.25, 0.25, 0.75].map((x) => <Rod key={x} a={[x, 1.15, -4.18]} b={[x, 3.42, -4.18]} r={0.02} mat={m.chrome} />)}
      {[-1, 1].map((sx) => (
        <group key={`b${sx}`}>
          <RoundedBox args={[0.3, 0.12, 0.06]} radius={0.03} position={[sx * 0.9, 0.86, -4.13]} material={m.tail} />
          <RoundedBox args={[0.12, 0.12, 0.06]} radius={0.03} position={[sx * 0.66, 0.86, -4.13]} material={m.amber} />
          <mesh position={[sx * 0.9, 0.42, -4.02]} material={m.black}><boxGeometry args={[0.5, 0.5, 0.02]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.62, -4.12]} material={m.satin}><boxGeometry args={[2.2, 0.12, 0.1]} /></mesh>
      {/* rear mudguards */}
      {[-1, 1].map((sx) => <RoundedBox key={`g${sx}`} args={[0.72, 0.05, 2.4]} radius={0.02} position={[sx * 0.9, 1.12, -2.95]} material={m.black} />)}

      {/* fuel tank (left) and battery box (right) */}
      <group position={[-0.95, 0.66, -0.55]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.rim} castShadow><cylinderGeometry args={[0.28, 0.28, 0.95, 32]} /></mesh>
        {[-0.3, 0.3].map((z) => <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} material={m.black}><torusGeometry args={[0.285, 0.015, 8, 32]} /></mesh>)}
        <mesh position={[0, 0.28, 0.2]} material={m.chrome}><cylinderGeometry args={[0.05, 0.05, 0.04, 16]} /></mesh>
      </group>
      <group position={[0.95, 0.7, -0.55]}>
        <RoundedBox args={[0.38, 0.44, 0.78]} radius={0.03} material={m.satin} />
        <mesh position={[0.195, 0.08, 0]} material={stripe}><boxGeometry args={[0.01, 0.1, 0.7]} /></mesh>
      </group>

      {/* cab */}
      <RoundedBox args={[2.34, 2.0, 1.7]} radius={0.16} smoothness={6} position={[0, 1.88, 1.32]} material={cab} castShadow />
      {/* roof air deflector: a wedge from the cab roof up to the cargo box line */}
      <mesh geometry={deflector} material={cab} castShadow />      {/* sun visor */}
      <RoundedBox args={[2.24, 0.06, 0.3]} radius={0.025} position={[0, 2.82, 2.24]} rotation={[0.18, 0, 0]} material={cab} />
      {/* windscreen with rubber surround, wipers */}
      <RoundedBox args={[2.16, 0.98, 0.06]} radius={0.06} position={[0, 2.3, 2.15]} rotation={[-0.08, 0, 0]} material={m.black} />
      <RoundedBox args={[2.06, 0.9, 0.06]} radius={0.05} position={[0, 2.3, 2.17]} rotation={[-0.08, 0, 0]} material={m.glass} />
      <mesh position={[0, 2.3, 2.205]} rotation={[-0.08, 0, 0]} material={m.black}><boxGeometry args={[0.04, 0.9, 0.02]} /></mesh>
      {[-0.55, 0.45].map((x) => <Rod key={x} a={[x - 0.35, 1.9, 2.22]} b={[x + 0.3, 2.08, 2.215]} r={0.012} mat={m.black} />)}
      {/* side windows, door seams, handles, steps, wheel-arch trim */}
      {[-1, 1].map((sx) => (
        <group key={`c${sx}`}>
          <RoundedBox args={[0.06, 0.72, 0.9]} radius={0.03} position={[sx * 1.16, 2.3, 1.48]} material={m.glass} />
          <mesh position={[sx * 1.172, 1.82, 0.63]} material={m.black}><boxGeometry args={[0.006, 1.72, 0.008]} /></mesh>
          <mesh position={[sx * 1.172, 1.86, 1.36]} material={m.black}><boxGeometry args={[0.006, 0.008, 1.42]} /></mesh>
          <RoundedBox args={[0.03, 0.05, 0.2]} radius={0.015} position={[sx * 1.185, 1.74, 0.86]} material={m.chrome} />
          <RoundedBox args={[0.36, 0.05, 0.28]} radius={0.02} position={[sx * 1.0, 0.62, 1.96]} material={m.satin} />
          <mesh position={[sx * 1.16, 0.52, 1.25]} rotation={[0, Math.PI / 2, 0]} material={m.black}><torusGeometry args={[0.62, 0.05, 10, 40, Math.PI]} /></mesh>
          {/* mirror on an arm */}
          <Rod a={[sx * 1.17, 2.5, 1.95]} b={[sx * 1.44, 2.48, 2.08]} r={0.018} mat={m.satin} />
          <RoundedBox args={[0.12, 0.6, 0.2]} radius={0.05} position={[sx * 1.48, 2.2, 2.1]} material={m.satin} />
          <mesh position={[sx * 1.48, 2.2, 1.995]} material={m.glass}><boxGeometry args={[0.09, 0.54, 0.01]} /></mesh>
        </group>
      ))}
      {/* grille + chrome bars + logo bar */}
      <RoundedBox args={[1.5, 0.72, 0.08]} radius={0.06} position={[0, 1.3, 2.17]} material={m.black} />
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, 1.04 + i * 0.13, 2.225]} material={m.chrome}><boxGeometry args={[1.36, 0.035, 0.03]} /></mesh>)}
      {/* headlamps with indicators */}
      {[-1, 1].map((sx) => (
        <group key={`l${sx}`} position={[sx * 0.92, 1.28, 2.18]}>
          <RoundedBox args={[0.38, 0.28, 0.08]} radius={0.06} material={m.satin} />
          <RoundedBox args={[0.32, 0.22, 0.04]} radius={0.05} position={[0, 0, 0.03]} material={m.lens} />
          <mesh position={[0, 0, 0.055]} material={m.lamp}><sphereGeometry args={[0.07, 20, 16]} /></mesh>
          <RoundedBox args={[0.12, 0.24, 0.08]} radius={0.04} position={[sx * 0.27, 0, -0.01]} material={m.amber} />
        </group>
      ))}
      {/* roof marker lights */}
      {[-0.6, -0.2, 0.2, 0.6].map((x) => <mesh key={x} position={[x, 3.4, 1.55]} material={m.amber}><sphereGeometry args={[0.045, 12, 12]} /></mesh>)}
      {/* bumper, fog lamps, plate */}
      <RoundedBox args={[2.44, 0.34, 0.34]} radius={0.08} position={[0, 0.7, 2.12]} material={m.satin} />
      {[-1, 1].map((sx) => <mesh key={`fg${sx}`} position={[sx * 0.85, 0.7, 2.29]} rotation={[Math.PI / 2, 0, 0]} material={m.lamp}><cylinderGeometry args={[0.06, 0.06, 0.03, 20]} /></mesh>)}
      <mesh position={[0, 0.7, 2.295]} material={m.plate}><boxGeometry args={[0.6, 0.15, 0.012]} /></mesh>

      {/* wheels: single front axle, twin tyres on both rear axles */}
      {[-1, 1].map((sx) => <group key={`fw${sx}`} position={[sx * 1.02, 0.52, 1.25]}><Wheel r={0.52} w={0.36} m={m} side={sx} style="steel" /></group>)}
      {[-2.4, -3.5].map((z) => [-1, 1].map((sx) => (
        <group key={`${z}${sx}`}>
          <group position={[sx * 1.06, 0.52, z]}><Wheel r={0.52} w={0.3} m={m} side={sx} style="steel" /></group>
          <group position={[sx * 0.74, 0.52, z]}><Wheel r={0.52} w={0.3} m={m} side={sx} style="steel" /></group>
        </group>
      )))}
    </group>
  );
});

/* ───────────── Motorcycle: 150cc street bike, front +Z ───────────── */
const Bike = memo(function Bike({ m }: { m: Mats }) {
  const gold = useMemo(() => m.paint(SUN), [m]);
  const R = 0.31, FZ = 0.72, RZ = -0.68;
  // fork axis from the front axle up to the steering head
  const fork = (t: number, x: number): V3 => [x, R + 0.73 * t, FZ - 0.32 * t];
  const header = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 0.6, 0.27), new THREE.Vector3(0.08, 0.34, 0.3), new THREE.Vector3(0.14, 0.2, 0.06),
    new THREE.Vector3(0.16, 0.24, -0.3), new THREE.Vector3(0.18, 0.36, -0.5),
  ]), 60, 0.024, 12, false), []);
  const frontFender = useMemo(() => new THREE.CylinderGeometry(R + 0.05, R + 0.05, 0.12, 40, 1, true, 0.25, 1.9), []);
  const rearHugger = useMemo(() => new THREE.CylinderGeometry(R + 0.04, R + 0.04, 0.14, 40, 1, true, 1.4, 1.1), []);
  return (
    <group>
      {/* wheels */}
      <group position={[0, R, FZ]}><Wheel r={R} w={0.11} m={m} style="bike" /></group>
      <group position={[0, R, RZ]}><Wheel r={R} w={0.14} m={m} style="bike" /></group>
      {/* brake discs + calipers */}
      <mesh position={[-0.06, R, FZ]} rotation={[0, 0, Math.PI / 2]} material={m.disc}><cylinderGeometry args={[0.19, 0.19, 0.008, 40]} /></mesh>
      <RoundedBox args={[0.05, 0.12, 0.07]} radius={0.015} position={[-0.075, R + 0.12, FZ - 0.12]} rotation={[0.6, 0, 0]} material={m.caliper} />
      <mesh position={[0.07, R, RZ]} rotation={[0, 0, Math.PI / 2]} material={m.disc}><cylinderGeometry args={[0.13, 0.13, 0.008, 32]} /></mesh>
      {/* fenders */}
      <mesh geometry={frontFender} position={[0, R, FZ]} rotation={[0, 0, Math.PI / 2]}><meshPhysicalMaterial attach="material" color={SUN} metalness={0.45} roughness={0.32} clearcoat={1} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={rearHugger} position={[0, R, RZ]} rotation={[0, 0, Math.PI / 2]}><meshStandardMaterial attach="material" color="#0d0f13" roughness={0.6} side={THREE.DoubleSide} /></mesh>

      {/* telescopic fork: satin sliders, chrome stanchions, triple clamps */}
      {[-1, 1].map((sx) => (
        <group key={`f${sx}`}>
          <Rod a={fork(0, sx * 0.09)} b={fork(0.46, sx * 0.09)} r={0.032} mat={m.satin} />
          <Rod a={fork(0.42, sx * 0.09)} b={fork(1, sx * 0.09)} r={0.024} mat={m.chrome} />
        </group>
      ))}
      {[0.76, 0.98].map((t) => <RoundedBox key={t} args={[0.28, 0.035, 0.09]} radius={0.015} position={fork(t, 0)} rotation={[-0.41, 0, 0]} material={m.satin} />)}
      {/* headlamp, cowl, clocks */}
      <group position={[0, 0.9, 0.6]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.satin}><cylinderGeometry args={[0.09, 0.08, 0.12, 28]} /></mesh>
        <mesh position={[0, 0, 0.062]} rotation={[Math.PI / 2, 0, 0]} material={m.lens}><cylinderGeometry args={[0.078, 0.078, 0.01, 28]} /></mesh>
        <mesh position={[0, 0, 0.066]} rotation={[Math.PI / 2, 0, 0]} material={m.lamp}><cylinderGeometry args={[0.04, 0.04, 0.01, 20]} /></mesh>
        <mesh position={[0, 0.1, 0.02]} rotation={[0.5, 0, 0]} scale={[0.12, 0.05, 0.1]} material={gold}><sphereGeometry args={[1, 24, 16]} /></mesh>
        {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.13, -0.02, -0.02]} material={m.amber}><sphereGeometry args={[0.022, 12, 10]} /></mesh>)}
      </group>
      <RoundedBox args={[0.16, 0.05, 0.1]} radius={0.02} position={[0, 1.08, 0.42]} rotation={[-0.6, 0, 0]} material={m.black} />
      {/* handlebar, grips, levers, mirrors */}
      <Rod a={[-0.32, 1.1, 0.3]} b={[0.32, 1.1, 0.3]} r={0.013} mat={m.satin} />
      {[-1, 1].map((sx) => (
        <group key={`h${sx}`}>
          <mesh position={[sx * 0.36, 1.1, 0.3]} rotation={[0, 0, Math.PI / 2]} material={m.black}><cylinderGeometry args={[0.024, 0.024, 0.11, 14]} /></mesh>
          <Rod a={[sx * 0.24, 1.11, 0.32]} b={[sx * 0.38, 1.1, 0.4]} r={0.007} mat={m.chrome} />
          <Rod a={[sx * 0.22, 1.11, 0.31]} b={[sx * 0.3, 1.3, 0.34]} r={0.007} mat={m.satin} />
          <RoundedBox args={[0.13, 0.08, 0.025]} radius={0.012} position={[sx * 0.31, 1.32, 0.345]} material={m.black} />
        </group>
      ))}

      {/* frame: twin spars, down-tube cradle, subframe */}
      {[-1, 1].map((sx) => (
        <group key={`fr${sx}`}>
          <Rod a={[sx * 0.06, 0.98, 0.42]} b={[sx * 0.12, 0.76, -0.08]} r={0.022} mat={m.satin} />
          <Rod a={[sx * 0.12, 0.76, -0.08]} b={[sx * 0.12, 0.48, -0.2]} r={0.022} mat={m.satin} />
          <Rod a={[sx * 0.11, 0.76, -0.08]} b={[sx * 0.08, 0.9, -0.66]} r={0.015} mat={m.satin} />
        </group>
      ))}
      <Rod a={[0, 0.88, 0.46]} b={[0, 0.3, 0.24]} r={0.022} mat={m.satin} />
      <Rod a={[0, 0.3, 0.24]} b={[0, 0.25, -0.12]} r={0.02} mat={m.satin} />

      {/* engine: crankcase, finned alloy cylinder, side covers */}
      <RoundedBox args={[0.28, 0.24, 0.36]} radius={0.06} position={[0, 0.4, 0.02]} material={m.satin} castShadow />
      <group position={[0, 0.62, 0.14]} rotation={[0.35, 0, 0]}>
        <mesh material={m.rim}><cylinderGeometry args={[0.085, 0.085, 0.26, 24]} /></mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[0, -0.1 + i * 0.04, 0]} material={m.rim}><boxGeometry args={[0.24, 0.012, 0.22]} /></mesh>)}
        <RoundedBox args={[0.2, 0.06, 0.18]} radius={0.025} position={[0, 0.15, 0]} material={m.satin} />
      </group>
      <mesh position={[0.15, 0.42, 0.06]} rotation={[0, 0, Math.PI / 2]} material={m.rim}><cylinderGeometry args={[0.1, 0.1, 0.04, 32]} /></mesh>
      <mesh position={[-0.15, 0.42, -0.02]} rotation={[0, 0, Math.PI / 2]} material={m.rim}><cylinderGeometry args={[0.085, 0.085, 0.04, 32]} /></mesh>

      {/* exhaust: header + muffler with chrome tip */}
      <mesh geometry={header} material={m.chrome} />
      <Rod a={[0.18, 0.36, -0.5]} b={[0.2, 0.52, -0.92]} r={0.06} mat={m.satin} />
      <mesh position={[0.2, 0.525, -0.935]} rotation={[0.36, 0, 0]} material={m.chrome}><cylinderGeometry args={[0.05, 0.05, 0.03, 20]} /></mesh>

      {/* swingarm, twin rear shocks with gold springs, chain + sprockets */}
      {[-1, 1].map((sx) => (
        <group key={`sw${sx}`}>
          <Rod a={[sx * 0.1, 0.48, -0.2]} b={[sx * 0.1, R, RZ]} r={0.026} mat={m.satin} />
          <Rod a={[sx * 0.12, 0.36, -0.6]} b={[sx * 0.11, 0.88, -0.52]} r={0.016} mat={m.chrome} />
          <Spring a={[sx * 0.12, 0.42, -0.59]} b={[sx * 0.11, 0.82, -0.53]} r={0.024} mat={gold} />
        </group>
      ))}
      <mesh position={[-0.125, 0.42, -0.08]} rotation={[0, 0, Math.PI / 2]} material={m.satin}><cylinderGeometry args={[0.05, 0.05, 0.015, 20]} /></mesh>
      <mesh position={[-0.125, R, RZ]} rotation={[0, 0, Math.PI / 2]} material={m.satin}><cylinderGeometry args={[0.1, 0.1, 0.012, 28]} /></mesh>
      <Rod a={[-0.125, 0.47, -0.08]} b={[-0.125, R + 0.1, RZ]} r={0.009} mat={m.hub} />
      <Rod a={[-0.125, 0.37, -0.08]} b={[-0.125, R - 0.1, RZ]} r={0.009} mat={m.hub} />
      <mesh position={[-0.135, 0.5, -0.36]} rotation={[-0.2, 0, 0]} material={m.black}><boxGeometry args={[0.01, 0.06, 0.48]} /></mesh>
      {/* footpegs */}
      {[-1, 1].map((sx) => <Rod key={`fp${sx}`} a={[sx * 0.12, 0.4, -0.12]} b={[sx * 0.24, 0.4, -0.14]} r={0.014} mat={m.black} />)}

      {/* fuel tank with shrouds and cap, seats, side panel, tail */}
      <mesh position={[0, 0.98, 0.12]} rotation={[0.15, 0, 0]} scale={[0.24, 0.16, 0.36]} material={gold} castShadow><sphereGeometry args={[1, 40, 28]} /></mesh>
      {[-1, 1].map((sx) => <mesh key={`sh${sx}`} position={[sx * 0.19, 0.86, 0.3]} rotation={[0.3, sx * 0.25, 0]} scale={[0.05, 0.13, 0.2]} material={gold}><sphereGeometry args={[1, 24, 16]} /></mesh>)}
      <mesh position={[0, 1.13, 0.2]} material={m.chrome}><cylinderGeometry args={[0.045, 0.045, 0.02, 20]} /></mesh>
      <RoundedBox args={[0.26, 0.08, 0.46]} radius={0.035} position={[0, 0.97, -0.28]} rotation={[-0.06, 0, 0]} material={m.black} />
      <RoundedBox args={[0.22, 0.07, 0.28]} radius={0.03} position={[0, 1.01, -0.6]} rotation={[-0.12, 0, 0]} material={m.black} />
      <RoundedBox args={[0.24, 0.18, 0.3]} radius={0.05} position={[0, 0.82, -0.36]} material={gold} />
      <RoundedBox args={[0.18, 0.11, 0.3]} radius={0.045} position={[0, 0.99, -0.84]} rotation={[0.25, 0, 0]} material={gold} />
      <mesh position={[0, 0.98, -0.985]} rotation={[0.25, 0, 0]} material={m.tail}><boxGeometry args={[0.12, 0.04, 0.02]} /></mesh>
      <Rod a={[0, 0.94, -0.92]} b={[0, 0.78, -1.0]} r={0.012} mat={m.black} />
      <mesh position={[0, 0.76, -1.01]} rotation={[0.15, 0, 0]} material={m.plate}><boxGeometry args={[0.2, 0.11, 0.008]} /></mesh>
      {[-1, 1].map((sx) => (
        <group key={`i${sx}`}>
          <Rod a={[sx * 0.04, 0.86, -0.95]} b={[sx * 0.13, 0.86, -0.96]} r={0.007} mat={m.black} />
          <mesh position={[sx * 0.14, 0.86, -0.965]} material={m.amber}><sphereGeometry args={[0.02, 12, 10]} /></mesh>
        </group>
      ))}
    </group>
  );
});

/* ───────────── "Light cone" the vehicles burst out of ───────────── */
function LightCone({ reduce }: { reduce: boolean }) {
  const rings = useRef<THREE.Group>(null);
  const coneMat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(SUN) } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform vec3 uColor; varying vec2 vUv; void main(){ float a = pow(1.0 - vUv.y, 1.6) * 0.18 * smoothstep(0.0, 0.25, vUv.y); gl_FragColor = vec4(uColor, a); }",
  }), []);
  const N = 6;
  useFrame((_, dt) => {
    if (reduce || !rings.current) return;
    rings.current.children.forEach((r) => {
      r.userData.t = ((r.userData.t ?? 0) + dt * 0.18) % 1;
      const t = r.userData.t as number;
      r.position.z = -9 + t * 9;
      const s = 0.15 + t * 3.1;
      r.scale.set(s, s, s);
      ((r as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = Math.sin(t * Math.PI) * 0.3;
    });
  });
  return (
    <group position={[0.35, 1.3, 0]}>
      <mesh material={coneMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4.5]}>
        <coneGeometry args={[3.3, 9, 64, 1, true]} />
      </mesh>
      <group ref={rings}>
        {Array.from({ length: N }).map((_, i) => (
          <mesh key={i} userData={{ t: i / N }} position={[0, 0, -9 + (i / N) * 9]} scale={0.15 + (i / N) * 3.1}>
            <torusGeometry args={[1, 0.006, 8, 96]} />
            <meshBasicMaterial color={SUN} transparent opacity={reduce ? 0.1 : 0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ───────────── draw-call baking ─────────────
   Each vehicle is authored from hundreds of small meshes. After mount, every static mesh is merged into one mesh
   per material (the wheels' spinning groups are baked on their own so they still turn): ~600 draw calls become ~150. */
function bake(root: THREE.Object3D) {
  const made: THREE.Mesh[] = [];
  const visit = (node: THREE.Object3D) => {
    node.updateWorldMatrix(true, true);
    const inv = node.matrixWorld.clone().invert();
    const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
    const walk = (o: THREE.Object3D) => {
      for (const c of o.children) {
        if (c.userData.bake) { visit(c); continue; }
        const mesh = c as THREE.Mesh;
        if (mesh.isMesh && !Array.isArray(mesh.material) && !mesh.userData.baked) {
          const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
          for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
          g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld));
          const list = byMat.get(mesh.material) ?? [];
          list.push(g);
          byMat.set(mesh.material, list);
          mesh.visible = false;
        }
        walk(c);
      }
    };
    walk(node);
    byMat.forEach((gs, mat) => {
      const merged = mergeGeometries(gs);
      gs.forEach((g) => g.dispose());
      if (!merged) return;
      const out = new THREE.Mesh(merged, mat);
      out.userData.baked = true;
      node.add(out);
      made.push(out);
    });
  };
  visit(root);
  return () => made.forEach((x) => { x.removeFromParent(); x.geometry.dispose(); });
}

function Baked({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => (ref.current ? bake(ref.current) : undefined), []);
  return <group ref={ref}>{children}</group>;
}

/* ───────────── a vehicle that flies out of the cone, then settles on the ground ───────────── */
const START = new THREE.Vector3(0.35, 1.3, -9);
const ease = (t: number) => 1 - Math.pow(1 - t, 4);
// overshoots past 1 then settles: the vehicle lunges toward the viewer before easing back into place
const lunge = (t: number) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

function Slot({ id, to, rot, scale, delay, reduce, active, onPick, onHover, children }: {
  id: VehicleKey; to: V3; rot: V3; scale: number; delay: number; reduce: boolean;
  active: VehicleKey | null; onPick: (k: VehicleKey) => void; onHover: (k: VehicleKey | null) => void; children: React.ReactNode;
}) {
  const g = useRef<THREE.Group>(null);
  const end = useMemo(() => new THREE.Vector3(...to), [to]);
  // own timer from frame deltas: the canvas pauses off-screen and R3F restarts its clock on resume
  const elapsed = useRef(0);
  const phase = useMemo(() => Math.random() * 6, []);
  useFrame((_, dt) => {
    if (!g.current) return;
    const now = (elapsed.current += Math.min(dt, 0.1));
    const t = reduce ? 1 : THREE.MathUtils.clamp((now - delay) / 1.8, 0, 1);
    const p = ease(t), l = reduce ? 1 : lunge(t);
    // x/z overshoot toward the camera (out of the screen); height lands without dipping below the floor
    g.current.position.set(
      THREE.MathUtils.lerp(START.x, end.x, l),
      THREE.MathUtils.lerp(START.y, end.y, p) + Math.sin(now * 2.2 + phase) * 0.006 * p, // faint suspension idle
      THREE.MathUtils.lerp(START.z, end.z, l),
    );
    const hover = active === id ? 1.05 : 1;
    const target = THREE.MathUtils.lerp(0.04, scale, l) * hover;
    const cur = g.current.scale.x;
    g.current.scale.setScalar(t < 1 ? target : THREE.MathUtils.lerp(cur, target, 0.12));
    g.current.rotation.set(rot[0], rot[1] + (1 - p) * (rot[1] >= 0 ? 1.4 : -1.4), rot[2] * p);
  });
  return (
    <group ref={g} scale={0.04} position={START.toArray()}
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onPick(id); }}
      onPointerOver={(e) => { e.stopPropagation(); onHover(id); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }}>
      {children}
    </group>
  );
}

function Rig({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const p = state.pointer;
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, p.x * 0.18, 0.05);
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, -p.y * 0.05, 0.05);
  });
  return <group ref={ref}>{children}</group>;
}

/* Frame the group for any canvas shape: on narrow / portrait stages the camera pulls back so nothing is cropped */
const AIM = new THREE.Vector3(0.35, 0.95, 0);
function FitCamera() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const halfWidth = 2.8; // the group's half-width in world units, lunge included
    const d = Math.max(10.4, halfWidth / (Math.tan(THREE.MathUtils.degToRad(16)) * aspect) + 2.2);
    camera.position.set(AIM.x, AIM.y + 0.14 * d, d);
    camera.lookAt(AIM);
  }, [camera, size.width, size.height]);
  return null;
}

function Scene({ reduce, active, onPick, onHover }: { reduce: boolean; active: VehicleKey | null; onPick: (k: VehicleKey) => void; onHover: (k: VehicleKey | null) => void }) {
  const m = useMats();
  const common = { reduce, active, onPick, onHover };
  // the contact shadow re-renders the whole scene every frame; once the vehicles have landed, freeze it
  const [settled, setSettled] = useState(reduce);
  const run = useRef(0);
  useFrame((_, dt) => { if (!settled && (run.current += Math.min(dt, 0.1)) > 2.6) setSettled(true); });
  return (
    <>
      <FitCamera />
      <LightCone reduce={reduce} />
      <Rig>
        {/* packed into a tight wedge from the cone's mouth: truck behind, car and bike pushed out toward the viewer */}
        <Slot id="truck" to={[0.35, 0, -0.9]} rot={[0.04, 0, 0]} scale={0.74} delay={0.1} {...common}><Baked><Truck m={m} /></Baked></Slot>
        <Slot id="car" to={[-0.72, 0, 2.15]} rot={[0.05, -0.46, 0]} scale={0.76} delay={0.25} {...common}><Baked><Car m={m} /></Baked></Slot>
        {/* bike parked on its side-stand lean */}
        <Slot id="bike" to={[1.62, 0, 2.3]} rot={[0.04, 0.6, -0.1]} scale={1.15} delay={0.4} {...common}><Baked><Bike m={m} /></Baked></Slot>
      </Rig>
      <ContactShadows frames={settled ? 1 : Infinity} position={[0, -0.005, 0]} opacity={0.75} scale={12} blur={2.2} far={3} resolution={512} color="#000814" />
      <Sparkles count={36} scale={[7, 3, 6]} position={[0.35, 1.4, -2]} size={2} speed={0.3} color="#ffd65c" opacity={0.6} />
      <ambientLight intensity={0.15} />
      <directionalLight position={[4, 7, 6]} intensity={1.6} />
      <directionalLight position={[-5, 3, -3]} intensity={0.7} color="#7aa2ff" />
      {/* studio environment: overhead softbox, long side strips (car-photography highlights), warm and cool kickers, dark floor */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#0a0d14"]} />
        <Lightformer form="rect" intensity={2.6} position={[0, 7, 0]} rotation-x={Math.PI / 2} scale={[10, 5, 1]} />
        <Lightformer form="rect" intensity={3.2} position={[-6, 3.2, 0]} rotation-y={Math.PI / 2} scale={[18, 0.6, 1]} />
        <Lightformer form="rect" intensity={3.2} position={[6, 3.2, 0]} rotation-y={-Math.PI / 2} scale={[18, 0.6, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 1.4, 0]} rotation-y={Math.PI / 2} scale={[18, 0.3, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[6, 1.4, 0]} rotation-y={-Math.PI / 2} scale={[18, 0.3, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[0, 2.5, 8]} scale={[10, 2.5, 1]} />
        <Lightformer form="rect" intensity={2} color={SUN} position={[5, 1.5, -5]} rotation-y={-Math.PI / 4} scale={[3, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#6f93ff" position={[-5, 1.5, -5]} rotation-y={Math.PI / 4} scale={[3, 3, 1]} />
        <Lightformer form="rect" intensity={0.4} color="#2a2118" position={[0, -2, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} />
      </Environment>
    </>
  );
}

export default function VehicleTrio({ reduce = false, active = null, onPick, onHover }: {
  reduce?: boolean; active?: VehicleKey | null; onPick: (k: VehicleKey) => void; onHover?: (k: VehicleKey | null) => void;
}) {
  const [hover, setHover] = useState<VehicleKey | null>(null);
  const h = (k: VehicleKey | null) => { setHover(k); onHover?.(k); };
  const live = useOnScreen<HTMLDivElement>();
  return (
    <div ref={live.ref} className="size-full">
    <Canvas frameloop={live.on ? "always" : "never"} camera={{ position: [0, 2.4, 10.4], fov: 32 }} onCreated={({ gl }) => { gl.toneMappingExposure = 1.05; }}
      dpr={[1, 1.5]} gl={{ alpha: true, antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }} aria-hidden>
      <Scene reduce={reduce} active={active ?? hover} onPick={onPick} onHover={h} />
    </Canvas>
    </div>
  );
}
