"use client"

import { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { ArrowUpDown, MoreHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Item } from "./data"

const RowActions = ({ row }: { row: { original: Item } }) => {
  const item = row.original
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">打开菜单</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>操作</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setShowDetailsDialog(true)}>
            查看详情
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
            编辑
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => setShowDeleteDialog(true)}
          >
            删除
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>数据详情</DialogTitle>
            <DialogDescription>
              {item.intersectionName} 在 {format(item.date, "yyyy-MM-dd")}{" "}
              {item.timeSlice} 的详细数据。
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 text-sm">
            <div className="grid grid-cols-[120px_1fr] items-center gap-4">
              <Label className="text-muted-foreground text-right">
                路口名称
              </Label>
              <span>{item.intersectionName}</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-4">
              <Label className="text-muted-foreground text-right">日期</Label>
              <span>{format(item.date, "yyyy-MM-dd")}</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-4">
              <Label className="text-muted-foreground text-right">时间片</Label>
              <span>{item.timeSlice}</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-4">
              <Label className="text-muted-foreground text-right">通行量</Label>
              <span>{item.throughput} 辆</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-4">
              <Label className="text-muted-foreground text-right">
                延误时长
              </Label>
              <span>{item.delayDuration} 秒</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-4">
              <Label className="text-muted-foreground text-right">停车率</Label>
              <span>{item.stopRate} %</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-4">
              <Label className="text-muted-foreground text-right">
                平均速度
              </Label>
              <span>{item.averageSpeed} km/h</span>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowDetailsDialog(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>编辑数据</DialogTitle>
            <DialogDescription>修改数据后，点击保存。</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="throughput" className="text-right">
                通行量
              </Label>
              <Input
                id="throughput"
                defaultValue={item.throughput}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="delayDuration" className="text-right">
                延误时长
              </Label>
              <Input
                id="delayDuration"
                defaultValue={item.delayDuration}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <AlertDialogCancel onClick={() => setShowEditDialog(false)}>
              取消
            </AlertDialogCancel>
            <Button onClick={() => setShowEditDialog(false)}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确定要删除吗？</AlertDialogTitle>
            <AlertDialogDescription>
              此操作无法撤销。这将永久删除该条数据记录。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {}}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export const columns: ColumnDef<Item>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="全选"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="选择行"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "intersectionName",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        路口名称
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="pl-4">{row.getValue("intersectionName")}</div>
    ),
  },
  {
    accessorKey: "date",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        日期
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="pl-4">{format(row.getValue("date"), "yyyy-MM-dd")}</div>
    ),
  },
  {
    accessorKey: "timeSlice",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        时间片
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div className="pl-4">{row.getValue("timeSlice")}</div>,
  },
  {
    accessorKey: "throughput",
    header: ({ column }) => (
      <div className="text-right">
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          通行量 (辆)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      </div>
    ),
    cell: ({ row }) => (
      <div className="pr-4 text-right">{row.getValue("throughput")}</div>
    ),
  },
  {
    accessorKey: "delayDuration",
    header: ({ column }) => (
      <div className="text-right">
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          延误时长 (秒)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      </div>
    ),
    cell: ({ row }) => (
      <div className="pr-4 text-right">{row.getValue("delayDuration")}</div>
    ),
  },
  {
    accessorKey: "stopRate",
    header: ({ column }) => (
      <div className="text-right">
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          停车率 (%)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      </div>
    ),
    cell: ({ row }) => (
      <div className="pr-4 text-right">{row.getValue("stopRate")}</div>
    ),
  },
  {
    accessorKey: "averageSpeed",
    header: ({ column }) => (
      <div className="text-right">
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          平均速度 (km/h)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      </div>
    ),
    cell: ({ row }) => (
      <div className="pr-4 text-right">{row.getValue("averageSpeed")}</div>
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <div className="flex justify-center">
        <RowActions row={row} />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
  },
]
