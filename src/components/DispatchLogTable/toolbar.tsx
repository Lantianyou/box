"use client"

import { useRef } from "react"
import type { Table } from "@tanstack/react-table"
import {
  ListFilterIcon,
  CircleXIcon,
  FilterIcon,
  Columns3Icon,
  DownloadIcon,
} from "lucide-react"
import { noop } from "es-toolkit"
import { toast } from "sonner"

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
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import type { Item } from "./data"

const FilterPopover = ({
  table,
  columnId,
  title,
}: {
  table: Table<Item>
  columnId: keyof Item & string
  title: string
}) => {
  const column = table.getColumn(columnId)
  if (!column) {
    return null
  }

  const selectedValues = (column.getFilterValue() as string[]) ?? []
  const uniqueValues = Array.from(column.getFacetedUniqueValues().keys()).sort()

  const handleFilterChange = (checked: boolean, value: string) => {
    const newFilterValue = checked
      ? [...selectedValues, value]
      : selectedValues.filter((v) => v !== value)
    column.setFilterValue(newFilterValue.length ? newFilterValue : undefined)
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 border-dashed">
          <FilterIcon className="mr-2 h-4 w-4" />
          {title}
          {selectedValues.length > 0 && (
            <>
              <div className="bg-muted-foreground/20 mx-2 h-4 w-px" />
              <div className="hidden space-x-1 lg:flex">
                {selectedValues.length > 2 ? (
                  <div className="bg-secondary text-secondary-foreground rounded-md px-1">
                    {selectedValues.length} 已选
                  </div>
                ) : (
                  selectedValues.map((value) => (
                    <span
                      key={value}
                      className="bg-secondary text-secondary-foreground rounded-md px-1"
                    >
                      {value}
                    </span>
                  ))
                )}
              </div>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0" align="start">
        <div className="space-y-2 p-4">
          {uniqueValues.length > 0 ? (
            uniqueValues.map((value) => (
              <div key={value} className="flex items-center space-x-2">
                <Checkbox
                  id={`${columnId}-${value}`}
                  checked={selectedValues.includes(value)}
                  onCheckedChange={(checked) =>
                    handleFilterChange(Boolean(checked), value)
                  }
                />
                <Label
                  htmlFor={`${columnId}-${value}`}
                  className="text-sm font-normal"
                >
                  {value}
                </Label>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground text-center text-sm">
              暂无选项
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default function Toolbar({ table }: { table: Table<Item> }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const intersectionNameFilter =
    (table.getColumn("intersectionName")?.getFilterValue() as string) ?? ""

  const handleExport = () => {
    toast.success("导出任务已开始", {
      description: "数据正在后台处理，完成后将自动下载。",
    })
    noop()
  }

  const isFiltered = table.getState().columnFilters.length > 0

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-1 items-center space-x-2">
        <div className="relative">
          <ListFilterIcon
            size={16}
            className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2"
          />
          <Input
            ref={inputRef}
            placeholder="筛选路口名称..."
            value={intersectionNameFilter}
            onChange={(event) =>
              table
                .getColumn("intersectionName")
                ?.setFilterValue(event.target.value)
            }
            className="h-8 w-[150px] pl-9 lg:w-[250px]"
          />
          {intersectionNameFilter && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-0 right-0 h-full w-8"
              onClick={() => {
                table.getColumn("intersectionName")?.setFilterValue("")
                inputRef.current?.focus()
              }}
            >
              <CircleXIcon size={16} />
            </Button>
          )}
        </div>
        <FilterPopover table={table} columnId="dispatchType" title="调度类型" />
        <FilterPopover
          table={table}
          columnId="executionResult"
          title="执行结果"
        />
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-8 px-2 lg:px-3"
          >
            重置
            <CircleXIcon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          className="ml-auto h-8"
          onClick={handleExport}
        >
          <DownloadIcon className="mr-2 h-4 w-4" />
          批量导出
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="ml-auto h-8 lg:flex">
              <Columns3Icon className="mr-2 h-4 w-4" />
              视图
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[150px]">
            <DropdownMenuLabel>切换列</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {table
              .getAllColumns()
              .filter(
                (column) =>
                  typeof column.accessorFn !== "undefined" &&
                  column.getCanHide(),
              )
              .map((column) => {
                const columnMap: Record<string, string> = {
                  operationTime: "操作时间",
                  intersectionName: "路口名称",
                  dispatchType: "调度类型",
                  operator: "操作员",
                  executionResult: "执行结果",
                }
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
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
