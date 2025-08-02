"use client"

import { useState } from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import { format } from "date-fns"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceArea,
  Label,
} from "recharts"
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Play,
  Pause,
  MoreVertical,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

// --- MOCK DATA ---
type Intersection = {
  id: string
  name: string
  distance: number
  offset: number
  split: number
}

type TrunkLineStatus = "运行中" | "草稿" | "已停用"

type TrunkLine = {
  id: string
  name: string
  status: TrunkLineStatus
  intersectionCount: number
  createdAt: Date
  updatedAt: Date
  cycle: number
  speed: number
  direction: string
  intersections: Intersection[]
}

const createMockIntersection = (index: number): Intersection => ({
  id: faker.string.uuid(),
  name: `${faker.location.street()}路口`,
  distance: index * faker.number.int({ min: 400, max: 800 }),
  offset: faker.number.int({ min: 0, max: 40 }),
  split: faker.number.int({ min: 30, max: 60 }),
})

const createMockTrunkLine = (): TrunkLine => {
  const intersectionCount = faker.number.int({ min: 4, max: 7 })
  const intersections = Array.from({ length: intersectionCount }, (_, i) =>
    createMockIntersection(i + 1),
  ).sort((a, b) => a.distance - b.distance)
  return {
    id: faker.string.uuid(),
    name: `${faker.location.streetAddress(false)}干线`,
    status: faker.helpers.arrayElement(["运行中", "草稿", "已停用"]),
    intersectionCount,
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
    cycle: faker.helpers.arrayElement([90, 100, 120, 150]),
    speed: faker.number.int({ min: 40, max: 60 }),
    direction: faker.helpers.arrayElement([
      "东向西",
      "西向东",
      "南向北",
      "北向南",
    ]),
    intersections,
  }
}

const MOCK_TRUNK_LINES: TrunkLine[] = Array.from(
  { length: 8 },
  createMockTrunkLine,
)
// --- END MOCK DATA ---

const TrunkLineListAndFilter = ({
  trunkLines,
  selectedTrunk,
  onSelectTrunk,
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
}: {
  trunkLines: TrunkLine[]
  selectedTrunk: TrunkLine | null
  onSelectTrunk: (trunk: TrunkLine) => void
  searchTerm: string
  setSearchTerm: (term: string) => void
  statusFilter: string
  setStatusFilter: (status: string) => void
}) => {
  const statusOptions: { value: TrunkLineStatus | "all"; label: string }[] = [
    { value: "all", label: "全部状态" },
    { value: "运行中", label: "运行中" },
    { value: "草稿", label: "草稿" },
    { value: "已停用", label: "已停用" },
  ]

  const getStatusVariant = (
    status: TrunkLineStatus,
  ): "default" | "secondary" | "destructive" => {
    switch (status) {
      case "运行中":
        return "default"
      case "草稿":
        return "secondary"
      case "已停用":
        return "destructive"
    }
  }

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>干线列表</CardTitle>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            新建干线
          </Button>
        </div>
        <div className="flex gap-2 pt-4">
          <div className="relative flex-grow">
            <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
            <Input
              placeholder="搜索方案名称或ID"
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="flex-grow overflow-y-auto">
        <div className="flex flex-col gap-2">
          {trunkLines.length > 0 ? (
            trunkLines.map((trunk) => (
              <div
                key={trunk.id}
                className={cn(
                  "hover:bg-accent cursor-pointer rounded-lg border p-3",
                  selectedTrunk?.id === trunk.id &&
                    "bg-accent ring-primary ring-2",
                )}
                onClick={() => onSelectTrunk(trunk)}
              >
                <div className="flex items-start justify-between">
                  <p className="text-sm font-semibold">{trunk.name}</p>
                  <Badge variant={getStatusVariant(trunk.status)}>
                    {trunk.status}
                  </Badge>
                </div>
                <p className="text-muted-foreground mt-1 text-xs">
                  {trunk.intersectionCount}个路口 · 更新于{" "}
                  {format(trunk.updatedAt, "yyyy-MM-dd")}
                </p>
              </div>
            ))
          ) : (
            <div className="text-muted-foreground py-10 text-center">
              暂无数据
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

const TrunkLineMapDisplay = () => (
  <Card className="h-full">
    <CardContent className="flex h-full items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
      <p className="text-muted-foreground">地图显示区域</p>
    </CardContent>
  </Card>
)

const TrunkLineSchemeDetails = ({
  trunkLine,
}: {
  trunkLine: TrunkLine | null
}) => {
  if (!trunkLine) {
    return (
      <Card className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">
          请从左侧列表中选择一个干线方案以查看详情
        </p>
      </Card>
    )
  }

  const chartData = trunkLine.intersections.map((i) => ({
    name: i.name,
    time: [i.offset, i.offset + i.split],
    distance: i.distance,
  }))

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{trunkLine.name}</CardTitle>
            <CardDescription>ID: {trunkLine.id}</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Edit className="mr-2 h-4 w-4" />
              编辑
            </Button>
            <Button variant="destructive" size="sm">
              <Trash2 className="mr-2 h-4 w-4" />
              删除
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>
                  {trunkLine.status === "运行中" ? (
                    <>
                      <Pause className="mr-2 h-4 w-4" />
                      停用
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" />
                      启用
                    </>
                  )}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-4 overflow-y-auto">
        <div>
          <h3 className="mb-2 font-semibold">基础信息</h3>
          <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
            <p>
              <span className="text-muted-foreground">创建时间:</span>{" "}
              {format(trunkLine.createdAt, "yyyy-MM-dd")}
            </p>
            <p>
              <span className="text-muted-foreground">更新时间:</span>{" "}
              {format(trunkLine.updatedAt, "yyyy-MM-dd")}
            </p>
            <p>
              <span className="text-muted-foreground">协调周期:</span>{" "}
              {trunkLine.cycle}s
            </p>
            <p>
              <span className="text-muted-foreground">设计时速:</span>{" "}
              {trunkLine.speed}km/h
            </p>
            <p>
              <span className="text-muted-foreground">协调方向:</span>{" "}
              {trunkLine.direction}
            </p>
          </div>
        </div>
        <div>
          <h3 className="mb-2 font-semibold">交叉口时序表</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>路口名称</TableHead>
                <TableHead>相位差(s)</TableHead>
                <TableHead>绿信比</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trunkLine.intersections.map((i) => (
                <TableRow key={i.id}>
                  <TableCell>{i.name}</TableCell>
                  <TableCell>{i.offset}</TableCell>
                  <TableCell>
                    {((i.split / trunkLine.cycle) * 100).toFixed(1)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div>
          <h3 className="mb-2 font-semibold">时空图</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer>
              <BarChart
                layout="vertical"
                data={chartData}
                margin={{ top: 5, right: 30, left: 20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  domain={[0, trunkLine.cycle]}
                  unit="s"
                  label={{
                    value: "时间 (s)",
                    position: "insideBottom",
                    offset: -10,
                  }}
                />
                <YAxis type="category" dataKey="name" width={100} />
                <Tooltip
                  formatter={(value: number[], name) => {
                    if (Array.isArray(value)) {
                      return [`${value[0]}s - ${value[1]}s`, "绿灯时间"]
                    }
                    return [value, name]
                  }}
                />
                <Legend
                  verticalAlign="top"
                  payload={[
                    { value: "绿波带", type: "rect", color: "#82ca9d" },
                  ]}
                />
                <Bar dataKey="time" fill="#82ca9d" barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function Page() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedTrunk, setSelectedTrunk] = useState<TrunkLine | null>(
    MOCK_TRUNK_LINES[0] || null,
  )

  const filteredTrunkLines = MOCK_TRUNK_LINES.filter((trunk) => {
    const matchesSearch =
      trunk.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trunk.id.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus =
      statusFilter === "all" || trunk.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="bg-muted/40 flex h-screen w-full gap-4 p-4">
      <div className="flex w-1/3 flex-col">
        <TrunkLineListAndFilter
          trunkLines={filteredTrunkLines}
          selectedTrunk={selectedTrunk}
          onSelectTrunk={setSelectedTrunk}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
        />
      </div>
      <div className="flex w-2/3 flex-col gap-4">
        <div className="h-1/3">
          <TrunkLineMapDisplay />
        </div>
        <div className="h-2/3">
          <TrunkLineSchemeDetails trunkLine={selectedTrunk} />
        </div>
      </div>
    </div>
  )
}
