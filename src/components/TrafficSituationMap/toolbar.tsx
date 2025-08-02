"use client"

import { type Table } from "@tanstack/react-table"
import { useRef, useState } from "react"
import {
  CircleAlertIcon,
  Columns3Icon,
  DownloadIcon,
  FilterIcon,
  PlusCircleIcon,
  SearchIcon,
  TrashIcon,
  XIcon,
} from "lucide-react"
import { noop } from "es-toolkit"

import { cn } from "@/lib/utils"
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
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Item } from "./data"

function ReportEventAction() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircleIcon className="mr-2 size-4" />
          上报事件
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>上报交通事件</DialogTitle>
          <DialogDescription>
            请填写以下信息以报告新的交通事件。确认后将通知相关部门。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="event-type" className="text-right">
              事件类型
            </Label>
            <Select>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="选择事件类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="accident">交通事故</SelectItem>
                <SelectItem value="construction">道路施工</SelectItem>
                <SelectItem value="congestion">严重拥堵</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="location" className="text-right">
              发生路段
            </Label>
            <Input
              id="location"
              placeholder="例如：人民路一段"
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            取消
          </Button>
          <Button onClick={noop}>提交</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const FilterPopover = ({ column, title }: { column: any; title: string }) => {
  if (!column) return null

  const facetedValues = column.getFacetedUniqueValues()
  const selectedValues = (column.getFilterValue() as string[]) ?? []

  const handleFilterChange = (value: string, checked: boolean) => {
    const newFilter = checked
      ? [...selectedValues, value]
      : selectedValues.filter((v) => v !== value)
    column.setFilterValue(newFilter.length ? newFilter : undefined)
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-9">
          <FilterIcon className="mr-2 size-4" />
          {title}
          {selectedValues.length > 0 && (
            <span className="bg-muted text-muted-foreground ml-2 rounded-md px-2 py-0.5 text-xs font-semibold">
              {selectedValues.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-0" align="start">
        <div className="p-2">
          <p className="text-muted-foreground text-sm">{title}筛选</p>
        </div>
        <div className="border-border border-t p-2">
          <div className="space-y-2">
            {Array.from(facetedValues.keys()).map((value) => (
              <div key={value} className="flex items-center space-x-2">
                <Checkbox
                  id={value}
                  checked={selectedValues.includes(value)}
                  onCheckedChange={(checked) =>
                    handleFilterChange(value, Boolean(checked))
                  }
                />
                <Label htmlFor={value} className="flex-1 font-normal">
                  {value} ({facetedValues.get(value)})
                </Label>
              </div>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default function Toolbar({ table }: { table: Table<Item> }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const isFiltered = table.getState().columnFilters.length > 0

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-1 items-center gap-2">
        <div className="relative w-full max-w-xs">
          <SearchIcon className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            ref={inputRef}
            placeholder="搜索路段名称..."
            value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn("name")?.setFilterValue(event.target.value)
            }
            className="h-9 pl-9"
          />
        </div>
        <FilterPopover column={table.getColumn("status")} title="路况" />
        <FilterPopover
          column={table.getColumn("intersection_status")}
          title="路口状态"
        />
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-9 px-2 lg:px-3"
          >
            重置
            <XIcon className="ml-2 size-4" />
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        {table.getFilteredSelectedRowModel().rows.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" className="h-9">
                <TrashIcon className="mr-2 size-4" />
                删除 ({table.getFilteredSelectedRowModel().rows.length})
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <div className="bg-destructive/10 text-destructive mx-auto mb-4 flex size-12 items-center justify-center rounded-full">
                  <CircleAlertIcon className="size-6" />
                </div>
                <AlertDialogTitle>确定要删除吗？</AlertDialogTitle>
                <AlertDialogDescription>
                  此操作无法撤销。这将永久删除所选的
                  {table.getFilteredSelectedRowModel().rows.length}
                  个路段数据。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive hover:bg-destructive/90"
                  onClick={noop}
                >
                  确认删除
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        <Button variant="outline" size="sm" className="h-9" onClick={noop}>
          <DownloadIcon className="mr-2 size-4" />
          导出
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-9">
              <Columns3Icon className="mr-2 size-4" />
              视图
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>切换列</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  className="capitalize"
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(!!value)}
                >
                  {column.id === "name" && "路段名称"}
                  {column.id === "status" && "路况"}
                  {column.id === "averageSpeed" && "平均速度"}
                  {column.id === "intersection_name" && "关联路口"}
                  {column.id === "intersection_status" && "路口状态"}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <ReportEventAction />
      </div>
    </div>
  )
}
