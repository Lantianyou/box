"use client"

import type { Table } from "@tanstack/react-table"
import { useRef } from "react"
import {
  DownloadIcon,
  ListFilterIcon,
  CircleXIcon,
  Columns3Icon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { noop } from "es-toolkit"

import type { Item } from "./data"

const columnDisplayNameMap: Record<string, string> = {
  timestamp: "时间",
  intersectionName: "路口名称",
  metricType: "指标类型",
  value: "数值",
}

export default function Toolbar({ table }: { table: Table<Item> }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const intersectionNameFilter =
    (table.getColumn("intersectionName")?.getFilterValue() as string) ?? ""

  const metricTypeColumn = table.getColumn("metricType")
  const uniqueMetricTypes = metricTypeColumn
    ? Array.from(metricTypeColumn.getFacetedUniqueValues().keys()).sort()
    : []
  const selectedMetricTypes =
    (metricTypeColumn?.getFilterValue() as string[]) ?? []

  const handleMetricTypeChange = (checked: boolean, value: string) => {
    const currentFilter = (metricTypeColumn?.getFilterValue() as string[]) ?? []
    const newFilter = checked
      ? [...currentFilter, value]
      : currentFilter.filter((v) => v !== value)
    metricTypeColumn?.setFilterValue(newFilter.length ? newFilter : undefined)
  }

  const isFiltered = table.getState().columnFilters.length > 0

  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="flex flex-1 items-center gap-2">
        <div className="relative">
          <Input
            ref={inputRef}
            placeholder="按路口名称筛选..."
            value={intersectionNameFilter}
            onChange={(event) =>
              table
                .getColumn("intersectionName")
                ?.setFilterValue(event.target.value)
            }
            className={cn(
              "peer h-10 w-full max-w-sm ps-9",
              Boolean(intersectionNameFilter) && "pe-9",
            )}
          />
          <div className="text-muted-foreground/80 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 peer-disabled:opacity-50">
            <ListFilterIcon size={16} aria-hidden="true" />
          </div>
          {Boolean(intersectionNameFilter) && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md"
              aria-label="清除筛选"
              onClick={() => {
                table.getColumn("intersectionName")?.setFilterValue("")
                inputRef.current?.focus()
              }}
            >
              <CircleXIcon size={16} aria-hidden="true" />
            </Button>
          )}
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-10 gap-1">
              <span>指标类型</span>
              {selectedMetricTypes.length > 0 && (
                <span className="bg-primary text-primary-foreground -me-1 ml-2 flex h-5 items-center justify-center rounded-full px-2 text-xs font-semibold">
                  {selectedMetricTypes.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto min-w-48 p-3" align="start">
            <div className="space-y-2">
              <p className="text-muted-foreground text-xs font-medium">
                按指标类型筛选
              </p>
              <div className="space-y-2">
                {uniqueMetricTypes.map((type) => (
                  <div key={type} className="flex items-center gap-2">
                    <Checkbox
                      id={`metric-${type}`}
                      checked={selectedMetricTypes.includes(type)}
                      onCheckedChange={(checked) => {
                        handleMetricTypeChange(Boolean(checked), type)
                      }}
                    />
                    <Label
                      htmlFor={`metric-${type}`}
                      className="flex-1 font-normal"
                    >
                      {type}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-10 px-2 lg:px-3"
          >
            重置
            <CircleXIcon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="h-10 gap-1"
          onClick={noop}
        >
          <DownloadIcon className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
            导出
          </span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-10 gap-1">
              <Columns3Icon className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                视图
              </span>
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
                      column.toggleVisibility(Boolean(value))
                    }
                  >
                    {columnDisplayNameMap[column.id] ?? column.id}
                  </DropdownMenuCheckboxItem>
                )
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
