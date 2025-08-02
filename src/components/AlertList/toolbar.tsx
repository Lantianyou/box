"use client"

import { type Table } from "@tanstack/react-table"
import {
  CircleXIcon,
  Columns3Icon,
  FileUpIcon,
  FilterIcon,
  ListFilterIcon,
  TrashIcon,
} from "lucide-react"
import { noop } from "es-toolkit"

import { cn } from "@/lib/utils"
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

import { type Item } from "./data"

const columnDisplayNameMap: { [key: string]: string } = {
  level: "预警等级",
  summary: "预警内容",
  location: "发生位置",
  timestamp: "发生时间",
}

export default function Toolbar({ table }: { table: Table<Item> }) {
  const isFiltered = table.getState().columnFilters.length > 0
  const summaryFilterValue =
    (table.getColumn("summary")?.getFilterValue() as string) ?? ""
  const selectedLevels =
    (table.getColumn("level")?.getFilterValue() as string[]) ?? []

  const handleLevelChange = (checked: boolean, value: string) => {
    const currentFilter =
      (table.getColumn("level")?.getFilterValue() as string[]) ?? []
    const newFilter = checked
      ? [...currentFilter, value]
      : currentFilter.filter((v) => v !== value)
    table
      .getColumn("level")
      ?.setFilterValue(newFilter.length ? newFilter : undefined)
  }

  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="flex flex-1 items-center gap-2">
        <div className="relative w-full max-w-xs">
          <ListFilterIcon className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            placeholder="筛选预警内容..."
            value={summaryFilterValue}
            onChange={(event) =>
              table.getColumn("summary")?.setFilterValue(event.target.value)
            }
            className={cn("pl-9", summaryFilterValue && "pr-8")}
          />
          {summaryFilterValue && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-1/2 right-1 h-7 w-7 -translate-y-1/2"
              onClick={() => table.getColumn("summary")?.setFilterValue("")}
            >
              <CircleXIcon className="h-4 w-4" />
            </Button>
          )}
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="gap-1.5">
              <FilterIcon className="h-4 w-4" />
              <span>预警等级</span>
              {selectedLevels.length > 0 && (
                <span className="bg-primary text-primary-foreground ml-1 flex h-5 w-5 items-center justify-center rounded-full text-xs">
                  {selectedLevels.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-3" align="start">
            <div className="space-y-2">
              <p className="text-foreground text-sm font-medium">按等级筛选</p>
              {(["高", "中", "低"] as const).map((level) => (
                <div key={level} className="flex items-center gap-2">
                  <Checkbox
                    id={`level-${level}`}
                    checked={selectedLevels.includes(level)}
                    onCheckedChange={(checked) => {
                      handleLevelChange(Boolean(checked), level)
                    }}
                  />
                  <Label
                    htmlFor={`level-${level}`}
                    className="flex-1 font-normal"
                  >
                    {level}
                  </Label>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-9 px-2 lg:px-3"
          >
            重置
            <CircleXIcon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        {table.getSelectedRowModel().rows.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="gap-1.5">
                <TrashIcon className="h-4 w-4" />
                删除 ({table.getSelectedRowModel().rows.length})
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>确认删除</AlertDialogTitle>
                <AlertDialogDescription>
                  此操作无法撤销。确定要永久删除这
                  {table.getSelectedRowModel().rows.length}
                  条预警记录吗？
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    table.toggleAllPageRowsSelected(false)
                    noop()
                  }}
                >
                  确认删除
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        <Button variant="outline" className="gap-1.5" onClick={noop}>
          <FileUpIcon className="h-4 w-4" />
          <span>批量导出</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-1.5">
              <Columns3Icon className="h-4 w-4" />
              <span>视图</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>切换列显隐</DropdownMenuLabel>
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
