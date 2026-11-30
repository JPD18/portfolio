import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Planet } from '../data/projects'
import { createPlanetMaterial, createRingMaterial } from './engraving'

/** A single engraved world, for project page headers. */
function World({ planet, still }: { planet: Planet; still: boolean }) {
  const spin = useRef<THREE.Group>(null)
  const material = useMemo(() => createPlanetMaterial(planet), [planet])
  const ring = useMemo(
    () => (planet.rings ? createRingMaterial({ accent: planet.accent, inner: 1.35, outer: 2.25, seed: planet.seed }) : null),
    [planet],
  )
  useEffect(() => () => { material.dispose(); ring?.dispose() }, [material, ring])
  useEffect(() => {
    material.uniforms.uEmphasis.value = 0.6
    if (ring) ring.uniforms.uEmphasis.value = 0.6
  }, [material, ring])
  useFrame((_, dt) => {
    if (spin.current && !still) spin.current.rotation.y += dt * 0.05
  })
  return (
    <group rotation={[0, 0, planet.tilt]}>
      <group ref={spin} rotation={[0, planet.seed, 0]}>
        <mesh material={material}>
          <sphereGeometry args={[1, 128, 96]} />
        </mesh>
      </group>
      {ring && (
        <mesh material={ring} rotation={[Math.PI / 2 - 0.28, 0, 0]}>
          <ringGeometry args={[1.35, 2.25, 200, 1]} />
        </mesh>
      )}
    </group>
  )
}

export default function PlanetView({ planet, still }: { planet: Planet; still: boolean }) {
  const extent = planet.rings ? 2.4 : 1.08
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 30, position: [0, 0, extent / Math.tan(THREE.MathUtils.degToRad(15))] }}
      aria-hidden
    >
      <World planet={planet} still={still} />
    </Canvas>
  )
}
