"use client"

import { useState } from "react"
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
import { Search, Plus, Trash2, Edit, FileDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import TrafficSimulationMap from "@/components/TrafficSimulationMap"

// Mock Data Generation
const generateIntersections = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    id: faker.string.uuid(),
    name: `${faker.location.street()}-${faker.location.streetName()}`,
    region: faker.helpers.arrayElement([
      "核心区",
      "商业区",
      "工业区",
      "住宅区",
    ]),
    plans: Array.from({ length: faker.number.int({ min: 2, max: 4 }) }, () => ({
      id: faker.string.uuid(),
      name: faker.helpers.arrayElement([
        "工作日高峰方案",
        "工作日平峰方案",
        "周末方案",
        "夜间方案",
      ]),
    })),
  }))
}

const intersectionsData = generateIntersections(20)

const generateKpiData = (plans: { id: string; name: string }[]) => {
  const data: any = {}
  plans.forEach((plan) => {
    data[plan.id] = {
      avgDelay: faker.number.int({ min: 20, max: 60 }),
      avgStops: faker.number.int({ min: 1, max: 5 }),
      maxQueue: faker.number.int({ min: 50, max: 200 }),
    }
  })
  // Add a recommended plan for comparison
  data["recommended"] = {
    avgDelay: faker.number.int({ min: 15, max: 40 }),
    avgStops: faker.number.int({ min: 0, max: 3 }),
    maxQueue: faker.number.int({ min: 30, max: 150 }),
  }
  return data
}

const generateDetailedData = (planId: string) => {
  return [
    {
      approach: "东进口",
      phase: "左转",
      volume: faker.number.int({ min: 100, max: 500 }),
      delay: faker.number.int({ min: 10, max: 50 }),
    },
    {
      approach: "东进口",
      phase: "直行",
      volume: faker.number.int({ min: 500, max: 1200 }),
      delay: faker.number.int({ min: 20, max: 60 }),
    },
    {
      approach: "西进口",
      phase: "左转",
      volume: faker.number.int({ min: 80, max: 400 }),
      delay: faker.number.int({ min: 15, max: 45 }),
    },
    {
      approach: "西进口",
      phase: "直行",
      volume: faker.number.int({ min: 600, max: 1100 }),
      delay: faker.number.int({ min: 25, max: 65 }),
    },
    {
      approach: "南进口",
      phase: "直行",
      volume: faker.number.int({ min: 400, max: 900 }),
      delay: faker.number.int({ min: 20, max: 55 }),
    },
    {
      approach: "北进口",
      phase: "直行",
      volume: faker.number.int({ min: 450, max: 950 }),
      delay: faker.number.int({ min: 22, max: 58 }),
    },
  ]
}

// Components
const IntersectionPlanManager = ({
  intersections,
  selectedIntersection,
  setSelectedIntersection,
  selectedPlan,
  setSelectedPlan,
}) => {
  const [searchTerm, setSearchTerm] = useState("")
  const [region, setRegion] = useState("all")

  const filteredIntersections = intersections
    .filter((i) => region === "all" || i.region === region)
    .filter((i) => i.name.toLowerCase().includes(searchTerm.toLowerCase()))

  const handleSelectIntersection = (intersection) => {
    setSelectedIntersection(intersection)
    setSelectedPlan(intersection.plans[0])
  }

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>交叉口配时方案管理</CardTitle>
        <CardDescription>选择区域和交叉口，管理其配时方案</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-grow flex-col gap-4 overflow-hidden">
        <div className="flex items-center gap-2">
          <Select value={region} onValueChange={setRegion}>
            <SelectTrigger>
              <SelectValue placeholder="筛选区域" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">所有区域</SelectItem>
              <SelectItem value="核心区">核心区</SelectItem>
              <SelectItem value="商业区">商业区</SelectItem>
              <SelectItem value="工业区">工业区</SelectItem>
              <SelectItem value="住宅区">住宅区</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative flex-grow">
            <Search className="text-muted-foreground absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2" />
            <Input
              placeholder="搜索交叉口名称..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <p className="text-muted-foreground text-sm font-medium">交叉口列表</p>
        <ScrollArea className="flex-grow rounded-md border">
          <div className="p-2">
            {filteredIntersections.length > 0 ? (
              filteredIntersections.map((intersection) => (
                <Button
                  key={intersection.id}
                  variant={
                    selectedIntersection?.id === intersection.id
                      ? "secondary"
                      : "ghost"
                  }
                  className="mb-1 w-full justify-start"
                  onClick={() => handleSelectIntersection(intersection)}
                >
                  {intersection.name}
                </Button>
              ))
            ) : (
              <div className="text-muted-foreground p-4 text-center text-sm">
                无匹配的交叉口
              </div>
            )}
          </div>
        </ScrollArea>
        {selectedIntersection && (
          <div className="mt-4">
            <p className="text-muted-foreground mb-2 text-sm font-medium">
              {selectedIntersection.name} - 方案列表
            </p>
            <div className="flex flex-col gap-2">
              {selectedIntersection.plans.map((plan) => (
                <Button
                  key={plan.id}
                  variant={selectedPlan?.id === plan.id ? "default" : "outline"}
                  onClick={() => setSelectedPlan(plan)}
                >
                  {plan.name}
                </Button>
              ))}
            </div>
            <div className="mt-4 flex justify-between">
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    新建方案
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>新建配时方案</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <Label htmlFor="plan-name">方案名称</Label>
                    <Input
                      id="plan-name"
                      defaultValue={`新方案 ${selectedIntersection.plans.length + 1}`}
                    />
                  </div>
                  <DialogFooter>
                    <Button onClick={() => toast.success("方案已创建")}>
                      创建
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" disabled={!selectedPlan}>
                    <Edit className="mr-2 h-4 w-4" />
                    重命名
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>重命名方案</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <Label htmlFor="plan-name-rename">新名称</Label>
                    <Input
                      id="plan-name-rename"
                      defaultValue={selectedPlan?.name}
                    />
                  </div>
                  <DialogFooter>
                    <Button onClick={() => toast.info("方案已重命名")}>
                      保存
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={!selectedPlan}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    删除方案
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>确认删除？</AlertDialogTitle>
                    <AlertDialogDescription>
                      此操作无法撤销。这将永久删除配时方案 “{selectedPlan?.name}
                      ”。
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>取消</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => toast.error("方案已删除")}
                    >
                      删除
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

const OptimizationConfigurator = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>优化参数配置</CardTitle>
        <CardDescription>配置算法参数以生成推荐方案</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="opt-target">优化目标</Label>
          <Select defaultValue="capacity">
            <SelectTrigger id="opt-target">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="capacity">通行能力最大化</SelectItem>
              <SelectItem value="delay">平均延误最小</SelectItem>
              <SelectItem value="stops">停车次数最少</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="min-green">最小绿灯时间 (秒)</Label>
          <Input id="min-green" type="number" defaultValue="7" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="max-cycle">最大周期时长 (秒)</Label>
          <Input id="max-cycle" type="number" defaultValue="180" />
        </div>
        <div className="grid gap-2">
          <Label>主要进口道流量 (pcu/h)</Label>
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="东进口" type="number" defaultValue="1200" />
            <Input placeholder="西进口" type="number" defaultValue="1150" />
            <Input placeholder="南进口" type="number" defaultValue="900" />
            <Input placeholder="北进口" type="number" defaultValue="950" />
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button
          onClick={() => toast.info("正在开始优化...", { duration: 3000 })}
        >
          开始优化
        </Button>
        <Button
          variant="secondary"
          onClick={() => toast.success("推荐方案已应用")}
        >
          应用推荐方案
        </Button>
      </CardFooter>
    </Card>
  )
}

const SimulationResultAnalyzer = ({ selectedPlan }) => {
  if (!selectedPlan) {
    return (
      <Card className="flex h-full items-center justify-center">
        <CardContent>
          <p className="text-muted-foreground">
            请先选择一个配时方案以查看分析结果
          </p>
        </CardContent>
      </Card>
    )
  }

  const kpiData = generateKpiData([selectedPlan])
  const detailedData = generateDetailedData(selectedPlan.id)
  const chartData = [
    {
      name: "平均延误 (s)",
      当前方案: kpiData[selectedPlan.id].avgDelay,
      推荐方案: kpiData.recommended.avgDelay,
    },
    {
      name: "平均停车次数",
      当前方案: kpiData[selectedPlan.id].avgStops,
      推荐方案: kpiData.recommended.avgStops,
    },
    {
      name: "最大排队长度 (m)",
      当前方案: kpiData[selectedPlan.id].maxQueue,
      推荐方案: kpiData.recommended.maxQueue,
    },
  ]

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>仿真结果分析</CardTitle>
        <CardDescription>对比当前方案与推荐方案的各项指标</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-grow flex-col gap-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">平均延误</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {kpiData[selectedPlan.id].avgDelay}s
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">平均停车</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {kpiData[selectedPlan.id].avgStops}次
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">最大排队</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {kpiData[selectedPlan.id].maxQueue}m
              </p>
            </CardContent>
          </Card>
        </div>
        <div>
          <h4 className="text-md mb-2 font-medium">方案对比图</h4>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="当前方案" fill="#8884d8" />
              <Bar dataKey="推荐方案" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div>
          <h4 className="text-md mb-2 font-medium">详细数据</h4>
          <ScrollArea className="h-[200px] rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>进口方向</TableHead>
                  <TableHead>相位</TableHead>
                  <TableHead className="text-right">流量</TableHead>
                  <TableHead className="text-right">延误(s)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {detailedData.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell>{row.approach}</TableCell>
                    <TableCell>{row.phase}</TableCell>
                    <TableCell className="text-right">{row.volume}</TableCell>
                    <TableCell className="text-right">{row.delay}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          variant="outline"
          className="w-full"
          onClick={() => toast("报告导出功能正在开发中")}
        >
          <FileDown className="mr-2 h-4 w-4" />
          导出报告
        </Button>
      </CardFooter>
    </Card>
  )
}

export default function Page() {
  const [intersections, setIntersections] = useState(intersectionsData)
  const [selectedIntersection, setSelectedIntersection] = useState(
    intersections[0],
  )
  const [selectedPlan, setSelectedPlan] = useState(intersections[0].plans[0])

  return (
    <div className="bg-background text-foreground flex h-screen w-full flex-col gap-4 p-4">
      <header className="flex items-center justify-between border-b pb-2">
        <h1 className="text-2xl font-bold">智能交通信号控制平台</h1>
        <p className="text-muted-foreground text-sm">
          路口: {selectedIntersection?.name || "N/A"} | 方案:{" "}
          {selectedPlan?.name || "N/A"}
        </p>
      </header>
      <main className="grid flex-grow grid-cols-1 gap-4 overflow-hidden lg:grid-cols-[minmax(350px,25%)_1fr_minmax(400px,30%)]">
        <div className="flex h-full flex-col overflow-hidden">
          <IntersectionPlanManager
            intersections={intersections}
            selectedIntersection={selectedIntersection}
            setSelectedIntersection={setSelectedIntersection}
            selectedPlan={selectedPlan}
            setSelectedPlan={setSelectedPlan}
          />
        </div>
        <div className="flex h-full flex-col overflow-hidden">
          <Card className="flex h-full w-full items-center justify-center">
            <TrafficSimulationMap />
          </Card>
        </div>
        <div className="flex flex-col gap-4 overflow-y-auto">
          <OptimizationConfigurator />
          <SimulationResultAnalyzer selectedPlan={selectedPlan} />
        </div>
      </main>
    </div>
  )
}
