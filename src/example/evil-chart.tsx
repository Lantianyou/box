"use client"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ChartConfig, ChartContainer } from "@/components/ui/chart"
import { cn } from "@/lib/utils"
import { TrendingUp } from "lucide-react"
import { AnimatePresence, useMotionValueEvent, useSpring } from "motion/react"
import { useEffect, useState } from "react"
import { Bar, BarChart, Cell, ReferenceLine, XAxis } from "recharts"

const CHART_MARGIN = 35

const chartData = [
  { month: "一月", desktop: 342 },
  { month: "二月", desktop: 676 },
  { month: "三月", desktop: 512 },
  { month: "四月", desktop: 629 },
  { month: "五月", desktop: 458 },
  { month: "六月", desktop: 781 },
  { month: "七月", desktop: 394 },
  { month: "八月", desktop: 924 },
  { month: "九月", desktop: 647 },
  { month: "十月", desktop: 532 },
  { month: "十一月", desktop: 803 },
  { month: "十二月", desktop: 271 },
  { month: "一月", desktop: 342 },
  { month: "二月", desktop: 876 },
  { month: "三月", desktop: 512 },
  { month: "四月", desktop: 629 },
]

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "var(--secondary-foreground)",
  },
} satisfies ChartConfig

interface CustomReferenceLabelProps {
  viewBox?: {
    x?: number
    y?: number
  }
  value: number
}

const CustomReferenceLabel: React.FC<CustomReferenceLabelProps> = (props) => {
  const { viewBox, value } = props
  const x = viewBox?.x ?? 0
  const y = viewBox?.y ?? 0
  const characterWidth = 8
  const padding = 10
  const width = value.toString().length * characterWidth + padding

  return (
    <>
      <rect
        x={x - CHART_MARGIN}
        y={y - 9}
        width={width}
        height={18}
        fill="var(--secondary-foreground)"
        rx={4}
      />
      <text
        fontWeight={600}
        x={x - CHART_MARGIN + 6}
        y={y + 4}
        fill="var(--primary-foreground)"
      >
        {value}
      </text>
    </>
  )
}

export default function ValueLineBarChart() {
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined)

  let maxValueIndex: { index: number; value: number }
  if (activeIndex !== undefined) {
    maxValueIndex = {
      index: activeIndex,
      value: chartData[activeIndex].desktop,
    }
  } else {
    maxValueIndex = chartData.reduce(
      (max, data, index) => {
        return data.desktop > max.value ? { index, value: data.desktop } : max
      },
      { index: 0, value: 0 },
    )
  }

  const maxValueIndexSpring = useSpring(maxValueIndex.value, {
    stiffness: 100,
    damping: 20,
  })

  const [springyValue, setSpringyValue] = useState(maxValueIndex.value)

  useMotionValueEvent(maxValueIndexSpring, "change", (latest) => {
    setSpringyValue(Number(latest.toFixed(0)))
  })

  useEffect(() => {
    maxValueIndexSpring.set(maxValueIndex.value)
  }, [maxValueIndex.value, maxValueIndexSpring])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className={cn("text-2xl tracking-tighter")}>
            ${maxValueIndex.value}
          </span>
          <Badge variant="secondary">
            <TrendingUp className="h-4 w-4" />
            <span>5.2%</span>
          </Badge>
        </CardTitle>
        <CardDescription>与上季度对比</CardDescription>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
          <ChartContainer config={chartConfig}>
            <BarChart
              accessibilityLayer
              data={chartData}
              onMouseLeave={() => setActiveIndex(undefined)}
              margin={{
                left: CHART_MARGIN,
              }}
            >
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4}>
                {chartData.map((_, index) => (
                  <Cell
                    className="duration-200"
                    opacity={index === maxValueIndex.index ? 1 : 0.2}
                    key={index}
                    onMouseEnter={() => setActiveIndex(index)}
                  />
                ))}
              </Bar>
              <ReferenceLine
                opacity={0.4}
                y={springyValue}
                stroke="var(--secondary-foreground)"
                strokeWidth={1}
                strokeDasharray="3 3"
                label={<CustomReferenceLabel value={maxValueIndex.value} />}
              />
            </BarChart>
          </ChartContainer>
        </AnimatePresence>
      </CardContent>
    </Card>
  )
}
