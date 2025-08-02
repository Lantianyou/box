"use client"

import * as React from "react"
import { useState } from "react"
import { AlertTriangle, CheckCircle2, Waypoints } from "lucide-react"

import { data, type Item } from "./data"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const STATUS_COLOR_MAP: Record<Item["status"], string> = {
  畅通: "stroke-green-500",
  缓行: "stroke-yellow-500",
  拥堵: "stroke-red-500",
}

const INTERSECTION_STATUS_MAP = {
  正常: {
    Icon: CheckCircle2,
    className: "text-green-600",
  },
  告警: {
    Icon: AlertTriangle,
    className: "text-red-600",
  },
}

const TrafficSituationMap = () => {
  const [selectedIntersectionId, setSelectedIntersectionId] = useState<
    string | null
  >(null)
  const [hoveredSegmentId, setHoveredSegmentId] = useState<string | null>(null)

  const allPoints = data.flatMap((item) => item.path)
  if (allPoints.length === 0) {
    return (
      <Card className="flex h-[600px] w-full items-center justify-center">
        <p className="text-muted-foreground">暂无地图数据</p>
      </Card>
    )
  }

  const minX = Math.min(...allPoints.map((p) => p[0]))
  const maxX = Math.max(...allPoints.map((p) => p[0]))
  const minY = Math.min(...allPoints.map((p) => p[1]))
  const maxY = Math.max(...allPoints.map((p) => p[1]))

  const scaleX = (x: number) => ((x - minX) / (maxX - minX)) * 1000
  const scaleY = (y: number) => ((y - minY) / (maxY - minY)) * 600

  const handleIntersectionClick = (intersectionId: string) => {
    setSelectedIntersectionId((prevId) =>
      prevId === intersectionId ? null : intersectionId,
    )
  }

  return (
    <Card className="h-full w-full">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Waypoints className="mr-2 size-5" />
          实时交通态势图
        </CardTitle>
      </CardHeader>
      <CardContent className="relative h-[600px] w-full overflow-hidden rounded-lg border bg-gray-100 dark:bg-gray-800">
        <TooltipProvider delayDuration={100}>
          <svg
            viewBox="0 0 1000 600"
            preserveAspectRatio="xMidYMid meet"
            className="h-full w-full"
          >
            {data.map((item) => (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <g
                    onMouseEnter={() => setHoveredSegmentId(item.id)}
                    onMouseLeave={() => setHoveredSegmentId(null)}
                    onClick={() =>
                      item.intersection &&
                      handleIntersectionClick(item.intersection.id)
                    }
                    className="cursor-pointer"
                  >
                    <polyline
                      points={item.path
                        .map((p) => `${scaleX(p[0])},${scaleY(p[1])}`)
                        .join(" ")}
                      className={cn(
                        "fill-none transition-all",
                        STATUS_COLOR_MAP[item.status],
                      )}
                      strokeWidth={
                        hoveredSegmentId === item.id ||
                        (item.intersection &&
                          selectedIntersectionId === item.intersection.id)
                          ? 8
                          : 4
                      }
                    />
                  </g>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-bold">{item.name}</p>
                  <p>实时速度: {item.averageSpeed} km/h</p>
                </TooltipContent>
              </Tooltip>
            ))}

            {data.map(({ intersection, path }) => {
              if (!intersection) return null

              const lastPoint = path[path.length - 1]
              const x = scaleX(lastPoint[0])
              const y = scaleY(lastPoint[1])
              const isSelected = selectedIntersectionId === intersection.id
              const { Icon, className } =
                INTERSECTION_STATUS_MAP[intersection.status]

              return (
                <g
                  key={intersection.id}
                  transform={`translate(${x}, ${y})`}
                  className="cursor-pointer"
                  onClick={() => handleIntersectionClick(intersection.id)}
                >
                  {isSelected && (
                    <circle
                      cx="0"
                      cy="0"
                      r="16"
                      fill="rgba(59, 130, 246, 0.4)"
                      className="animate-pulse"
                    />
                  )}
                  <circle cx="0" cy="0" r="12" fill="white" />
                  <foreignObject x="-10" y="-10" width="20" height="20">
                    <Icon className={cn("size-5", className)} />
                  </foreignObject>
                </g>
              )
            })}
          </svg>
        </TooltipProvider>
      </CardContent>
    </Card>
  )
}

export default TrafficSituationMap
