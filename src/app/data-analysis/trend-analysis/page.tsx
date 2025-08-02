"use client"

import { useState } from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import {
  BarChart,
  Calendar,
  Car,
  Clock,
  MapPin,
  TrendingUp,
  Zap,
} from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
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
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

// Mock Data Generation
const generateHourlyData = () => {
  const data = []
  for (let i = 0; i < 24; i++) {
    const hour = i.toString().padStart(2, "0")
    data.push({
      time: `${hour}:00`,
      文一西路与古翠路交叉口: faker.number.int({ min: 1000, max: 5000 }),
      天目山路与莫干山路交叉口: faker.number.int({ min: 800, max: 4500 }),
      凤起路与延安路交叉口: faker.number.int({ min: 1200, max: 6000 }),
    })
  }
  return data
}

const trafficLineChartData = generateHourlyData()

const trafficLineChartKeys = [
  {
    id: "intersection1",
    name: "文一西路与古翠路交叉口",
    color: "#8884d8",
  },
  {
    id: "intersection2",
    name: "天目山路与莫干山路交叉口",
    color: "#82ca9d",
  },
  {
    id: "intersection3",
    name: "凤起路与延安路交叉口",
    color: "#ffc658",
  },
]

// Component Implementations
const FilterControlPanel = () => {
  const [selectedIntersections, setSelectedIntersections] = useState(
    trafficLineChartKeys.reduce((acc, key) => ({ ...acc, [key.id]: true }), {}),
  )

  const handleCheckboxChange = (id: string) => {
    setSelectedIntersections((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>筛选与控制</CardTitle>
        <CardDescription>定义分析的数据集</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>日期范围</Label>
          <div className="flex items-center gap-2">
            <Input type="date" defaultValue="2024-07-28" />
            <span>-</span>
            <Input type="date" defaultValue="2024-07-28" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="time-period">时段选择</Label>
          <Select defaultValue="all-day">
            <SelectTrigger id="time-period">
              <SelectValue placeholder="选择时段" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="morning-peak">早高峰</SelectItem>
              <SelectItem value="evening-peak">晚高峰</SelectItem>
              <SelectItem value="off-peak">平峰</SelectItem>
              <SelectItem value="all-day">全天</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>区域/路口选择</Label>
          <div className="space-y-2">
            {trafficLineChartKeys.map((item) => (
              <div key={item.id} className="flex items-center space-x-2">
                <Checkbox
                  id={item.id}
                  checked={selectedIntersections[item.id]}
                  onCheckedChange={() => handleCheckboxChange(item.id)}
                />
                <Label htmlFor={item.id} className="font-normal">
                  {item.name}
                </Label>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label>数据粒度</Label>
          <RadioGroup defaultValue="hourly" className="flex gap-4">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="hourly" id="hourly" />
              <Label htmlFor="hourly" className="font-normal">
                按小时
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="daily" id="daily" />
              <Label htmlFor="daily" className="font-normal">
                按天
              </Label>
            </div>
          </RadioGroup>
        </div>
      </CardContent>
      <div className="flex items-center justify-end gap-2 p-6 pt-0">
        <Button variant="outline" onClick={() => {}}>
          重置
        </Button>
        <Button onClick={() => {}}>查询</Button>
      </div>
    </Card>
  )
}

const CoreMetricsOverview = () => {
  const metrics = [
    {
      title: "平均通行车速",
      value: faker.number.int({ min: 25, max: 60 }),
      unit: "km/h",
      icon: <Car className="text-muted-foreground h-6 w-6" />,
    },
    {
      title: "交通拥堵指数",
      value: faker.finance.amount(1, 5, 2),
      unit: "TPI",
      icon: <TrendingUp className="text-muted-foreground h-6 w-6" />,
    },
    {
      title: "总通行流量",
      value: faker.number.int({ min: 8000, max: 15000 }).toLocaleString(),
      unit: "辆",
      icon: <Zap className="text-muted-foreground h-6 w-6" />,
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {metrics.map((metric) => (
        <Card key={metric.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {metric.title}
            </CardTitle>
            {metric.icon}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metric.value}</div>
            <p className="text-muted-foreground text-xs">{metric.unit}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

const TrafficTrendChart = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>交通流量趋势</CardTitle>
        <CardDescription>各主要路口24小时车流量变化</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={{}} className="h-[400px] w-full">
          <ResponsiveContainer>
            <LineChart data={trafficLineChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip content={<ChartTooltipContent indicator="dot" />} />
              <Legend />
              {trafficLineChartKeys.map((key) => (
                <Line
                  key={key.name}
                  type="monotone"
                  dataKey={key.name}
                  stroke={key.color}
                  strokeWidth={2}
                  dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  return (
    <div className="bg-muted/40 flex min-h-screen w-full flex-col">
      <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <FilterControlPanel />
        </div>
        <div className="flex flex-col gap-4 lg:col-span-3">
          <CoreMetricsOverview />
          <TrafficTrendChart />
        </div>
      </main>
    </div>
  )
}
