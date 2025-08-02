"use client"

import { useRef } from "react"
import type { Table } from "@tanstack/react-table"
import {
  Columns3Icon,
  DownloadIcon,
  ListFilterIcon,
  RefreshCwIcon,
  CircleXIcon,
  CalendarIcon,
} from "lucide-react"
import { noop } from "es-toolkit"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { Item } from "./data"

interface OperationLogToolbarProps {
  table: Table<Item>
}

export default function OperationLogToolbar({
  table,
}: OperationLogToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const descriptionFilter =
    (table.getColumn("description")?.getFilterValue() as string) ?? ""

  const handleDescriptionFilterChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    table.getColumn("description")?.setFilterValue(event.target.value)
  }

  const clearDescriptionFilter = () => {
    table.getColumn("description")?.setFilterValue("")
    inputRef.current?.focus()
  }

  const timestampFilter = (table.getColumn("timestamp")?.getFilterValue() as [
    string,
    string,
  ]) ?? ["", ""]
  const [startDate, endDate] = timestampFilter

  const handleDateChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "start" | "end",
  ) => {
    const newFilter: [string, string] = [...timestampFilter]
    newFilter[type === "start" ? 0 : 1] = e.target.value
    if (newFilter[0] || newFilter[1]) {
      table.getColumn("timestamp")?.setFilterValue(newFilter)
    } else {
      table.getColumn("timestamp")?.setFilterValue(undefined)
    }
  }

  const clearDateFilter = () => {
    table.getColumn("timestamp")?.setFilterValue(undefined)
  }

  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="flex flex-1 items-center gap-2">
        <div className="relative">
          <ListFilterIcon
            className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2"
            size={16}
          />
          <Input
            ref={inputRef}
            placeholder="筛选动作描述..."
            value={descriptionFilter}
            onChange={handleDescriptionFilterChange}
            className={cn("h-9 w-[250px] pl-9", descriptionFilter && "pr-9")}
          />
          {descriptionFilter && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-1/2 right-0 h-full -translate-y-1/2 px-3"
              onClick={clearDescriptionFilter}
            >
              <CircleXIcon size={16} />
            </Button>
          )}
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-9 gap-1">
              <CalendarIcon size={16} />
              <span>按日期筛选</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-4" align="start">
            <div className="grid gap-4">
              <div className="space-y-2">
                <h4 className="leading-none font-medium">日期范围</h4>
                <p className="text-muted-foreground text-sm">
                  筛选指定日期范围内的日志。
                </p>
              </div>
              <div className="grid gap-2">
                <div className="grid grid-cols-3 items-center gap-4">
                  <Label htmlFor="start-date">开始</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => handleDateChange(e, "start")}
                    className="col-span-2 h-8"
                  />
                </div>
                <div className="grid grid-cols-3 items-center gap-4">
                  <Label htmlFor="end-date">结束</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => handleDateChange(e, "end")}
                    className="col-span-2 h-8"
                  />
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearDateFilter}
                disabled={!startDate && !endDate}
              >
                清除
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" className="h-9" onClick={noop}>
          <RefreshCwIcon className="mr-2 h-4 w-4" />
          刷新
        </Button>
        <Button variant="outline" size="sm" className="h-9" onClick={noop}>
          <DownloadIcon className="mr-2 h-4 w-4" />
          导出
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-9">
              <Columns3Icon className="mr-2 h-4 w-4" />
              视图
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>切换列</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                const columnMap: Record<string, string> = {
                  timestamp: "操作时间",
                  operator: "操作员",
                  description: "动作描述",
                }
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(Boolean(value))
                    }
                  >
                    {columnMap[column.id] ?? column.id}
                  </DropdownMenuCheckboxItem>
                )
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
