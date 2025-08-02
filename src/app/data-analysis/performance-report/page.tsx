"use client"

import React, { useState } from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts"
import { ArrowDown, ArrowUp, Search, SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Checkbox } from "@/components/ui/checkbox"

// Mock Data provided in the prompt
const generateHourlyData = (date: Date, metricName: string) => {
  const data = []
  for (let i = 0; i < 24; i++) {
    const hour = new Date(date)
    hour.setHours(i, 0, 0, 0)
    data.push({
      time: `${i.toString().padStart(2, "0")}:00`,
      [metricName]: faker.number.int({ min: 20, max: 100 }),
    })
  }
  return data
}

export const lineChartData = generateHourlyData(new Date(), "拥堵指数")

const intersectionNames = [
  "中山路与黄兴路交叉口",
  "五一大道与芙蓉路交叉口",
  "解放西路与湘江中路交叉口",
  "劳动西路与书院路交叉口",
  "人民中路与车站路交叉口",
]

export const barChartData = intersectionNames.map((name) => ({
  name,
  平均延误: faker.number.int({ min: 10, max: 60 }),
  通行能力: faker.number.int({ min: 800, max: 2000 }),
}))

// Pre-built components to be imported
const IntersectionLocationMap = () => (
  <Card>
    <CardHeader>
      <CardTitle>交叉口地理位置分布</CardTitle>
    </CardHeader>
    <CardContent className="flex h-[400px] items-center justify-center rounded-md bg-gray-100">
      <p className="text-gray-500">地图组件占位</p>
    </CardContent>
  </Card>
)

const DetailedDataTable = () => (
  <Card>
    <CardHeader>
      <CardTitle>详细数据表</CardTitle>
    </CardHeader>
    <CardContent className="flex h-[400px] items-center justify-center rounded-md bg-gray-100">
      <p className="text-gray-500">数据表格组件占位</p>
    </CardContent>
  </Card>
)

// Component Implementations as per instructions

const FilterControlPanel = ({ isComparison, setIsComparison, setFilters }) => {
  const [selectedIntersections, setSelectedIntersections] = useState<string[]>(
    [],
  )

  const handleReset = () => {
    setIsComparison(false)
    setSelectedIntersections([])
    setFilters({})
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5" /> 筛选控制面板
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="date-range-start">日期范围</Label>
          <div className="flex gap-2">
            <Input id="date-range-start" type="date" />
            <Input id="date-range-end" type="date" />
          </div>
        </div>
        {isComparison && (
          <div className="space-y-2">
            <Label htmlFor="compare-date-start">对比日期范围</Label>
            <div className="flex gap-2">
              <Input id="compare-date-start" type="date" />
              <Input id="compare-date-end" type="date" />
            </div>
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="time-period">时段</Label>
          <Select>
            <SelectTrigger id="time-period">
              <SelectValue placeholder="选择时段" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-day">全天</SelectItem>
              <SelectItem value="morning-peak">早高峰</SelectItem>
              <SelectItem value="evening-peak">晚高峰</SelectItem>
              <SelectItem value="off-peak">平峰</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>交叉口/区域</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start">
                <Search className="mr-2 h-4 w-4" />
                {selectedIntersections.length > 0
                  ? `${selectedIntersections.length}个已选择`
                  : "选择交叉口"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0" align="start">
              <Command>
                <CommandInput placeholder="搜索交叉口..." />
                <CommandList>
                  <CommandEmpty>未找到结果。</CommandEmpty>
                  <CommandGroup>
                    {intersectionNames.map((name) => (
                      <CommandItem
                        key={name}
                        onSelect={() => {
                          setSelectedIntersections((prev) =>
                            prev.includes(name)
                              ? prev.filter((i) => i !== name)
                              : [...prev, name],
                          )
                        }}
                      >
                        <Checkbox
                          checked={selectedIntersections.includes(name)}
                          className="mr-2"
                        />
                        {name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="comparison-mode">对比分析</Label>
          <Switch
            id="comparison-mode"
            checked={isComparison}
            onCheckedChange={setIsComparison}
          />
        </div>
        <div className="flex flex-col space-y-2">
          <Button onClick={() => {}}>查询</Button>
          <Button variant="outline" onClick={handleReset}>
            重置
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

const CoreMetricsOverview = ({ isComparison }) => {
  const kpiData = [
    {
      title: "平均延误",
      value: faker.number.int({ min: 20, max: 50 }),
      unit: "秒",
      change: faker.number.float({ min: -20, max: 20, precision: 0.1 }),
    },
    {
      title: "平均停车次数",
      value: faker.number.int({ min: 1, max: 5 }),
      unit: "次",
      change: faker.number.float({ min: -15, max: 15, precision: 0.1 }),
    },
    {
      title: "总通行量",
      value: faker.number.int({ min: 5000, max: 15000 }),
      unit: "辆",
      change: faker.number.float({ min: -10, max: 10, precision: 0.1 }),
    },
    {
      title: "拥堵指数",
      value: faker.number.float({ min: 1, max: 10, precision: 0.2 }),
      unit: "",
      change: faker.number.float({ min: -25, max: 25, precision: 0.1 }),
    },
  ]

  const ChangeIndicator = ({ change }) => {
    const isPositive = change > 0
    return (
      <div
        className={`flex items-center text-sm ${isPositive ? "text-red-500" : "text-green-500"}`}
      >
        {isPositive ? (
          <ArrowUp className="h-4 w-4" />
        ) : (
          <ArrowDown className="h-4 w-4" />
        )}
        {Math.abs(change)}%
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {kpiData.map((kpi) => (
        <Card key={kpi.title}>
          <CardHeader>
            <CardTitle className="text-base font-medium">{kpi.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {kpi.value}{" "}
              <span className="text-muted-foreground text-sm font-normal">
                {kpi.unit}
              </span>
            </div>
            {isComparison && (
              <div className="mt-2 flex items-center justify-between">
                <p className="text-muted-foreground text-xs">
                  对比值: {(kpi.value * (1 - kpi.change / 100)).toFixed(1)}{" "}
                  {kpi.unit}
                </p>
                <ChangeIndicator change={kpi.change} />
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

const MultiDimensionDataChart = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>多维度数据图表</CardTitle>
        <CardDescription>
          分析不同指标在时间或空间维度上的趋势与分布
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="congestion">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="congestion">拥堵指数趋势</TabsTrigger>
            <TabsTrigger value="delay">交叉口延误对比</TabsTrigger>
          </TabsList>
          <TabsContent value="congestion" className="pt-4">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={lineChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="拥堵指数"
                  stroke="#8884d8"
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>
          <TabsContent value="delay" className="pt-4">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  angle={-15}
                  textAnchor="end"
                  height={70}
                  tick={{ fontSize: 10 }}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="平均延误" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default function TrafficAnalysisPage() {
  const [isComparison, setIsComparison] = useState(false)
  const [filters, setFilters] = useState({})

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6 lg:flex-row">
      <aside className="w-full lg:w-[350px] lg:shrink-0">
        <FilterControlPanel
          isComparison={isComparison}
          setIsComparison={setIsComparison}
          setFilters={setFilters}
        />
      </aside>
      <main className="flex-1 space-y-6">
        <CoreMetricsOverview isComparison={isComparison} />
        <MultiDimensionDataChart />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <IntersectionLocationMap />
          <DetailedDataTable />
        </div>
      </main>
    </div>
  )
}
