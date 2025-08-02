"use client"

import { type Table } from "@tanstack/react-table"
import { useRef } from "react"
import { cn } from "@/lib/utils"
import {
  ListFilterIcon,
  FilterIcon,
  Columns3Icon,
  CircleXIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { type Item } from "./data"

export default function Toolbar({ table }: { table: Table<Item> }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const statusColumn = table.getColumn("status")

  const uniqueStatusValues = statusColumn
    ? Array.from(statusColumn.getFacetedUniqueValues().keys()).sort()
    : []
  const statusCounts = statusColumn
    ? statusColumn.getFacetedUniqueValues()
    : new Map()
  const selectedStatuses =
    (statusColumn?.getFilterValue() as string[] | undefined) ?? []

  const handleStatusChange = (checked: boolean, value: string) => {
    const currentFilter =
      (statusColumn?.getFilterValue() as string[] | undefined) ?? []
    const newFilter = checked
      ? [...currentFilter, value]
      : currentFilter.filter((v) => v !== value)
    statusColumn?.setFilterValue(newFilter.length ? newFilter : undefined)
  }

  const nameFilterValue =
    (table.getColumn("intersectionName")?.getFilterValue() as string) ?? ""

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Input
            ref={inputRef}
            placeholder="按路口名称筛选..."
            value={nameFilterValue}
            onChange={(event) =>
              table
                .getColumn("intersectionName")
                ?.setFilterValue(event.target.value)
            }
            className={cn(
              "peer min-w-60 ps-9",
              Boolean(nameFilterValue) && "pe-9",
            )}
          />
          <div className="text-muted-foreground/80 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 peer-disabled:opacity-50">
            <ListFilterIcon size={16} aria-hidden="true" />
          </div>
          {Boolean(nameFilterValue) && (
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
            <Button variant="outline">
              <FilterIcon
                className="-ms-1 opacity-60"
                size={16}
                aria-hidden="true"
              />
              状态
              {selectedStatuses.length > 0 && (
                <span className="bg-background text-muted-foreground/70 ms-2 -me-1 inline-flex h-5 max-h-full items-center rounded border px-1.5 font-mono text-[0.75rem] font-medium">
                  {selectedStatuses.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto min-w-40 p-3" align="start">
            <div className="space-y-3">
              <div className="text-muted-foreground text-xs font-medium">
                按状态筛选
              </div>
              <div className="space-y-3">
                {uniqueStatusValues.map((value) => (
                  <div key={value} className="flex items-center gap-2">
                    <Checkbox
                      id={`status-${value}`}
                      checked={selectedStatuses.includes(value)}
                      onCheckedChange={(checked) =>
                        handleStatusChange(Boolean(checked), value)
                      }
                    />
                    <Label
                      htmlFor={`status-${value}`}
                      className="flex grow cursor-pointer justify-between gap-2 font-normal"
                    >
                      {value}
                      <span className="text-muted-foreground ms-2 text-xs">
                        {statusCounts.get(value)}
                      </span>
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            <Columns3Icon
              className="-ms-1 opacity-60"
              size={16}
              aria-hidden="true"
            />
            视图
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>切换列显隐</DropdownMenuLabel>
          {table
            .getAllColumns()
            .filter(
              (column) =>
                typeof column.accessorFn !== "undefined" && column.getCanHide(),
            )
            .map((column) => {
              const columnMeta = column.columnDef.meta as
                | { name: string }
                | undefined
              return (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  className="capitalize"
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(!!value)}
                >
                  {columnMeta?.name ?? column.id}
                </DropdownMenuCheckboxItem>
              )
            })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
