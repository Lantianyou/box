"use client"

import React, { useState } from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import { format } from "date-fns"
import {
  MoreHorizontal,
  Search,
  Calendar,
  ListFilter,
  PlusCircle,
} from "lucide-react"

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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type SolutionStatus = "draft" | "pending" | "published" | "archived"

export type Solution = {
  id: string
  name: string
  intersection: string
  status: SolutionStatus
  creator: string
  createdAt: Date
  version: string
}

const solutions: Solution[] = Array.from({ length: 95 }, () => ({
  id: faker.string.uuid(),
  name: `配时方案-${faker.number.int({ min: 1000, max: 9999 })}`,
  intersection: `${faker.location.streetName()}${faker.helpers.arrayElement(["路", "街", "大道"])}路口`,
  status: faker.helpers.arrayElement<SolutionStatus>([
    "draft",
    "pending",
    "published",
    "archived",
  ]),
  creator: faker.person.fullName(),
  createdAt: faker.date.past({ years: 1 }),
  version: `v${faker.number.int({ min: 1, max: 5 })}.${faker.number.int({ min: 0, max: 9 })}`,
}))

const statusMap: {
  [key in SolutionStatus]: { text: string; className: string }
} = {
  draft: {
    text: "草稿",
    className: "bg-gray-100 text-gray-800 hover:bg-gray-200",
  },
  pending: {
    text: "待审核",
    className: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200",
  },
  published: {
    text: "已发布",
    className: "bg-green-100 text-green-800 hover:bg-green-200",
  },
  archived: {
    text: "已归档",
    className: "bg-blue-100 text-blue-800 hover:bg-blue-200",
  },
}

const SolutionFilterBar = ({ filters, onFiltersChange, onReset, onNew }) => {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-2">
      <div className="relative flex-1">
        <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
        <Input
          placeholder="搜索方案名称或应用路口"
          className="pl-8"
          value={filters.keyword}
          onChange={(e) =>
            onFiltersChange({ ...filters, keyword: e.target.value })
          }
        />
      </div>
      <Select
        value={filters.status}
        onValueChange={(value) =>
          onFiltersChange({ ...filters, status: value })
        }
      >
        <SelectTrigger className="w-full md:w-[180px]">
          <SelectValue placeholder="方案状态" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">全部状态</SelectItem>
          <SelectItem value="draft">草稿</SelectItem>
          <SelectItem value="pending">待审核</SelectItem>
          <SelectItem value="published">已发布</SelectItem>
          <SelectItem value="archived">已归档</SelectItem>
        </SelectContent>
      </Select>
      <div className="flex items-center gap-2">
        <Input
          type="date"
          value={filters.startDate}
          onChange={(e) =>
            onFiltersChange({ ...filters, startDate: e.target.value })
          }
        />
        <span className="text-muted-foreground">-</span>
        <Input
          type="date"
          value={filters.endDate}
          onChange={(e) =>
            onFiltersChange({ ...filters, endDate: e.target.value })
          }
        />
      </div>
      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={onReset}
          className="w-full md:w-auto"
        >
          重置
        </Button>
        <Button onClick={onNew} className="w-full md:w-auto">
          <PlusCircle className="mr-2 h-4 w-4" />
          新建方案
        </Button>
      </div>
    </div>
  )
}

const PaginationControl = ({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  onItemsPerPageChange,
  totalItems,
}) => {
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1
  const endItem = Math.min(currentPage * itemsPerPage, totalItems)

  return (
    <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between">
      <div className="text-muted-foreground text-sm">
        显示 {startItem} - {endItem} 条，共 {totalItems} 条
      </div>
      <div className="flex items-center space-x-2">
        <Select
          value={String(itemsPerPage)}
          onValueChange={(val) => onItemsPerPageChange(Number(val))}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="10">10 条/页</SelectItem>
            <SelectItem value="20">20 条/页</SelectItem>
            <SelectItem value="50">50 条/页</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
        >
          上一页
        </Button>
        <span className="text-sm">
          第 {currentPage} / {totalPages > 0 ? totalPages : 1} 页
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
        >
          下一页
        </Button>
      </div>
    </div>
  )
}

export default function SignalSchemeManagementPage() {
  const [filters, setFilters] = useState({
    keyword: "",
    status: "all",
    startDate: "",
    endDate: "",
  })
  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 10,
  })

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters)
    setPagination({ ...pagination, currentPage: 1 })
  }

  const handleReset = () => {
    setFilters({ keyword: "", status: "all", startDate: "", endDate: "" })
    setPagination({ ...pagination, currentPage: 1 })
  }

  const handlePageChange = (page) => {
    if (page > 0 && page <= totalPages) {
      setPagination({ ...pagination, currentPage: page })
    }
  }

  const handleItemsPerPageChange = (items) => {
    setPagination({ currentPage: 1, itemsPerPage: items })
  }

  const filteredSolutions = solutions.filter((solution) => {
    const keywordMatch =
      filters.keyword === "" ||
      solution.name.toLowerCase().includes(filters.keyword.toLowerCase()) ||
      solution.intersection
        .toLowerCase()
        .includes(filters.keyword.toLowerCase())
    const statusMatch =
      filters.status === "all" || solution.status === filters.status
    const startDateMatch =
      !filters.startDate ||
      new Date(solution.createdAt) >= new Date(filters.startDate)
    const endDateMatch =
      !filters.endDate ||
      new Date(solution.createdAt) <= new Date(filters.endDate)
    return keywordMatch && statusMatch && startDateMatch && endDateMatch
  })

  const totalPages = Math.ceil(
    filteredSolutions.length / pagination.itemsPerPage,
  )
  const paginatedSolutions = filteredSolutions.slice(
    (pagination.currentPage - 1) * pagination.itemsPerPage,
    pagination.currentPage * pagination.itemsPerPage,
  )

  return (
    <div className="flex h-full flex-col gap-6 p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>方案筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <SolutionFilterBar
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onReset={handleReset}
            onNew={() => {}}
          />
        </CardContent>
      </Card>

      <Card className="flex flex-grow flex-col">
        <CardHeader>
          <CardTitle>方案列表</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-grow flex-col">
          <div className="flex-grow rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>方案名称</TableHead>
                  <TableHead>应用路口</TableHead>
                  <TableHead>版本号</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>创建人</TableHead>
                  <TableHead>创建日期</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedSolutions.length > 0 ? (
                  paginatedSolutions.map((solution) => (
                    <TableRow key={solution.id}>
                      <TableCell className="font-medium">
                        {solution.name}
                      </TableCell>
                      <TableCell>{solution.intersection}</TableCell>
                      <TableCell>{solution.version}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={statusMap[solution.status].className}
                        >
                          {statusMap[solution.status].text}
                        </Badge>
                      </TableCell>
                      <TableCell>{solution.creator}</TableCell>
                      <TableCell>
                        {format(solution.createdAt, "yyyy-MM-dd")}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">打开菜单</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>操作</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => {}}>
                              编辑
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {}}>
                              发布
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {}}>
                              归档
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-500 hover:bg-red-50 hover:text-red-500">
                              删除
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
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
          </div>
        </CardContent>
      </Card>

      <PaginationControl
        currentPage={pagination.currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        itemsPerPage={pagination.itemsPerPage}
        onItemsPerPageChange={handleItemsPerPageChange}
        totalItems={filteredSolutions.length}
      />
    </div>
  )
}
