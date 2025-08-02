"use client"

import * as React from "react"
import type { Table } from "@tanstack/react-table"
import { Columns3Icon, FilterIcon, ListFilterIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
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

export default function Toolbar({ table }: { table: Table<Item> }) {
  const operatorColumn = table.getColumn("operator")
  const statusColumn = table.getColumn("status")
  const deploymentTimeColumn = table.getColumn("deploymentTime")

  const operatorFilterValue = (operatorColumn?.getFilterValue() as string) ?? ""

  const uniqueStatusValues = statusColumn
    ? Array.from(statusColumn.getFacetedUniqueValues().keys()).sort()
    : []
  const statusCounts = statusColumn
    ? statusColumn.getFacetedUniqueValues()
    : new Map()
  const selectedStatuses = (statusColumn?.getFilterValue() as string[]) ?? []

  const [startDate, endDate] = (deploymentTimeColumn?.getFilterValue() as [
    string | undefined,
    string | undefined,
  ]) ?? [undefined, undefined]

  const handleStatusChange = (checked: boolean, value: string) => {
    const newFilterValue = checked
      ? [...selectedStatuses, value]
      : selectedStatuses.filter((v) => v !== value)
    statusColumn?.setFilterValue(
      newFilterValue.length ? newFilterValue : undefined,
    )
  }

  const handleDateChange = (type: "start" | "end", value: string) => {
    deploymentTimeColumn?.setFilterValue(
      (old: [string, string] | undefined) => {
        const newDateRange: [string | undefined, string | undefined] = [
          old?.[0],
          old?.[1],
        ]
        if (type === "start") {
          newDateRange[0] = value || undefined
        } else {
          newDateRange[1] = value || undefined
        }
        if (!newDateRange[0] && !newDateRange[1]) {
          return undefined
        }
        return newDateRange
      },
    )
  }

  const isFiltered = table.getState().columnFilters.length > 0

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <ListFilterIcon
            size={16}
            aria-hidden="true"
            className="text-muted-foreground/80 pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
          />
          <Input
            placeholder="按操作员筛选..."
            value={operatorFilterValue}
            onChange={(event) =>
              operatorColumn?.setFilterValue(event.target.value)
            }
            className="h-9 w-48 pl-9"
          />
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-9 gap-1">
              <FilterIcon size={16} aria-hidden="true" className="opacity-60" />
              状态
              {selectedStatuses.length > 0 && (
                <span className="bg-muted text-muted-foreground -mr-1 flex h-5 items-center rounded-full px-2 text-xs font-medium">
                  {selectedStatuses.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto min-w-40 p-2" align="start">
            <div className="space-y-2">
              <p className="text-muted-foreground px-2 text-xs font-medium">
                按状态筛选
              </p>
              <div className="space-y-1">
                {uniqueStatusValues.length > 0 ? (
                  uniqueStatusValues.map((value) => (
                    <Label
                      key={value}
                      className="hover:bg-accent flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 font-normal transition-colors"
                    >
                      <Checkbox
                        checked={selectedStatuses.includes(value)}
                        onCheckedChange={(checked) =>
                          handleStatusChange(Boolean(checked), value)
                        }
                      />
                      <span className="flex-grow">{value}</span>
                      <span className="text-muted-foreground text-xs">
                        {statusCounts.get(value)}
                      </span>
                    </Label>
                  ))
                ) : (
                  <p className="text-muted-foreground p-2 text-center text-sm">
                    暂无状态
                  </p>
                )}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <div className="flex items-center gap-2">
          <Label htmlFor="start-date" className="shrink-0 text-sm font-medium">
            部署时间:
          </Label>
          <Input
            id="start-date"
            type="date"
            value={startDate ?? ""}
            onChange={(e) => handleDateChange("start", e.target.value)}
            className="h-9 w-auto"
          />
          <Label htmlFor="end-date" className="shrink-0 text-sm font-medium">
            至
          </Label>
          <Input
            id="end-date"
            type="date"
            value={endDate ?? ""}
            onChange={(e) => handleDateChange("end", e.target.value)}
            className="h-9 w-auto"
          />
        </div>

        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-9 px-2 lg:px-3"
          >
            重置
            <XIcon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="h-9 gap-1">
            <Columns3Icon size={16} aria-hidden="true" className="opacity-60" />
            视图
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>切换列</DropdownMenuLabel>
          {table
            .getAllColumns()
            .filter((column) => column.getCanHide())
            .map((column) => {
              return (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  className="capitalize"
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(!!value)}
                >
                  {column.id}
                </DropdownMenuCheckboxItem>
              )
            })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
