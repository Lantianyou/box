"use client"

import { fakerZH_CN as faker } from "@faker-js/faker"
import { format, subDays } from "date-fns"
import React, { useState } from "react"
import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import DataDetailsTable from "@/components/DataDetailsTable"

// --- Mock Data Generation ---
type ChartDataPoint = {
  date: string
  车流量: number
  平均速度: number
  排队长度: number
  信号周期: number
}

const generateDateRangeData = (days: number): ChartDataPoint[] => {
  return Array.from({ length: days }, (_, i) => {
    const date = subDays(new Date(), days - 1 - i)
    return {
      date: format(date, "M月d日"),
      车流量: faker.number.int({ min: 500, max: 2000 }),
      平均速度: faker.number.int({ min: 30, max: 60 }),
      排队长度: faker.number.int({ min: 5, max: 50 }),
      信号周期: faker.number.int({ min: 60, max: 120 }),
    }
  })
}

const chartData: ChartDataPoint[] = generateDateRangeData(30)

const initialMetrics = {
  车流量: true,
  平均速度: true,
  排队长度: false,
  信号周期: false,
}

const locations = [
  "文一路与学院路交叉口",
  "天目山路与古翠路交叉口",
  "余杭塘路与莫干山路交叉口",
  "凤起路与延安路交叉口",
]
const metricDetails: { [key: string]: { color: string } } = {
  车流量: { color: "#8884d8" },
  平均速度: { color: "#82ca9d" },
  排队长度: { color: "#ffc658" },
  信号周期: { color: "#ff7300" },
}

// --- Component Implementations ---

const QueryFilterPanel = ({
  filters,
  setFilters,
}: {
  filters: any
  setFilters: React.Dispatch<React.SetStateAction<any>>
}) => {
  const handleMetricChange = (metric: string, checked: boolean) => {
    setFilters((prev: any) => ({
      ...prev,
      metrics: { ...prev.metrics, [metric]: checked },
    }))
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>数据查询面板</CardTitle>
        <CardDescription>精确定义您的数据查询范围</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid gap-2">
          <Label>时间范围</Label>
          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={filters.startDate}
              onChange={(e) =>
                setFilters((prev: any) => ({
                  ...prev,
                  startDate: e.target.value,
                }))
              }
            />
            <span>至</span>
            <Input
              type="date"
              value={filters.endDate}
              onChange={(e) =>
                setFilters((prev: any) => ({
                  ...prev,
                  endDate: e.target.value,
                }))
              }
            />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="location">区域位置</Label>
          <Select
            value={filters.location}
            onValueChange={(value) =>
              setFilters((prev: any) => ({ ...prev, location: value }))
            }
          >
            <SelectTrigger id="location">
              <SelectValue placeholder="选择路口或路段" />
            </SelectTrigger>
            <SelectContent>
              {locations.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label>数据指标</Label>
          <div className="grid grid-cols-2 gap-4">
            {Object.keys(initialMetrics).map((metric) => (
              <div key={metric} className="flex items-center space-x-2">
                <Checkbox
                  id={metric}
                  checked={filters.metrics[metric]}
                  onCheckedChange={(checked) =>
                    handleMetricChange(metric, !!checked)
                  }
                />
                <label
                  htmlFor={metric}
                  className="text-sm leading-none font-medium"
                >
                  {metric}
                </label>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const DataToolbar = ({
  onQuery,
  onReset,
  onExport,
}: {
  onQuery: () => void
  onReset: () => void
  onExport: () => void
}) => (
  <div className="flex justify-end gap-2">
    <Button onClick={onQuery}>查询</Button>
    <Button variant="outline" onClick={onReset}>
      重置
    </Button>
    <Button variant="outline" onClick={onExport}>
      导出数据
    </Button>
  </div>
)

const DataVisualizationChart = ({
  data,
  metrics,
}: {
  data: ChartDataPoint[]
  metrics: { [key: string]: boolean }
}) => {
  const activeMetrics = Object.keys(metrics).filter((key) => metrics[key])

  return (
    <Card>
      <CardHeader>
        <CardTitle>数据可视化图表</CardTitle>
        <CardDescription>展示查询数据的趋势变化</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          {data.length > 0 ? (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              {activeMetrics.map((metric) => (
                <Line
                  key={metric}
                  type="monotone"
                  dataKey={metric}
                  stroke={metricDetails[metric].color}
                  dot={false}
                />
              ))}
            </LineChart>
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <p>暂无数据</p>
            </div>
          )}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export default function Page() {
  const [filters, setFilters] = useState({
    startDate: format(subDays(new Date(), 30), "yyyy-MM-dd"),
    endDate: format(new Date(), "yyyy-MM-dd"),
    location: locations[0],
    metrics: initialMetrics,
  })

  const handleQuery = () => {
    toast.success(`正在查询 ${filters.location} 的数据...`)
  }

  const handleReset = () => {
    setFilters({
      startDate: "",
      endDate: "",
      location: "",
      metrics: initialMetrics,
    })
    toast.info("筛选条件已重置")
  }

  const handleExport = () => {
    toast.success("数据已开始导出，请稍后...")
  }

  return (
    <div className="bg-muted/40 flex h-full min-h-screen w-full flex-col gap-4 p-4 md:flex-row md:gap-8 md:p-8">
      <aside className="w-full md:w-1/3 lg:w-1/4 xl:w-1/5">
        <QueryFilterPanel filters={filters} setFilters={setFilters} />
      </aside>
      <main className="flex flex-1 flex-col gap-4">
        <DataToolbar
          onQuery={handleQuery}
          onReset={handleReset}
          onExport={handleExport}
        />
        <DataVisualizationChart data={chartData} metrics={filters.metrics} />
        <DataDetailsTable />
      </main>
    </div>
  )
}
