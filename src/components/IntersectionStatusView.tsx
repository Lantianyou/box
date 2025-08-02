"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PersonStanding } from "lucide-react"
import { useEffect, useState } from "react"

type LightColor = "red" | "green" | "yellow"
type TrafficDirection = "north" | "south" | "east" | "west"
type LightStates = Record<TrafficDirection, LightColor>

// 交通信号灯组件
const TrafficLight = ({ color }: { color: LightColor }) => (
  <div className="flex flex-col gap-1 rounded-md bg-zinc-900 p-1.5 shadow-lg">
    <div
      className={`h-4 w-4 rounded-full transition-all ${
        color === "red"
          ? "bg-red-500 shadow-[0_0_10px_2px_rgba(239,68,68,0.8)]"
          : "bg-red-900/50"
      }`}
    />
    <div
      className={`h-4 w-4 rounded-full transition-all ${
        color === "yellow"
          ? "bg-yellow-400 shadow-[0_0_10px_2px_rgba(250,204,21,0.8)]"
          : "bg-yellow-900/50"
      }`}
    />
    <div
      className={`h-4 w-4 rounded-full transition-all ${
        color === "green"
          ? "bg-green-500 shadow-[0_0_10px_2px_rgba(34,197,94,0.8)]"
          : "bg-green-900/50"
      }`}
    />
  </div>
)

// 人行横道灯组件
const PedestrianLight = ({ color }: { color: "red" | "green" }) => (
  <div className="flex flex-col gap-1 rounded-md bg-zinc-900 p-1.5 shadow-lg">
    <PersonStanding
      className={`h-5 w-5 transition-colors ${
        color === "red" ? "text-red-500" : "text-gray-600"
      }`}
    />
    <PersonStanding
      className={`h-5 w-5 transition-colors ${
        color === "green" ? "text-green-500" : "text-gray-600"
      }`}
    />
  </div>
)

// 斑马线组件
const ZebraCrossing = ({ className }: { className?: string }) => (
  <div className={`absolute flex gap-2 ${className}`}>
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} className="h-2 w-6 bg-white/70" />
    ))}
  </div>
)

const IntersectionStatusView = () => {
  const [controlMode] = useState("自动信号优化")
  const [lightStates, setLightStates] = useState<LightStates>({
    north: "green",
    south: "green",
    east: "red",
    west: "red",
  })

  useEffect(() => {
    const sequence = [
      { ns: "green", ew: "red", duration: 8000 },
      { ns: "yellow", ew: "red", duration: 2000 },
      { ns: "red", ew: "red", duration: 1000 },
      { ns: "red", ew: "green", duration: 8000 },
      { ns: "red", ew: "yellow", duration: 2000 },
      { ns: "red", ew: "red", duration: 1000 },
    ]
    let currentIndex = 0
    let timer: NodeJS.Timeout

    const cycleLights = () => {
      const current = sequence[currentIndex]
      setLightStates({
        north: current.ns,
        south: current.ns,
        east: current.ew,
        west: current.ew,
      })
      timer = setTimeout(() => {
        currentIndex = (currentIndex + 1) % sequence.length
        cycleLights()
      }, current.duration)
    }

    cycleLights()
    return () => clearTimeout(timer)
  }, [])

  const nsPedestrianColor =
    lightStates.east === "green" || lightStates.east === "yellow"
      ? "red"
      : "green"
  const ewPedestrianColor =
    lightStates.north === "green" || lightStates.north === "yellow"
      ? "red"
      : "green"

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>路口实时状态</CardTitle>
        <Badge variant="secondary">当前模式：{controlMode}</Badge>
      </CardHeader>
      <CardContent className="flex items-center justify-center p-0">
        <div className="relative h-[400px] w-full overflow-hidden bg-gray-400">
          {/* Roads */}
          <div className="absolute top-0 left-1/2 h-full w-40 -translate-x-1/2 bg-gray-600" />
          <div className="absolute top-1/2 left-0 h-40 w-full -translate-y-1/2 bg-gray-600" />
          {/* Lane Lines */}
          <div className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 border-l-2 border-dashed border-white/40" />
          <div className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 border-t-2 border-dashed border-white/40" />

          {/* Crosswalks */}
          <ZebraCrossing className="top-[calc(50%-96px)] left-1/2 -translate-x-1/2" />
          <ZebraCrossing className="bottom-[calc(50%-96px)] left-1/2 -translate-x-1/2" />
          <ZebraCrossing className="top-1/2 left-[calc(50%-96px)] -translate-y-1/2 rotate-90" />
          <ZebraCrossing className="top-1/2 right-[calc(50%-96px)] -translate-y-1/2 rotate-90" />

          {/* Traffic & Pedestrian Lights */}
          <div className="absolute top-[calc(50%-100px)] left-[calc(50%+88px)]">
            <TrafficLight color={lightStates.north} />
          </div>
          <div className="absolute bottom-[calc(50%-100px)] left-[calc(50%-112px)] rotate-180">
            <TrafficLight color={lightStates.south} />
          </div>
          <div className="absolute top-[calc(50%+88px)] left-[calc(50%-100px)] rotate-90">
            <TrafficLight color={lightStates.west} />
          </div>
          <div className="absolute top-[calc(50%-112px)] right-[calc(50%-100px)] -rotate-90">
            <TrafficLight color={lightStates.east} />
          </div>
          <div className="absolute top-[calc(50%-88px)] left-[calc(50%-88px)]">
            <PedestrianLight color={nsPedestrianColor} />
          </div>
          <div className="absolute right-[calc(50%-88px)] bottom-[calc(50%-88px)]">
            <PedestrianLight color={nsPedestrianColor} />
          </div>
          <div className="absolute top-[calc(50%+60px)] right-[calc(50%-88px)]">
            <PedestrianLight color={ewPedestrianColor} />
          </div>
          <div className="absolute bottom-[calc(50%+60px)] left-[calc(50%-88px)]">
            <PedestrianLight color={ewPedestrianColor} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default IntersectionStatusView
