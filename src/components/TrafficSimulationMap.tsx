"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Play, Pause, RefreshCw } from "lucide-react"

const TOTAL_DURATION = 120 // Total simulation cycle in seconds

// Represents a single vehicle in the simulation
const Vehicle = ({
  x,
  y,
  rotation,
}: {
  x: number
  y: number
  rotation: number
}) => (
  <rect
    x={x - 5}
    y={y - 10}
    width="10"
    height="20"
    fill="#3B82F6"
    stroke="black"
    strokeWidth="1"
    rx="2"
    transform={`rotate(${rotation}, ${x}, ${y})`}
  />
)

// Represents a single traffic light
const TrafficLight = ({
  x,
  y,
  color,
  rotation,
}: {
  x: number
  y: number
  color: string
  rotation: number
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation})`}>
    <rect x="-10" y="-20" width="20" height="40" fill="black" rx="5" />
    <circle
      cx="0"
      cy="-10"
      r="6"
      fill={color === "red" ? "#EF4444" : "#4B5563"}
    />
    <circle
      cx="0"
      cy="0"
      r="6"
      fill={color === "yellow" ? "#FBBF24" : "#4B5563"}
    />
    <circle
      cx="0"
      cy="10"
      r="6"
      fill={color === "green" ? "#22C55E" : "#4B5563"}
    />
  </g>
)

// The main view containing the SVG-based intersection map and simulation elements
const IntersectionView = ({ simulationTime }: { simulationTime: number }) => {
  const [vehicles] = useState(() =>
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      startTime: (i * 6) % TOTAL_DURATION,
      direction: i % 4, // 0: N->S, 1: S->N, 2: E->W, 3: W->E
      baseSpeed: 30 + Math.random() * 15, // pixels per second
    })),
  )

  const getLightState = (direction: "NS" | "EW") => {
    if (direction === "NS") {
      if (simulationTime >= 0 && simulationTime < 55) return "green"
      if (simulationTime >= 55 && simulationTime < 60) return "yellow"
      return "red"
    } else {
      if (simulationTime >= 60 && simulationTime < 115) return "green"
      if (simulationTime >= 115 && simulationTime < 120) return "yellow"
      return "red"
    }
  }

  const nsLight = getLightState("NS")
  const ewLight = getLightState("EW")

  const calculateVehiclePosition = (vehicle: (typeof vehicles)[0]) => {
    const elapsedTime =
      (simulationTime - vehicle.startTime + TOTAL_DURATION) % TOTAL_DURATION
    let x = 0,
      y = 0,
      rotation = 0
    const stopLineN = 240,
      stopLineS = 360,
      stopLineW = 240,
      stopLineE = 360

    switch (vehicle.direction) {
      case 0: // N -> S
        rotation = 180
        x = 325
        y = elapsedTime * vehicle.baseSpeed
        if (nsLight !== "green" && y > stopLineN - 20 && y < stopLineN + 100)
          y = stopLineN - 20
        break
      case 1: // S -> N
        rotation = 0
        x = 275
        y = 600 - elapsedTime * vehicle.baseSpeed
        if (nsLight !== "green" && y < stopLineS + 20 && y > stopLineS - 100)
          y = stopLineS + 20
        break
      case 2: // E -> W
        rotation = -90
        y = 325
        x = 600 - elapsedTime * vehicle.baseSpeed
        if (ewLight !== "green" && x < stopLineE + 20 && x > stopLineE - 100)
          x = stopLineE + 20
        break
      case 3: // W -> E
        rotation = 90
        y = 275
        x = elapsedTime * vehicle.baseSpeed
        if (ewLight !== "green" && x > stopLineW - 20 && x < stopLineW + 100)
          x = stopLineW - 20
        break
    }
    return { ...vehicle, x, y, rotation }
  }

  const vehiclePositions = vehicles
    .map(calculateVehiclePosition)
    .filter((v) => v.x >= -20 && v.x <= 620 && v.y >= -20 && v.y <= 620)

  return (
    <div className="h-full w-full rounded-md bg-gray-100 p-4 dark:bg-gray-800">
      <svg viewBox="0 0 600 600" className="h-full w-full">
        <rect x="250" y="0" width="100" height="600" fill="#6B7280" />
        <rect x="0" y="250" width="600" height="100" fill="#6B7280" />
        <line
          x1="300"
          y1="0"
          x2="300"
          y2="250"
          stroke="white"
          strokeDasharray="15 15"
          strokeWidth="2"
        />
        <line
          x1="300"
          y1="350"
          x2="300"
          y2="600"
          stroke="white"
          strokeDasharray="15 15"
          strokeWidth="2"
        />
        <line
          x1="0"
          y1="300"
          x2="250"
          y2="300"
          stroke="white"
          strokeDasharray="15 15"
          strokeWidth="2"
        />
        <line
          x1="350"
          y1="300"
          x2="600"
          y2="300"
          stroke="white"
          strokeDasharray="15 15"
          strokeWidth="2"
        />
        <line
          x1="250"
          y1="250"
          x2="350"
          y2="250"
          stroke="white"
          strokeWidth="5"
        />
        <line
          x1="250"
          y1="350"
          x2="350"
          y2="350"
          stroke="white"
          strokeWidth="5"
        />
        <line
          x1="250"
          y1="250"
          x2="250"
          y2="350"
          stroke="white"
          strokeWidth="5"
        />
        <line
          x1="350"
          y1="250"
          x2="350"
          y2="350"
          stroke="white"
          strokeWidth="5"
        />
        <TrafficLight x={360} y={240} color={nsLight} rotation={0} />
        <TrafficLight x={240} y={360} color={nsLight} rotation={180} />
        <TrafficLight x={360} y={360} color={ewLight} rotation={90} />
        <TrafficLight x={240} y={240} color={ewLight} rotation={-90} />
        {vehiclePositions.map((v) => (
          <Vehicle key={v.id} x={v.x} y={v.y} rotation={v.rotation} />
        ))}
      </svg>
    </div>
  )
}

// Main component that orchestrates the simulation controls and the view
const TrafficSimulationMap = () => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [simulationTime, setSimulationTime] = useState(0)
  const [playbackSpeed, setPlaybackSpeed] = useState(1)
  const requestRef = useRef<number>()
  const previousTimeRef = useRef<number>()

  useEffect(() => {
    const animate = (time: number) => {
      if (previousTimeRef.current !== undefined) {
        const deltaTime = (time - previousTimeRef.current) / 1000
        setSimulationTime(
          (prevTime) => (prevTime + deltaTime * playbackSpeed) % TOTAL_DURATION,
        )
      }
      previousTimeRef.current = time
      requestRef.current = requestAnimationFrame(animate)
    }

    if (isPlaying) {
      requestRef.current = requestAnimationFrame(animate)
    } else {
      cancelAnimationFrame(requestRef.current!)
      previousTimeRef.current = undefined
    }

    return () => cancelAnimationFrame(requestRef.current!)
  }, [isPlaying, playbackSpeed])

  const handlePlayPause = () => setIsPlaying(!isPlaying)
  const handleReset = () => {
    setIsPlaying(false)
    setSimulationTime(0)
  }
  const handleSpeedChange = (speed: string) => setPlaybackSpeed(Number(speed))
  const handleTimeChange = (value: number[]) => setSimulationTime(value[0])
  const formatTime = (time: number) =>
    `${Math.floor(time / 60)
      .toString()
      .padStart(2, "0")}:${Math.floor(time % 60)
      .toString()
      .padStart(2, "0")}`

  return (
    <Card className="flex h-full w-full flex-col shadow-lg">
      <CardHeader className="border-b">
        <CardTitle>交叉口实时仿真</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow p-2">
        <IntersectionView simulationTime={simulationTime} />
      </CardContent>
      <div className="flex flex-col gap-3 border-t p-4">
        <div className="flex items-center gap-4">
          <Button
            onClick={handlePlayPause}
            size="icon"
            aria-label={isPlaying ? "暂停" : "播放"}
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </Button>
          <Button
            onClick={handleReset}
            size="icon"
            variant="outline"
            aria-label="重置"
          >
            <RefreshCw className="h-5 w-5" />
          </Button>
          <span className="w-20 text-center font-mono text-sm">
            {formatTime(simulationTime)}
          </span>
          <Slider
            value={[simulationTime]}
            max={TOTAL_DURATION}
            step={1}
            onValueChange={handleTimeChange}
          />
          <span className="w-20 text-center font-mono text-sm">
            {formatTime(TOTAL_DURATION)}
          </span>
          <Select onValueChange={handleSpeedChange} defaultValue="1">
            <SelectTrigger className="w-[90px]">
              <SelectValue placeholder="速度" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0.5">0.5x</SelectItem>
              <SelectItem value="1">1x</SelectItem>
              <SelectItem value="2">2x</SelectItem>
              <SelectItem value="4">4x</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </Card>
  )
}

export default TrafficSimulationMap
