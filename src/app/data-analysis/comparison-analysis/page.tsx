"use client"

import React, { useState } from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import { ArrowDown, ArrowUp, RotateCcw, Search } from "lucide-react"
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Mock Data Generation
const generateChartData = (days: string[]) => {
  return days.map((day) => {
    const beforeValue = faker.number.int({ min: 100, max: 500 })
    const afterValue = Math.max(
      0,
      beforeValue - faker.number.int({ min: 30, max: 100 }),
    )
    return {
      name: day,
      优化前: beforeValue,
      优化后: afterValue,
    }
  })
}

const daysOfWeek = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"]

const delayTrendData = generateChartData(daysOfWeek)
const queueLengthData = generateChartData(daysOfWeek).map((d) => ({
  ...d,
  优化前: Math.round(d["优化前"] / 10),
  优化后: Math.round(d["优化后"] / 10),
}))

const intersections = Array.from({ length: 5 }, () =>
  faker.location.streetAddress(false),
)
const optimizationPlans = Array.from(
  { length: 3 },
  () =>
    `优化方案 ${faker.string.alpha(1).toUpperCase()}-${faker.number.int({ min: 10, max: 99 })}`,
)

// Component Implementations

const FilterControlArea = () => {
  const handleReset = () => {}

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <div className="flex items-center gap-2">
            <Label htmlFor="intersection-select">交叉路口</Label>
            <Select>
              <SelectTrigger id="intersection-select" className="w-[200px]">
                <SelectValue placeholder="选择路口" />
              </SelectTrigger>
              <SelectContent>
                {intersections.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="start-date">日期范围</Label>
            <Input id="start-date" type="date" className="w-auto" />
            <span className="text-gray-500">-</span>
            <Input id="end-date" type="date" className="w-auto" />
          </div>

          <div className="flex items-center gap-4">
            <Label>时段</Label>
            <RadioGroup defaultValue="all" className="flex items-center gap-4">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="morning" id="morning" />
                <Label htmlFor="morning">早高峰</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="evening" id="evening" />
                <Label htmlFor="evening">晚高峰</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="off-peak" id="off-peak" />
                <Label htmlFor="off-peak">平峰</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="all" />
                <Label htmlFor="all">全天</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="plan-select">优化方案</Label>
            <Select>
              <SelectTrigger id="plan-select" className="w-[180px]">
                <SelectValue placeholder="选择方案" />
              </SelectTrigger>
              <SelectContent>
                {optimizationPlans.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Button onClick={() => {}}>
              <Search className="mr-2 h-4 w-4" />
              查询
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="mr-2 h-4 w-4" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const CoreMetricComparisonCards = () => {
  const metrics = [
    {
      title: "平均延误",
      before: 35.2,
      after: 28.1,
      unit: "秒/车",
      isImprovement: true,
    },
    {
      title: "平均排队长度",
      before: 8.5,
      after: 6.2,
      unit: "米",
      isImprovement: true,
    },
    {
      title: "平均停车次数",
      before: 2.1,
      after: 1.5,
      unit: "次/车",
      isImprovement: true,
    },
    {
      title: "通行能力",
      before: 1800,
      after: 2100,
      unit: "pcu/h",
      isImprovement: true,
    },
  ]

  const MetricCard = ({
    title,
    before,
    after,
    unit,
    isImprovement,
  }: (typeof metrics)[0]) => {
    const change = ((after - before) / before) * 100
    const colorClass = isImprovement ? "text-green-600" : "text-red-600"

    return (
      <Card className="flex-1">
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-muted-foreground text-sm">优化前</p>
            <p className="text-2xl font-bold">{before.toFixed(1)}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">优化后</p>
            <p className="text-2xl font-bold">{after.toFixed(1)}</p>
          </div>
          <div className="col-span-2 flex items-center justify-between">
            <span className="text-muted-foreground text-sm">{unit}</span>
            <div
              className={`flex items-center text-lg font-semibold ${colorClass}`}
            >
              {change < 0 ? (
                <ArrowDown className="h-5 w-5" />
              ) : (
                <ArrowUp className="h-5 w-5" />
              )}
              <span>{Math.abs(change).toFixed(1)}%</span>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => (
        <MetricCard key={metric.title} {...metric} />
      ))}
    </div>
  )
}

const MultiDimensionDataChart = () => {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const before = payload.find((p: any) => p.dataKey === "优化前")
      const after = payload.find((p: any) => p.dataKey === "优化后")
      if (!before || !after) return null

      const diff = after.value - before.value
      const diffPercent = (diff / before.value) * 100

      return (
        <div className="bg-background rounded-lg border p-2 shadow-sm">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <p className="text-muted-foreground text-sm">日期</p>
            <p className="text-right text-sm font-medium">{label}</p>
            <p className="text-muted-foreground text-sm">优化前</p>
            <p
              className="text-right text-sm font-medium"
              style={{ color: before.color }}
            >
              {before.value}
            </p>
            <p className="text-muted-foreground text-sm">优化后</p>
            <p
              className="text-right text-sm font-medium"
              style={{ color: after.color }}
            >
              {after.value}
            </p>
            <p className="text-muted-foreground text-sm">差值</p>
            <p
              className={`text-right text-sm font-medium ${
                diff > 0 ? "text-red-500" : "text-green-500"
              }`}
            >
              {diff.toFixed(2)} ({diffPercent.toFixed(1)}%)
            </p>
          </div>
        </div>
      )
    }
    return null
  }

  const ChartComponent = ({
    data,
    yAxisLabel,
  }: {
    data: any[]
    yAxisLabel: string
  }) => (
    <ResponsiveContainer width="100%" height={350}>
      <LineChart
        data={data}
        margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis
          label={{ value: yAxisLabel, angle: -90, position: "insideLeft" }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        <Line
          type="monotone"
          dataKey="优化前"
          stroke="#f87171"
          strokeWidth={2}
          activeDot={{ r: 8 }}
        />
        <Line
          type="monotone"
          dataKey="优化后"
          stroke="#4ade80"
          strokeWidth={2}
          activeDot={{ r: 8 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>多维度数据分析</CardTitle>
        <CardDescription>比较优化前后的关键指标趋势</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="delay">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="delay">延误趋势</TabsTrigger>
            <TabsTrigger value="queue">排队长度趋势</TabsTrigger>
          </TabsList>
          <TabsContent value="delay" className="pt-4">
            <ChartComponent data={delayTrendData} yAxisLabel="平均延误 (秒)" />
          </TabsContent>
          <TabsContent value="queue" className="pt-4">
            <ChartComponent
              data={queueLengthData}
              yAxisLabel="平均排队长度 (米)"
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default function Page() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <FilterControlArea />
      <CoreMetricComparisonCards />
      <MultiDimensionDataChart />
    </div>
  )
}
