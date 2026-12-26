import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const small = matchMedia('(max-width: 800px)').matches;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const rt = pm.fromScene(room, 0.04);
    scene.environment = rt.texture;
    return () => { scene.environment = null; rt.dispose(); pm.dispose(); room.dispose(); };
  }, [gl, scene]);
  return null;
}

const rings = [
  { r: 2.05, t: 0.035, rot: [1.25, 0.2, 0], color: '#c9ced6', speed: 0.12 },
  { r: 1.75, t: 0.06, rot: [0.3, 1.0, 0.4], color: '#3a3f47', speed: -0.09 },
  { r: 2.35, t: 0.01, rot: [1.9, -0.6, 0], color: '#2f5bff', speed: 0.06 },
];

function Network() {
  const count = small ? 18 : 32;
  const [hot, setHot] = useState(null);
  const { points, edges, lines } = useMemo(() => {
    const points = Array.from({ length: count }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / count, a = i * 2.39996, s = Math.sqrt(1 - y * y);
      return new THREE.Vector3(Math.cos(a) * s, y, Math.sin(a) * s).multiplyScalar(1.55 + (i % 3) * 0.22);
    });
    const edges = [];
    points.forEach((p, i) => points.forEach((q, j) => { if (j > i && p.distanceTo(q) < (small ? 1.6 : 1.25)) edges.push([i, j]); }));
    return { points, edges, lines: new Float32Array(edges.flatMap(([i, j]) => [...points[i].toArray(), ...points[j].toArray()])) };
  }, [count]);
  const lit = hot === null ? [] : edges.filter((e) => e.includes(hot)).flatMap(([i, j]) => [...points[i].toArray(), ...points[j].toArray()]);
  return (
    <group>
      <lineSegments>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[lines, 3]} /></bufferGeometry>
        <lineBasicMaterial color="#7b828d" transparent opacity={0.35} />
      </lineSegments>
      {lit.length > 0 && (
        <lineSegments key={hot}>
          <bufferGeometry><bufferAttribute attach="attributes-position" args={[new Float32Array(lit), 3]} /></bufferGeometry>
          <lineBasicMaterial color="#2f5bff" />
        </lineSegments>
      )}
      {points.map((p, i) => (
        <mesh key={i} position={p} scale={hot === i ? 1.8 : 1}
          onPointerOver={(e) => { e.stopPropagation(); setHot(i); }} onPointerOut={() => setHot(null)}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color={hot === i ? '#2f5bff' : '#aab1bc'} metalness={1} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function Rig() {
  const root = useRef(), core = useRef(), ringRefs = useRef([]), mouse = useRef({ x: 0, y: 0 });
  const dust = useMemo(() => new Float32Array(Array.from({ length: (small ? 60 : 180) * 3 }, () => (Math.random() - 0.5) * 7)), []);
  const width = useThree((s) => s.viewport.width);
  useEffect(() => {
    const move = (e) => { mouse.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 }; };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);
  useFrame(({ clock }, dt) => {
    if (still) return;
    const g = root.current, k = 1 - Math.exp(-3 * dt), t = clock.elapsedTime;
    g.rotation.y += (mouse.current.x * 0.91 + Math.min(scrollY / innerHeight, 1) * 0.9 - g.rotation.y) * k;
    g.rotation.x += (mouse.current.y * 0.52 - g.rotation.x) * k;
    g.position.x += (mouse.current.x * 0.195 - g.position.x) * k;
    core.current.rotation.set(t * 0.08, t * 0.12, 0);
    ringRefs.current.forEach((m, i) => { m.rotation.z += rings[i].speed * dt; });
  });
  return (
    <group scale={Math.min(1, width / 5.2)}>
      <group ref={root}>
        <group ref={core}>
          <mesh>
            <icosahedronGeometry args={[0.72, 0]} />
            <meshStandardMaterial color="#8c929c" metalness={1} roughness={0.32} flatShading />
          </mesh>
          <mesh>
            <icosahedronGeometry args={[1.08, 1]} />
            <meshPhysicalMaterial color="#dfe8ff" transparent opacity={0.16} roughness={0.05} clearcoat={1} depthWrite={false} />
          </mesh>
        </group>
        {rings.map((r, i) => (
          <group key={r.r} rotation={r.rot}>
            <mesh ref={(m) => { ringRefs.current[i] = m; }}>
              <torusGeometry args={[r.r, r.t, 12, small ? 72 : 128]} />
              <meshStandardMaterial color={r.color} metalness={1} roughness={0.3} />
            </mesh>
          </group>
        ))}
        <Network />
      </group>
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[dust, 3]} /></bufferGeometry>
        <pointsMaterial size={0.018} color="#8a909a" />
      </points>
    </group>
  );
}

export default function Sculpture() {
  const box = useRef();
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className="canvas">
      <Canvas dpr={[1, small ? 1.5 : 1.8]} camera={{ position: [0, 0, 6.6], fov: 45 }}
        frameloop={!seen ? 'never' : still ? 'demand' : 'always'} style={{ touchAction: 'pan-y' }}>
        <Studio /><directionalLight position={[3, 4, 5]} intensity={1.4} /><Rig />
      </Canvas>
    </div>
  );
}
