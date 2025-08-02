"use client"

import {
  Car,
  PersonStanding,
  ArrowBigUp,
  ArrowBigLeft,
  ArrowBigDown,
  ArrowBigRight,
} from "lucide-react"
import { data, type Item } from "./data"
import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const SignalLight = ({ state }: { state: "red" | "yellow" | "green" }) => (
  <div
    className={cn("size-4 rounded-full border-2 border-white/50 shadow-lg", {
      "bg-green-500 shadow-green-400/80": state === "green",
      "bg-yellow-400 shadow-yellow-400/80": state === "yellow",
      "bg-red-500 shadow-red-400/80": state === "red",
    })}
  />
)

const PedestrianLight = ({ state }: { state: "red" | "green" }) => (
  <div className="flex items-center gap-1 rounded bg-gray-900/80 p-1">
    <PersonStanding
      className={cn("size-4", {
        "text-green-500": state === "green",
        "text-red-500": state === "red",
      })}
    />
  </div>
)

const getSignalByName = (
  signals: Item["vehicleSignals"] | Item["pedestrianSignals"],
  direction: string,
) => {
  return signals.find((s) => s.direction === direction)
}

const IntersectionLayout = ({ intersection }: { intersection: Item }) => {
  const { vehicleSignals, pedestrianSignals } = intersection

  const SignalGroup = ({
    direction,
    position,
    arrow,
  }: {
    direction: string
    position: string
    arrow: React.ReactNode
  }) => {
    const straight = getSignalByName(vehicleSignals, `${direction}向直行`)
    const left = getSignalByName(vehicleSignals, `${direction}向左转`)
    return (
      <div className={cn("absolute z-20 flex items-center gap-2", position)}>
        {arrow}
        <div className="flex flex-col gap-1 rounded bg-gray-900/80 p-1.5">
          {straight && <SignalLight state={straight.state} />}
          {left && <SignalLight state={left.state} />}
        </div>
      </div>
    )
  }

  return (
    <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-lg bg-gray-400">
      {/* Roads */}
      <div className="absolute top-1/3 left-0 h-1/3 w-full bg-gray-700" />
      <div className="absolute top-0 left-1/3 h-full w-1/3 bg-gray-700" />

      {/* Lane Markings */}
      <div className="absolute top-0 left-1/2 h-1/3 w-1 -translate-x-1/2 border-x border-dashed border-yellow-400" />
      <div className="absolute bottom-0 left-1/2 h-1/3 w-1 -translate-x-1/2 border-x border-dashed border-yellow-400" />
      <div className="absolute top-1/2 left-0 h-1 w-1/3 -translate-y-1/2 border-y border-dashed border-yellow-400" />
      <div className="absolute top-1/2 right-0 h-1 w-1/3 -translate-y-1/2 border-y border-dashed border-yellow-400" />

      {/* Vehicle Signals */}
      <SignalGroup
        direction="北"
        position="top-[28%] left-1/2 -translate-x-[140%]"
        arrow={<ArrowBigDown className="size-8 text-white/80" />}
      />
      <SignalGroup
        direction="南"
        position="bottom-[28%] left-1/2 translate-x-[40%]"
        arrow={<ArrowBigUp className="size-8 text-white/80" />}
      />
      <SignalGroup
        direction="西"
        position="left-[28%] top-1/2 -translate-y-[140%]"
        arrow={<ArrowBigRight className="size-8 text-white/80" />}
      />
      <SignalGroup
        direction="东"
        position="right-[28%] top-1/2 translate-y-[40%]"
        arrow={<ArrowBigLeft className="size-8 text-white/80" />}
      />

      {/* Pedestrian Signals */}
      <div className="absolute top-[30%] left-[30%] -translate-x-full -translate-y-full">
        <PedestrianLight
          state={
            getSignalByName(pedestrianSignals, "东西向人行")?.state ?? "red"
          }
        />
      </div>
      <div className="absolute top-[70%] left-[30%] -translate-x-full translate-y-0">
        <PedestrianLight
          state={
            getSignalByName(pedestrianSignals, "南北向人行")?.state ?? "red"
          }
        />
      </div>
    </div>
  )
}

export default function IntersectionStatusView() {
  const intersection = data[0]

  if (!intersection) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>路口状态</CardTitle>
        </CardHeader>
        <CardContent>
          <p>暂无路口数据。</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{intersection.name}</span>
          <Badge variant="secondary" className="text-sm font-medium">
            当前模式: {intersection.controlMode}
          </Badge>
        </CardTitle>
        <CardDescription>实时交通信号灯与车流方向模拟视图</CardDescription>
      </CardHeader>
      <CardContent>
        <IntersectionLayout intersection={intersection} />
      </CardContent>
    </Card>
  )
}
