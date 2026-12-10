"use client";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, PresentationControls, Sparkles } from "@react-three/drei";
import BatteryModel, { type Kind } from "./BatteryModel";

/** Home hero: one battery floating over the video, drag to turn it. */
export default function HeroScene({ kind }: { kind: Kind }) {
  return (
    <Canvas camera={{ position: [0, 0.6, 6.2], fov: 35 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }} shadows>
      <ambientLight intensity={0.35} />
      <spotLight position={[5, 8, 6]} angle={0.35} penumbra={0.8} intensity={120} castShadow color="#ffffff" />
      <pointLight position={[-4, 1, 3]} intensity={18} color="#f7b500" />
      <pointLight position={[4, -1, -3]} intensity={20} color="#3f78d6" />

      <PresentationControls global={false} snap rotation={[0.12, -0.55, 0]} polar={[-0.3, 0.3]} azimuth={[-1.2, 1.2]} speed={1.4}>
        <Float speed={1.6} rotationIntensity={0.35} floatIntensity={0.7}>
          <BatteryModel key={kind} kind={kind} />
        </Float>
      </PresentationControls>

      <Sparkles count={60} scale={[7, 4, 3]} size={2.6} speed={0.35} color="#f7b500" opacity={0.8} />
      <ContactShadows position={[0, -1.75, 0]} opacity={0.55} scale={9} blur={2.6} far={3} color="#000814" />

      {/* studio reflections built from light panels: no HDRI download needed */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#f7b500" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#3f78d6" position={[5, 0, 1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
        <Lightformer form="ring" intensity={2} color="#ffffff" position={[0, 0, -6]} scale={3} />
      </Environment>
    </Canvas>
  );
}
