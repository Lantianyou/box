"use client"

import { useRef, useState } from "react"
import type { Table } from "@tanstack/react-table"
import {
  CircleXIcon,
  Columns3Icon,
  FilterIcon,
  ListFilterIcon,
  PlusIcon,
  TrashIcon,
} from "lucide-react"
import { noop } from "es-toolkit"

import { type Item } from "./data"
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

function AddIntersectionDialog() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon className="mr-2 h-4 w-4" />
          添加交叉口
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>添加新交叉口</DialogTitle>
          <DialogDescription>
            填写以下信息以创建一个新的交通仿真交叉口。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              名称
            </Label>
            <Input
              id="name"
              placeholder="例如: 中山路与黄兴路交叉口"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="status" className="text-right">
              状态
            </Label>
            <Select>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="选择初始状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="良好">良好</SelectItem>
                <SelectItem value="正常">正常</SelectItem>
                <SelectItem value="拥堵">拥堵</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            取消
          </Button>
          <Button onClick={noop}>创建</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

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
    (table.getColumn("name")?.getFilterValue() as string) ?? ""

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <ListFilterIcon
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
            size={16}
          />
          <Input
            ref={inputRef}
            placeholder="按交叉口名称筛选..."
            value={nameFilterValue}
            onChange={(event) =>
              table.getColumn("name")?.setFilterValue(event.target.value)
            }
            className={cn("w-64 pl-9", nameFilterValue && "pr-9")}
          />
          {nameFilterValue && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-1/2 right-0 h-full -translate-y-1/2 px-3"
              onClick={() => {
                table.getColumn("name")?.setFilterValue("")
                inputRef.current?.focus()
              }}
            >
              <CircleXIcon size={16} />
              <span className="sr-only">清除筛选</span>
            </Button>
          )}
        </div>

        {statusColumn && uniqueStatusValues.length > 0 && (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">
                <FilterIcon className="mr-2 h-4 w-4" />
                状态
                {selectedStatuses.length > 0 && (
                  <span className="bg-secondary text-secondary-foreground ml-2 inline-flex h-5 items-center rounded-full border px-2 text-xs font-semibold">
                    {selectedStatuses.length}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-3" align="start">
              <div className="space-y-2">
                <p className="text-foreground text-sm font-medium">
                  按状态筛选
                </p>
                <div className="space-y-2">
                  {uniqueStatusValues.map((status) => (
                    <div key={status} className="flex items-center gap-2">
                      <Checkbox
                        id={`status-${status}`}
                        checked={selectedStatuses.includes(status)}
                        onCheckedChange={(checked) =>
                          handleStatusChange(Boolean(checked), status)
                        }
                      />
                      <Label
                        htmlFor={`status-${status}`}
                        className="flex w-full items-center justify-between font-normal"
                      >
                        <span>{status}</span>
                        <span className="text-muted-foreground text-xs">
                          {statusCounts.get(status)}
                        </span>
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>

      <div className="flex items-center gap-2">
        {table.getIsSomeRowsSelected() || table.getIsAllRowsSelected() ? (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <TrashIcon className="mr-2 h-4 w-4" />
                删除 ({table.getSelectedRowModel().rows.length})
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>确认删除</AlertDialogTitle>
                <AlertDialogDescription>
                  此操作无法撤销。这将永久删除所选的{" "}
                  {table.getSelectedRowModel().rows.length} 个交叉口数据。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction
                  onClick={noop}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  确认删除
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : null}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Columns3Icon className="mr-2 h-4 w-4" />
              视图
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>切换列可见性</DropdownMenuLabel>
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
                  {column.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <AddIntersectionDialog />
      </div>
    </div>
  )
}
