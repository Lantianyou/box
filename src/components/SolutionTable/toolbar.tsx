"use client"

import { useRef, useState } from "react"
import { Table } from "@tanstack/react-table"
import {
  Columns3,
  Filter,
  ListFilter,
  Plus,
  Trash2,
  XCircle,
  AlertCircle,
} from "lucide-react"
import { noop } from "es-toolkit"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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

import type { Item } from "./data"

function CreateSolutionAction() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          新建方案
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>新建信号配时方案</DialogTitle>
          <DialogDescription>
            填写以下信息以创建一个新的信号配时方案。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="solutionName" className="text-right">
              方案名称
            </Label>
            <Input
              id="solutionName"
              placeholder="例如：xx路口高峰期方案"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="appliedIntersection" className="text-right">
              应用路口
            </Label>
            <Input
              id="appliedIntersection"
              placeholder="例如：xx路与xx路交叉口"
              className="col-span-3"
            />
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
  const isFiltered = table.getState().columnFilters.length > 0

  const nameFilterValue =
    (table.getColumn("solutionName")?.getFilterValue() as string) ?? ""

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

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-1 items-center gap-2">
        <div className="relative">
          <ListFilter className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            ref={inputRef}
            placeholder="搜索方案名称..."
            value={nameFilterValue}
            onChange={(event) =>
              table
                .getColumn("solutionName")
                ?.setFilterValue(event.target.value)
            }
            className="w-64 pl-10"
          />
          {nameFilterValue && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-1/2 right-1 h-7 w-7 -translate-y-1/2"
              onClick={() =>
                table.getColumn("solutionName")?.setFilterValue("")
              }
            >
              <XCircle className="h-4 w-4" />
            </Button>
          )}
        </div>
        {statusColumn && (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-1">
                <Filter className="h-4 w-4" />
                状态
                {selectedStatuses.length > 0 && (
                  <span className="bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs">
                    {selectedStatuses.length}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-2" align="start">
              <div className="space-y-1">
                {uniqueStatusValues.map((status) => (
                  <div key={status} className="flex items-center gap-2 p-1">
                    <Checkbox
                      id={`status-${status}`}
                      checked={selectedStatuses.includes(status)}
                      onCheckedChange={(checked) =>
                        handleStatusChange(!!checked, status)
                      }
                    />
                    <Label
                      htmlFor={`status-${status}`}
                      className="flex-1 font-normal"
                    >
                      {status}
                    </Label>
                    <span className="text-muted-foreground text-xs">
                      {statusCounts.get(status)}
                    </span>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        )}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="px-2 lg:px-3"
          >
            重置
            <XCircle className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        {table.getFilteredSelectedRowModel().rows.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="gap-1">
                <Trash2 className="h-4 w-4" />
                删除 ({table.getFilteredSelectedRowModel().rows.length})
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                  <AlertCircle className="h-6 w-6 text-red-600" />
                </div>
                <AlertDialogTitle className="text-center">
                  确认删除
                </AlertDialogTitle>
                <AlertDialogDescription className="text-center">
                  您确定要删除所选的{" "}
                  {table.getFilteredSelectedRowModel().rows.length} 个方案吗？
                  此操作无法撤销。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="sm:justify-center">
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={noop}
                >
                  确认删除
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto gap-1">
              <Columns3 className="h-4 w-4" />
              视图
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>切换列显隐</DropdownMenuLabel>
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
                  {column.id === "solutionName" && "方案名称"}
                  {column.id === "appliedIntersection" && "应用路口"}
                  {column.id === "status" && "方案状态"}
                  {column.id === "creator" && "创建人"}
                  {column.id === "lastModifiedTime" && "最后修改时间"}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <CreateSolutionAction />
      </div>
    </div>
  )
}
