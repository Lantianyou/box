"use client"

import { fakerZH_CN as faker } from "@faker-js/faker"
import { format } from "date-fns"
import { Download, RefreshCw, Search, SlidersHorizontal } from "lucide-react"
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog"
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

type LogStatus = "成功" | "失败" | "执行中"
type DispatchType = "手动控制" | "方案下发" | "应急模式"

interface Log {
  id: string
  intersectionName: string
  dispatchType: DispatchType
  operator: string
  timestamp: Date
  result: LogStatus
  deviceBefore: string
  deviceAfter: string
  command: string
  remarks: string
}

const mockLogs: Log[] = Array.from({ length: 20 }, () => ({
  id: faker.string.uuid(),
  intersectionName: `${faker.location.street()}${faker.number.int({ min: 1, max: 100 })}号路口`,
  dispatchType: faker.helpers.arrayElement<DispatchType>([
    "手动控制",
    "方案下发",
    "应急模式",
  ]),
  operator: faker.person.fullName(),
  timestamp: faker.date.recent({ days: 30 }),
  result: faker.helpers.arrayElement<LogStatus>(["成功", "失败", "执行中"]),
  deviceBefore: `信号机状态: ${faker.helpers.arrayElement(["正常", "离线"])}`,
  deviceAfter: `信号机状态: ${faker.helpers.arrayElement(["正常", "故障"])}`,
  command: `设置相位: ${faker.number.int({ min: 1, max: 8 })}`,
  remarks: faker.helpers.arrayElement(["", "网络波动导致延迟", "设备无响应"]),
}))

const LogFilterPanel = ({ onQuery, onReset }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <SlidersHorizontal className="mr-2 h-5 w-5" />
          筛选日志
        </CardTitle>
        <CardDescription>通过关键字、日期、类型和结果进行筛选</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="keyword">关键字</Label>
          <Input id="keyword" placeholder="路口名称、操作人" />
        </div>
        <div className="space-y-2">
          <Label>操作日期</Label>
          <div className="flex items-center gap-2">
            <Input type="date" />
            <span>-</span>
            <Input type="date" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="dispatchType">调度类型</Label>
          <Select>
            <SelectTrigger id="dispatchType">
              <SelectValue placeholder="全部类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="manual">手动控制</SelectItem>
              <SelectItem value="plan">方案下发</SelectItem>
              <SelectItem value="emergency">应急模式</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="executionResult">执行结果</Label>
          <Select>
            <SelectTrigger id="executionResult">
              <SelectValue placeholder="全部结果" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部结果</SelectItem>
              <SelectItem value="success">成功</SelectItem>
              <SelectItem value="failure">失败</SelectItem>
              <SelectItem value="in_progress">执行中</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline" onClick={onReset}>
          重置
        </Button>
        <Button onClick={onQuery}>
          <Search className="mr-2 h-4 w-4" />
          查询
        </Button>
      </CardFooter>
    </Card>
  )
}

const LogActionBar = ({ onRefresh, onExport }) => {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button variant="outline" onClick={onRefresh}>
        <RefreshCw className="mr-2 h-4 w-4" />
        刷新
      </Button>
      <Button variant="outline" onClick={onExport}>
        <Download className="mr-2 h-4 w-4" />
        导出
      </Button>
    </div>
  )
}

const DispatchLogTable = ({ logs, onViewDetails }) => {
  const getStatusVariant = (status: LogStatus) => {
    switch (status) {
      case "成功":
        return "success"
      case "失败":
        return "destructive"
      case "执行中":
        return "secondary"
      default:
        return "default"
    }
  }

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>日志ID</TableHead>
            <TableHead>路口名称</TableHead>
            <TableHead>操作类型</TableHead>
            <TableHead>操作人</TableHead>
            <TableHead>操作时间</TableHead>
            <TableHead>结果</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center">
                暂无数据
              </TableCell>
            </TableRow>
          ) : (
            logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="font-mono text-xs">
                  {log.id.substring(0, 8)}...
                </TableCell>
                <TableCell>{log.intersectionName}</TableCell>
                <TableCell>{log.dispatchType}</TableCell>
                <TableCell>{log.operator}</TableCell>
                <TableCell>
                  {format(log.timestamp, "yyyy-MM-dd HH:mm:ss")}
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(log.result)}>
                    {log.result}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => onViewDetails(log)}
                  >
                    查看
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Card>
  )
}

const LogDetailModal = ({ log, isOpen, onOpenChange }) => {
  if (!log) return null

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>日志详情</DialogTitle>
          <DialogDescription>日志ID: {log.id}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 text-sm">
          <div className="grid grid-cols-[100px_1fr] items-center gap-4">
            <Label>路口名称</Label>
            <span>{log.intersectionName}</span>
          </div>
          <div className="grid grid-cols-[100px_1fr] items-center gap-4">
            <Label>操作时间</Label>
            <span>{format(log.timestamp, "yyyy-MM-dd HH:mm:ss.SSS")}</span>
          </div>
          <div className="grid grid-cols-[100px_1fr] items-center gap-4">
            <Label>操作人</Label>
            <span>{log.operator}</span>
          </div>
          <div className="grid grid-cols-[100px_1fr] items-center gap-4">
            <Label>调度类型</Label>
            <span>{log.dispatchType}</span>
          </div>
          <div className="grid grid-cols-[100px_1fr] items-center gap-4">
            <Label>执行结果</Label>
            <span>{log.result}</span>
          </div>
          <div className="grid grid-cols-[100px_1fr] items-center gap-4">
            <Label>操作前状态</Label>
            <span>{log.deviceBefore}</span>
          </div>
          <div className="grid grid-cols-[100px_1fr] items-center gap-4">
            <Label>操作后状态</Label>
            <span>{log.deviceAfter}</span>
          </div>
          <div className="grid grid-cols-[100px_1fr] items-center gap-4">
            <Label>下发指令</Label>
            <span className="bg-muted rounded-md p-2 font-mono">
              {log.command}
            </span>
          </div>
          <div className="grid grid-cols-[100px_1fr] items-start gap-4">
            <Label>备注</Label>
            <span>{log.remarks || "无"}</span>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              关闭
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function DispatchLogPage() {
  const [logs, setLogs] = React.useState(mockLogs)
  const [selectedLog, setSelectedLog] = React.useState<Log | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = React.useState(false)

  const handleViewDetails = (log: Log) => {
    setSelectedLog(log)
    setIsDetailModalOpen(true)
  }

  const handleQuery = () => {
    // In a real app, you would apply filters here.
    // For this POC, we just show a subset as an example.
    setLogs(mockLogs.slice(0, 10))
  }

  const handleReset = () => {
    setLogs(mockLogs)
  }

  const handleRefresh = () => {
    // Simulate refreshing data
    const refreshedLogs = Array.from({ length: 20 }, () => ({
      id: faker.string.uuid(),
      intersectionName: `${faker.location.street()}${faker.number.int({ min: 1, max: 100 })}号路口`,
      dispatchType: faker.helpers.arrayElement<DispatchType>([
        "手动控制",
        "方案下发",
        "应急模式",
      ]),
      operator: faker.person.fullName(),
      timestamp: faker.date.recent({ days: 1 }),
      result: faker.helpers.arrayElement<LogStatus>(["成功", "失败", "执行中"]),
      deviceBefore: `信号机状态: ${faker.helpers.arrayElement(["正常", "离线"])}`,
      deviceAfter: `信号机状态: ${faker.helpers.arrayElement(["正常", "故障"])}`,
      command: `设置相位: ${faker.number.int({ min: 1, max: 8 })}`,
      remarks: faker.helpers.arrayElement([
        "",
        "网络波动导致延迟",
        "设备无响应",
      ]),
    }))
    setLogs(refreshedLogs)
  }

  const handleExport = () => {
    // Placeholder for export functionality
    alert("导出功能待实现")
  }

  return (
    <div className="flex h-full w-full flex-col gap-6 p-4 sm:p-6 lg:flex-row">
      <div className="w-full lg:w-80 lg:flex-shrink-0 xl:w-96">
        <LogFilterPanel onQuery={handleQuery} onReset={handleReset} />
      </div>
      <div className="flex flex-1 flex-col gap-4">
        <LogActionBar onRefresh={handleRefresh} onExport={handleExport} />
        <DispatchLogTable logs={logs} onViewDetails={handleViewDetails} />
      </div>
      <LogDetailModal
        log={selectedLog}
        isOpen={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
      />
    </div>
  )
}
