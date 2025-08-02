"use client"

import { useState, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { RigidBody, CylinderCollider, Physics } from "@react-three/rapier"
import {
  Sky,
  OrbitControls,
  Float,
  Text3D,
  Box,
  Sphere,
  Cone,
  Torus,
  Dodecahedron,
  TorusKnot,
} from "@react-three/drei"
import { Geometry, Base, Subtraction } from "@react-three/csg"
import { EffectComposer, Bloom } from "@react-three/postprocessing"
import { faker } from "@faker-js/faker"

const generatePegs = () => {
  const pins: { key: string; position: [number, number, number] }[] = []
  const rows = 10
  const cols = 10
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const x = j + (i % 2) * 0.5 - cols / 2
      const y = i - rows / 2
      pins.push({
        key: `peg_${i}_${j}`,
        position: [x * 1.5, y * 1.5, 0],
      })
    }
  }
  return pins
}

const PEGS = generatePegs()

const PlinkoBoard = () => {
  return (
    <>
      <RigidBody type="fixed" colliders="cuboid">
        <Box position={[0, -10, 0]} args={[30, 1, 30]}>
          <meshStandardMaterial color="lightblue" />
        </Box>
      </RigidBody>
      {PEGS.map((peg) => (
        <RigidBody key={peg.key} type="fixed" position={peg.position}>
          <CylinderCollider args={[1, 0.15]} />
        </RigidBody>
      ))}
    </>
  )
}

const geometryTypes = [
  "Box",
  "Sphere",
  "Cone",
  "Torus",
  "Dodecahedron",
  "TorusKnot",
] as const
type GeometryType = (typeof geometryTypes)[number]
let objectId = 0

const randomColor = faker.color.rgb({ prefix: "#" })

const FallingObject = ({
  type,
  position,
}: {
  type: GeometryType
  position: readonly [number, number, number]
}) => {
  const renderGeometry = () => {
    switch (type) {
      case "Box":
        return (
          <Box args={[0.5, 0.5, 0.5]}>
            <meshStandardMaterial color={randomColor} />
          </Box>
        )
      case "Sphere":
        return (
          <Sphere args={[0.3]}>
            <meshStandardMaterial color={randomColor} />
          </Sphere>
        )
      case "Cone":
        return (
          <Cone args={[0.3, 0.7, 16]}>
            <meshStandardMaterial color={randomColor} />
          </Cone>
        )
      case "Torus":
        return (
          <Torus args={[0.3, 0.1, 16, 32]}>
            <meshStandardMaterial color={randomColor} />
          </Torus>
        )
      case "Dodecahedron":
        return (
          <Dodecahedron args={[0.4]}>
            <meshStandardMaterial color={randomColor} />
          </Dodecahedron>
        )
      case "TorusKnot":
        return (
          <TorusKnot args={[0.3, 0.08, 100, 16]}>
            <meshStandardMaterial color={randomColor} />
          </TorusKnot>
        )
      default:
        return null
    }
  }

  return (
    <RigidBody position={position} colliders="hull" restitution={0.7}>
      {renderGeometry()}
    </RigidBody>
  )
}

export const ObjectSpawner = () => {
  const [objects, setObjects] = useState<
    {
      id: number
      position: readonly [number, number, number]
      type: GeometryType
    }[]
  >([])
  const timer = useRef(Date.now())

  useFrame(() => {
    if (Date.now() - timer.current > 500) {
      timer.current = Date.now()
      const type =
        geometryTypes[Math.floor(Math.random() * geometryTypes.length)]
      const newObject = {
        id: objectId++,
        position: [
          (Math.random() - 0.5) * 5,
          10,
          (Math.random() - 0.5) * 5,
        ] as const,
        type: type,
      }
      setObjects((prev) => [...prev, newObject].slice(-50))
    }
  })

  return (
    <>
      {objects.map((obj) => (
        <FallingObject key={obj.id} type={obj.type} position={obj.position} />
      ))}
    </>
  )
}

const CSGShowcase = () => {
  return (
    <RigidBody position={[5, 5, 0]} colliders="hull" type="dynamic">
      <mesh castShadow receiveShadow>
        <Geometry>
          <Base>
            <torusGeometry args={[1, 0.25, 16, 100]} />
          </Base>
          <Subtraction position={[0.7, 0.7, 0]}>
            <boxGeometry args={[1.5, 1.5, 1.5]} />
          </Subtraction>
        </Geometry>
        <meshStandardMaterial color="orange" />
      </mesh>
    </RigidBody>
  )
}

const Experience = () => {
  return (
    <>
      <Sky sunPosition={[100, 20, 100]} />
      <OrbitControls makeDefault />
      <ambientLight intensity={0.3} />
      <directionalLight
        castShadow
        position={[5, 10, 7.5]}
        intensity={1.5}
        shadow-mapSize={2048}
      />
      <Float speed={1.5} rotationIntensity={1.5} floatIntensity={2}>
        <Text3D
          font="/helvetiker_regular.typeface.json"
          size={1.5}
          height={0.2}
          curveSegments={12}
          position={[-4.5, 6, 0]}
        >
          R3F Showcase
          <meshStandardMaterial
            color="white"
            emissive="white"
            emissiveIntensity={2}
          />
        </Text3D>
      </Float>
      <Physics gravity={[0, -9.81, 0]}>
        <PlinkoBoard />
        <ObjectSpawner />
        <CSGShowcase />
      </Physics>
      <EffectComposer>
        <Bloom luminanceThreshold={1} intensity={1.5} mipmapBlur />
      </EffectComposer>
    </>
  )
}

export default function R3fCanvas() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
      }}
    >
      <Canvas
        shadows
        style={{ width: "100vw", height: "100vh", background: "#101015" }}
        camera={{ position: [0, 0, 18], fov: 50 }}
      >
        <Experience />
      </Canvas>
    </div>
  )
}
