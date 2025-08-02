"use client"

import { useState } from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import {
  Search,
  Lightbulb,
  LightbulbOff,
  TrafficCone,
  PlayCircle,
  AlertTriangle,
  ShieldCheck,
  Power,
} from "lucide-react"
import { toast, Toaster } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

type IntersectionStatus = "自动控制" | "手动控制" | "离线"
type Phase = { id: string; name: string }
type Intersection = {
  id: string
  name: string
  status: IntersectionStatus
  currentPhase: string
  phaseDuration: number
  phases: Phase[]
}
type OperationLog = {
  id: string
  time: string
  operator: string
  action: string
  result: "成功" | "失败"
}

const mockIntersections: Intersection[] = Array.from(
  { length: 15 },
  (_, i) => ({
    id: `I-${1001 + i}`,
    name: `${faker.location.street()}路口`,
    status: faker.helpers.arrayElement<IntersectionStatus>([
      "自动控制",
      "手动控制",
      "离线",
    ]),
    currentPhase: "东西向直行",
    phaseDuration: faker.number.int({ min: 30, max: 90 }),
    phases: [
      { id: "p1", name: "东西向直行" },
      { id: "p2", name: "南北向直行" },
      { id: "p3", name: "东西向左转" },
      { id: "p4", name: "南北向左转" },
      { id: "p5", name: "行人通行" },
    ],
  }),
)

const mockOperationLogs: OperationLog[] = Array.from({ length: 20 }, () => ({
  id: faker.string.uuid(),
  time: faker.date.recent({ days: 1 }).toLocaleString("zh-CN"),
  operator: faker.person.fullName(),
  action: faker.helpers.arrayElement([
    "执行相位",
    "全红控制",
    "黄闪控制",
    "恢复自动",
  ]),
  result: faker.helpers.arrayElement<"成功" | "失败">(["成功", "失败"]),
}))

const IntersectionSelectList = ({
  intersections,
  selectedId,
  onSelect,
}: {
  intersections: Intersection[]
  selectedId: string
  onSelect: (id: string) => void
}) => {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredIntersections = intersections.filter(
    (i) =>
      i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.id.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const statusConfig: Record<
    IntersectionStatus,
    { icon: React.ElementType; color: string }
  > = {
    自动控制: { icon: Lightbulb, color: "text-green-500" },
    手动控制: { icon: TrafficCone, color: "text-yellow-500" },
    离线: { icon: LightbulbOff, color: "text-gray-400" },
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>路口列表</CardTitle>
        <div className="relative mt-2">
          <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
          <Input
            placeholder="搜索路口名称或编号..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[calc(100vh-220px)]">
          {filteredIntersections.length > 0 ? (
            <div className="space-y-2">
              {filteredIntersections.map((intersection) => {
                const { icon: Icon, color } = statusConfig[intersection.status]
                return (
                  <div
                    key={intersection.id}
                    onClick={() => onSelect(intersection.id)}
                    className={cn(
                      "hover:bg-muted flex cursor-pointer items-center justify-between rounded-md border p-3 transition-colors",
                      selectedId === intersection.id && "bg-muted",
                    )}
                  >
                    <div>
                      <p className="font-semibold">{intersection.name}</p>
                      <p className="text-muted-foreground text-sm">
                        {intersection.id}
                      </p>
                    </div>
                    <Icon className={cn("h-5 w-5", color)} />
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-muted-foreground text-center">
              未找到匹配的路口
            </p>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

const IntersectionStatusView = ({
  intersection,
}: {
  intersection: Intersection | undefined
}) => {
  if (!intersection) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>路口状态</CardTitle>
        </CardHeader>
        <CardContent className="flex h-48 items-center justify-center">
          <p className="text-muted-foreground">请先选择一个路口</p>
        </CardContent>
      </Card>
    )
  }

  const statusBadgeVariant: Record<
    IntersectionStatus,
    "default" | "secondary" | "destructive"
  > = {
    自动控制: "default",
    手动控制: "secondary",
    离线: "destructive",
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{intersection.name}</CardTitle>
            <CardDescription>{intersection.id}</CardDescription>
          </div>
          <Badge variant={statusBadgeVariant[intersection.status]}>
            {intersection.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="bg-muted flex items-center justify-around rounded-lg p-4">
          <div className="text-center">
            <p className="text-muted-foreground text-sm">当前相位</p>
            <p className="text-lg font-bold">{intersection.currentPhase}</p>
          </div>
          <div className="text-center">
            <p className="text-muted-foreground text-sm">持续时间</p>
            <p className="text-lg font-bold">{intersection.phaseDuration} 秒</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const SignalPhaseControlPanel = ({
  intersection,
}: {
  intersection: Intersection | undefined
}) => {
  const handleAction = (title: string, description: string) => {
    toast.success(title, { description })
  }

  if (!intersection) return null

  const specialActions = [
    {
      label: "全红控制",
      icon: AlertTriangle,
      variant: "destructive",
      description: `确认要对 ${intersection.name} 执行全红控制吗？所有方向信号灯将变为红灯。`,
    },
    {
      label: "黄闪控制",
      icon: AlertTriangle,
      variant: "destructive",
      description: `确认要对 ${intersection.name} 执行黄闪控制吗？路口将进入黄闪警示状态。`,
    },
    {
      label: "恢复自动控制",
      icon: ShieldCheck,
      variant: "default",
      description: `确认要将 ${intersection.name} 恢复到自动控制模式吗？`,
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>信号相位手动控制</CardTitle>
        <CardDescription>直接干预路口信号灯，请谨慎操作。</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="mb-2 font-semibold">相位方案</h4>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
            {intersection.phases.map((phase) => (
              <Button
                key={phase.id}
                variant="outline"
                onClick={() =>
                  handleAction(
                    "相位已执行",
                    `${intersection.name} 已切换到 ${phase.name}`,
                  )
                }
              >
                <PlayCircle className="mr-2 h-4 w-4" />
                {phase.name}
              </Button>
            ))}
          </div>
        </div>
        <div>
          <h4 className="mb-2 font-semibold">特殊指令</h4>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {specialActions.map((action) => (
              <AlertDialog key={action.label}>
                <AlertDialogTrigger asChild>
                  <Button variant={action.variant as any}>
                    <action.icon className="mr-2 h-4 w-4" />
                    {action.label}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>操作确认</AlertDialogTitle>
                    <AlertDialogDescription>
                      {action.description}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>取消</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() =>
                        handleAction(
                          action.label,
                          `${intersection.name} 操作成功`,
                        )
                      }
                    >
                      确认
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const OperationLogTable = ({ logs }: { logs: OperationLog[] }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>操作日志</CardTitle>
        <CardDescription>最近的手动干预操作记录。</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>时间</TableHead>
                <TableHead>操作员</TableHead>
                <TableHead>操作类型</TableHead>
                <TableHead>结果</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length > 0 ? (
                logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{log.time}</TableCell>
                    <TableCell>{log.operator}</TableCell>
                    <TableCell>{log.action}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          log.result === "成功" ? "default" : "destructive"
                        }
                      >
                        {log.result}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    暂无操作日志
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

export default function Page() {
  const [selectedId, setSelectedId] = useState<string>(mockIntersections[0].id)
  const selectedIntersection = mockIntersections.find(
    (i) => i.id === selectedId,
  )

  return (
    <>
      <Toaster richColors position="top-right" />
      <div className="grid h-full grid-cols-1 gap-4 p-4 md:grid-cols-3 lg:grid-cols-4">
        <div className="md:col-span-1 lg:col-span-1">
          <IntersectionSelectList
            intersections={mockIntersections}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </div>
        <div className="flex flex-col gap-4 md:col-span-2 lg:col-span-3">
          <IntersectionStatusView intersection={selectedIntersection} />
          <SignalPhaseControlPanel intersection={selectedIntersection} />
          <OperationLogTable logs={mockOperationLogs} />
        </div>
      </div>
    </>
  )
}
