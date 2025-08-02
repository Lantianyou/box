"use client"

import React, { useState, useMemo } from "react"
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
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { useForm, Controller } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, BarChart2, Siren, BotMessageSquare } from "lucide-react"

// --- Mock Data ---
const ALERT_LEVELS = ["紧急", "重要", "一般"]
const ALERT_TYPES = ["设备故障", "交通拥堵", "交通事故"]

const createMockAlert = (id) => ({
  id: `ALERT-${id}`,
  level: faker.helpers.arrayElement(ALERT_LEVELS),
  type: faker.helpers.arrayElement(ALERT_TYPES),
  timestamp: faker.date.recent({ days: 7 }),
  location: `K${faker.number.int({ min: 1, max: 100 })}+${faker.number.int({ min: 100, max: 999 })} ${faker.location.street()}`,
  description: `位于 ${faker.location.city()} 的 ${faker.company.name()} 附近发生${faker.hacker.noun()}事件，请立即处理。`,
  deviceInfo: `设备编号: ${faker.string.uuid().substring(0, 8)}`,
  suggestion: "建议立即派遣维修人员前往现场，并通知相关管理部门。",
})

const mockAlerts = Array.from({ length: 50 }, (_, i) => createMockAlert(i + 1))

// --- Type Definitions ---
type Alert = ReturnType<typeof createMockAlert>

const filterSchema = z.object({
  level: z.string().optional(),
  type: z.string().optional(),
  keyword: z.string().optional(),
})

type FilterValues = z.infer<typeof filterSchema>

// --- Components ---

const AlertStatsPanel = ({ alerts }: { alerts: Alert[] }) => {
  const stats = useMemo(() => {
    const levelCounts = { 紧急: 0, 重要: 0, 一般: 0 }
    const typeCounts = { 设备故障: 0, 交通拥堵: 0, 交通事故: 0 }

    alerts.forEach((alert) => {
      if (alert.level in levelCounts) levelCounts[alert.level]++
      if (alert.type in typeCounts) typeCounts[alert.type]++
    })

    return {
      total: alerts.length,
      byLevel: Object.entries(levelCounts).map(([name, value]) => ({
        name,
        value,
      })),
      byType: Object.entries(typeCounts).map(([name, value]) => ({
        name,
        value,
      })),
    }
  }, [alerts])

  const levelColors = { 紧急: "#ef4444", 重要: "#f97316", 一般: "#eab308" }
  const typeColors = {
    设备故障: "#3b82f6",
    交通拥堵: "#8b5cf6",
    交通事故: "#ec4899",
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">当前预警总数</CardTitle>
          <Siren className="text-muted-foreground h-4 w-4" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.total}</div>
          <p className="text-muted-foreground text-xs">所有活跃状态的预警</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">按等级分布</CardTitle>
          <AlertTriangle className="text-muted-foreground h-4 w-4" />
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={100}>
            <PieChart>
              <Pie
                data={stats.byLevel}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={40}
                label
              >
                {stats.byLevel.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={levelColors[entry.name]} />
                ))}
              </Pie>
              <Tooltip formatter={(value, name) => [`${value}条`, name]} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">按类型分布</CardTitle>
          <BarChart2 className="text-muted-foreground h-4 w-4" />
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={100}>
            <BarChart
              data={stats.byType}
              layout="vertical"
              margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
            >
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" hide />
              <Tooltip
                cursor={{ fill: "rgba(200,200,200,0.1)" }}
                formatter={(value, name) => [`${value}条`, name]}
              />
              <Bar dataKey="value" barSize={20}>
                {stats.byType.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={typeColors[entry.name]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

const AlertFilter = ({
  onFilterChange,
}: {
  onFilterChange: (filters: FilterValues) => void
}) => {
  const { control, handleSubmit, reset } = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: { level: "全部", type: "全部", keyword: "" },
  })

  const handleReset = () => {
    reset({ level: "全部", type: "全部", keyword: "" })
    onFilterChange({})
  }

  return (
    <form
      onSubmit={handleSubmit(onFilterChange)}
      className="bg-card flex flex-wrap items-center gap-4 rounded-lg p-4"
    >
      <Controller
        name="level"
        control={control}
        render={({ field }) => (
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="按预警等级筛选" />
            </SelectTrigger>
            <SelectContent>
              {["全部", ...ALERT_LEVELS].map((level) => (
                <SelectItem key={level} value={level}>
                  {level}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      <Controller
        name="type"
        control={control}
        render={({ field }) => (
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="按预警类型筛选" />
            </SelectTrigger>
            <SelectContent>
              {["全部", ...ALERT_TYPES].map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      <Controller
        name="keyword"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            placeholder="关键字搜索 (路口/设备)"
            className="min-w-[200px] flex-1"
          />
        )}
      />
      <div className="flex gap-2">
        <Button type="submit">查询</Button>
        <Button type="button" variant="outline" onClick={handleReset}>
          重置
        </Button>
      </div>
    </form>
  )
}

const AlertList = ({
  alerts,
  onSelectAlert,
}: {
  alerts: Alert[]
  onSelectAlert: (alert: Alert) => void
}) => {
  const getLevelBadgeVariant = (level: string) => {
    switch (level) {
      case "紧急":
        return "destructive"
      case "重要":
        return "secondary"
      default:
        return "outline"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>预警列表</CardTitle>
        <CardDescription>共找到 {alerts.length} 条预警信息。</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>等级</TableHead>
              <TableHead>类型</TableHead>
              <TableHead>发生时间</TableHead>
              <TableHead>发生位置</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {alerts.length > 0 ? (
              alerts.map((alert) => (
                <TableRow key={alert.id}>
                  <TableCell>{alert.id}</TableCell>
                  <TableCell>
                    <Badge variant={getLevelBadgeVariant(alert.level)}>
                      {alert.level}
                    </Badge>
                  </TableCell>
                  <TableCell>{alert.type}</TableCell>
                  <TableCell>
                    {new Date(alert.timestamp).toLocaleString("zh-CN")}
                  </TableCell>
                  <TableCell>{alert.location}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSelectAlert(alert)}
                    >
                      查看详情
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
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

const AlertDetails = ({
  alert,
  open,
  onClose,
}: {
  alert: Alert | null
  open: boolean
  onClose: () => void
}) => {
  if (!alert) return null

  const handleConfirm = () => {
    toast.success(`预警 ${alert.id} 已确认处理。`)
    onClose()
  }

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>预警详情: {alert.id}</SheetTitle>
          <SheetDescription>
            <Badge
              variant={alert.level === "紧急" ? "destructive" : "secondary"}
            >
              {alert.level}
            </Badge>
            <span className="ml-2">{alert.type}</span>
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-3 items-center gap-4">
            <span className="text-muted-foreground">发生时间</span>
            <span className="col-span-2">
              {new Date(alert.timestamp).toLocaleString("zh-CN")}
            </span>
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <span className="text-muted-foreground">发生位置</span>
            <span className="col-span-2">{alert.location}</span>
          </div>
          <div className="grid grid-cols-3 items-start gap-4">
            <span className="text-muted-foreground">详细描述</span>
            <p className="col-span-2">{alert.description}</p>
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <span className="text-muted-foreground">关联设备</span>
            <span className="col-span-2">{alert.deviceInfo}</span>
          </div>
          <Card className="bg-muted/50">
            <CardHeader className="flex-row items-center gap-2 space-y-0">
              <BotMessageSquare className="h-5 w-5" />
              <CardTitle className="text-base">系统建议</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{alert.suggestion}</p>
            </CardContent>
          </Card>
        </div>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant="outline">关闭</Button>
          </SheetClose>
          <Button onClick={handleConfirm}>确认</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default function Page() {
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts)
  const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>(mockAlerts)
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null)

  const handleFilterChange = (filters: FilterValues) => {
    let newFilteredAlerts = [...alerts]

    if (filters.level && filters.level !== "全部") {
      newFilteredAlerts = newFilteredAlerts.filter(
        (a) => a.level === filters.level,
      )
    }
    if (filters.type && filters.type !== "全部") {
      newFilteredAlerts = newFilteredAlerts.filter(
        (a) => a.type === filters.type,
      )
    }
    if (filters.keyword) {
      const keyword = filters.keyword.toLowerCase()
      newFilteredAlerts = newFilteredAlerts.filter(
        (a) =>
          a.location.toLowerCase().includes(keyword) ||
          a.deviceInfo.toLowerCase().includes(keyword),
      )
    }
    setFilteredAlerts(newFilteredAlerts)
  }

  const handleSelectAlert = (alert: Alert) => {
    setSelectedAlert(alert)
  }

  const handleCloseDetails = () => {
    setSelectedAlert(null)
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <AlertStatsPanel alerts={alerts} />
      <AlertFilter onFilterChange={handleFilterChange} />
      <AlertList alerts={filteredAlerts} onSelectAlert={handleSelectAlert} />
      <AlertDetails
        alert={selectedAlert}
        open={!!selectedAlert}
        onClose={handleCloseDetails}
      />
    </div>
  )
}
