"use client"

import React from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Info, Search } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

// Mock Data Generation
const coreMetricsData = {
  congestionIndex: 1.8,
  averageSpeed: 45.2,
  onlineDevices: 1280,
  todayAlarms: 15,
}

const getCongestionStatus = (index: number) => {
  if (index < 2) return { text: "畅通", color: "bg-green-500" }
  if (index < 4) return { text: "缓行", color: "bg-yellow-500" }
  return { text: "拥堵", color: "bg-red-500" }
}

const administrativeAreas = [
  "全部区域",
  "锦江区",
  "青羊区",
  "金牛区",
  "武侯区",
  "成华区",
  "高新区",
]

const keyIntersections = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  name: `${faker.location.street()}路口`,
  area: faker.helpers.arrayElement(administrativeAreas.slice(1)),
  congestionIndex: faker.number.float({ min: 1, max: 6, precision: 0.1 }),
  status: faker.helpers.arrayElement(["正常", "离线", "故障"]),
}))

// Component Implementations

const CoreMetricsStats = () => {
  const status = getCongestionStatus(coreMetricsData.congestionIndex)

  const metrics = [
    {
      title: "全城平均拥堵指数",
      value: coreMetricsData.congestionIndex,
      unit: (
        <Badge className={`${status.color} text-white`}>{status.text}</Badge>
      ),
      description: "反映城市交通的整体拥堵程度，数值越高越拥堵。",
    },
    {
      title: "全城平均车速",
      value: `${coreMetricsData.averageSpeed} km/h`,
      description: "城市道路网的平均行车速度。",
    },
    {
      title: "在线设备总数",
      value: coreMetricsData.onlineDevices,
      description: "已连接并正常上报数据的信控设备总数。",
    },
    {
      title: "今日告警事件数",
      value: coreMetricsData.todayAlarms,
      description: "从当日零点起产生的告警事件总数。",
    },
  ]

  return (
    <Card>
      <CardContent className="p-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric, index) => (
            <TooltipProvider key={index}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex flex-col rounded-lg border p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-muted-foreground text-sm">
                        {metric.title}
                      </p>
                      <Info className="text-muted-foreground h-4 w-4" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <p className="text-2xl font-bold">{metric.value}</p>
                      {metric.unit && <div>{metric.unit}</div>}
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{metric.description}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

const AreaIntersectionFilter = () => {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>筛选查询</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="area-select"
            className="text-muted-foreground mb-2 block text-sm font-medium"
          >
            行政区域
          </label>
          <Select defaultValue="全部区域">
            <SelectTrigger id="area-select">
              <SelectValue placeholder="选择区域" />
            </SelectTrigger>
            <SelectContent>
              {administrativeAreas.map((area) => (
                <SelectItem key={area} value={area}>
                  {area}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label
            htmlFor="intersection-search"
            className="text-muted-foreground mb-2 block text-sm font-medium"
          >
            路口名称
          </label>
          <div className="relative">
            <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
            <Input
              id="intersection-search"
              placeholder="搜索路口..."
              className="pl-8"
            />
          </div>
        </div>
        <Button variant="outline" className="w-full">
          重置
        </Button>
      </CardContent>
    </Card>
  )
}

const TrafficSituationMap = () => (
  <Card className="h-full">
    <CardHeader>
      <CardTitle>全域路口交通态势</CardTitle>
    </CardHeader>
    <CardContent className="h-[calc(100%-4rem)]">
      <div className="flex h-full w-full items-center justify-center rounded-lg bg-gray-200">
        <p className="text-muted-foreground">地图占位符</p>
      </div>
    </CardContent>
  </Card>
)

const KeyIntersectionTable = () => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "正常":
        return (
          <Badge variant="outline" className="border-green-600 text-green-600">
            正常
          </Badge>
        )
      case "离线":
        return (
          <Badge variant="outline" className="border-gray-500 text-gray-500">
            离线
          </Badge>
        )
      case "故障":
        return <Badge variant="destructive">故障</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getCongestionBadge = (index: number) => {
    const { text, color } = getCongestionStatus(index)
    return <Badge className={`${color} text-white`}>{text}</Badge>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>重点路口列表</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>路口名称</TableHead>
              <TableHead>所属区域</TableHead>
              <TableHead>拥堵指数</TableHead>
              <TableHead>设备状态</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {keyIntersections.length > 0 ? (
              keyIntersections.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.area}</TableCell>
                  <TableCell className="flex items-center gap-2">
                    <span>{item.congestionIndex.toFixed(1)}</span>
                    {getCongestionBadge(item.congestionIndex)}
                  </TableCell>
                  <TableCell>{getStatusBadge(item.status)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  暂无数据
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

export default function Page() {
  return (
    <div className="bg-muted/40 flex h-screen w-full flex-col gap-4 p-4">
      <CoreMetricsStats />
      <main className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[350px_1fr]">
        <aside>
          <AreaIntersectionFilter />
        </aside>
        <div className="flex flex-col gap-4">
          <div className="flex-[2]">
            <TrafficSituationMap />
          </div>
          <div className="flex-[1]">
            <KeyIntersectionTable />
          </div>
        </div>
      </main>
    </div>
  )
}
