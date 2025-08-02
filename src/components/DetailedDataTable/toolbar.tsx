"use client"

import { useRef } from "react"
import type { Table } from "@tanstack/react-table"
import { noop } from "es-toolkit"
import {
  DownloadIcon,
  Columns3Icon,
  CircleXIcon,
  SearchIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import type { Item } from "./data"

const columnDisplayNames: Record<string, string> = {
  intersectionName: "路口名称",
  date: "日期",
  timeSlice: "时间片",
  throughput: "通行量 (辆)",
  delayDuration: "延误时长 (秒)",
  stopRate: "停车率 (%)",
  averageSpeed: "平均速度 (km/h)",
  select: "选择",
}

export default function Toolbar({ table }: { table: Table<Item> }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const nameFilterValue =
    (table.getColumn("intersectionName")?.getFilterValue() as string) ?? ""

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="relative">
          <Input
            ref={inputRef}
            className={cn(
              "peer h-9 min-w-60 ps-9",
              Boolean(nameFilterValue) && "pe-9",
            )}
            placeholder="按路口名称筛选..."
            value={nameFilterValue}
            onChange={(event) =>
              table
                .getColumn("intersectionName")
                ?.setFilterValue(event.target.value)
            }
            type="text"
          />
          <div className="text-muted-foreground/80 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 peer-disabled:opacity-50">
            <SearchIcon size={16} aria-hidden="true" />
          </div>
          {Boolean(nameFilterValue) && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md"
              aria-label="清除筛选"
              onClick={() => {
                table.getColumn("intersectionName")?.setFilterValue("")
                if (inputRef.current) {
                  inputRef.current.focus()
                }
              }}
            >
              <CircleXIcon size={16} aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-9">
              <Columns3Icon
                className="-ms-1 me-1.5 opacity-60"
                size={16}
                aria-hidden="true"
              />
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
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                    onSelect={(event) => event.preventDefault()}
                  >
                    {columnDisplayNames[column.id] ?? column.id}
                  </DropdownMenuCheckboxItem>
                )
              })}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button className="h-9" variant="outline" onClick={noop}>
          <DownloadIcon
            className="-ms-1 me-1.5 opacity-60"
            size={16}
            aria-hidden="true"
          />
          导出
        </Button>
      </div>
    </div>
  )
}
