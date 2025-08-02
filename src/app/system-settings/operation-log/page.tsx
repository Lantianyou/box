"use client"

import { useState } from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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

type OperationLog = {
  id: string
  module: string
  operationType: string
  operatorName: string
  operatorIp: string
  operatorLocation: string
  operationTime: Date
  status: "正常" | "异常"
}

const modules = [
  "用户管理",
  "角色管理",
  "菜单管理",
  "部门管理",
  "岗位管理",
  "字典管理",
  "参数设置",
  "通知公告",
  "操作日志",
  "登录日志",
]
const operationTypes = [
  "新增",
  "修改",
  "删除",
  "授权",
  "导出",
  "导入",
  "强退",
  "生成代码",
  "清空数据",
]

const mockLogs: OperationLog[] = Array.from({ length: 50 }, (_, i) => ({
  id: (10001 + i).toString(),
  module: faker.helpers.arrayElement(modules),
  operationType: faker.helpers.arrayElement(operationTypes),
  operatorName: faker.person.fullName(),
  operatorIp: faker.internet.ip(),
  operatorLocation: faker.location.city(),
  operationTime: faker.date.recent({ days: 30 }),
  status: faker.helpers.arrayElement<"正常" | "异常">(["正常", "异常"]),
}))

const OperationLogFilter = ({
  onFilter,
  onReset,
  modules,
  types,
}: {
  onFilter: (filters: any) => void
  onReset: () => void
  modules: string[]
  types: string[]
}) => {
  const [operatorName, setOperatorName] = useState("")
  const [selectedModule, setSelectedModule] = useState("")
  const [selectedType, setSelectedType] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const handleReset = () => {
    setOperatorName("")
    setSelectedModule("")
    setSelectedType("")
    setStartDate("")
    setEndDate("")
    onReset()
  }

  const handleSearch = () => {
    onFilter({
      operatorName,
      module: selectedModule,
      type: selectedType,
      startDate,
      endDate,
    })
  }

  return (
    <div className="bg-card rounded-lg border p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        <Input
          placeholder="操作人"
          value={operatorName}
          onChange={(e) => setOperatorName(e.target.value)}
        />
        <Select value={selectedModule} onValueChange={setSelectedModule}>
          <SelectTrigger>
            <SelectValue placeholder="系统模块" />
          </SelectTrigger>
          <SelectContent>
            {modules.map((mod) => (
              <SelectItem key={mod} value={mod}>
                {mod}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger>
            <SelectValue placeholder="操作类型" />
          </SelectTrigger>
          <SelectContent>
            {types.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full"
          />
          <span className="mx-2">-</span>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="flex gap-2">
          <Button onClick={handleSearch} className="w-full sm:w-auto">
            查询
          </Button>
          <Button
            variant="outline"
            onClick={handleReset}
            className="w-full sm:w-auto"
          >
            重置
          </Button>
        </div>
      </div>
    </div>
  )
}

const OperationLogTable = ({ logs }: { logs: OperationLog[] }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>操作日志列表</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>日志编号</TableHead>
              <TableHead>系统模块</TableHead>
              <TableHead>操作类型</TableHead>
              <TableHead>操作人</TableHead>
              <TableHead>操作地址</TableHead>
              <TableHead>操作时间</TableHead>
              <TableHead>操作状态</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.length > 0 ? (
              logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>{log.id}</TableCell>
                  <TableCell>{log.module}</TableCell>
                  <TableCell>{log.operationType}</TableCell>
                  <TableCell>{log.operatorName}</TableCell>
                  <TableCell>{`${log.operatorLocation} (${log.operatorIp})`}</TableCell>
                  <TableCell>
                    {format(log.operationTime, "yyyy-MM-dd HH:mm:ss")}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        log.status === "正常" ? "default" : "destructive"
                      }
                    >
                      {log.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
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
  const [logs] = useState<OperationLog[]>(mockLogs)
  const [filteredLogs, setFilteredLogs] = useState<OperationLog[]>(mockLogs)

  const uniqueModules = [...new Set(logs.map((log) => log.module))]
  const uniqueTypes = [...new Set(logs.map((log) => log.operationType))]

  const handleFilter = (filters: {
    operatorName: string
    module: string
    type: string
    startDate: string
    endDate: string
  }) => {
    let tempLogs = [...logs]

    if (filters.operatorName) {
      tempLogs = tempLogs.filter((log) =>
        log.operatorName.includes(filters.operatorName),
      )
    }
    if (filters.module) {
      tempLogs = tempLogs.filter((log) => log.module === filters.module)
    }
    if (filters.type) {
      tempLogs = tempLogs.filter((log) => log.operationType === filters.type)
    }
    if (filters.startDate) {
      const start = new Date(filters.startDate)
      start.setHours(0, 0, 0, 0)
      tempLogs = tempLogs.filter((log) => log.operationTime >= start)
    }
    if (filters.endDate) {
      const end = new Date(filters.endDate)
      end.setHours(23, 59, 59, 999)
      tempLogs = tempLogs.filter((log) => log.operationTime <= end)
    }

    setFilteredLogs(tempLogs)
  }

  const handleReset = () => {
    setFilteredLogs(logs)
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <OperationLogFilter
        onFilter={handleFilter}
        onReset={handleReset}
        modules={uniqueModules}
        types={uniqueTypes}
      />
      <OperationLogTable logs={filteredLogs} />
    </div>
  )
}
