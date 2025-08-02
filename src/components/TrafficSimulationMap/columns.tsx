"use client"

import { ColumnDef } from "@tanstack/react-table"
import { useState } from "react"
import {
  ArrowUpDown,
  Car,
  CircleDot,
  Clock,
  Ellipsis,
  Eye,
  Pencil,
  Trash2,
  TrafficCone,
} from "lucide-react"

import type { Item } from "./data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
import { cn } from "@/lib/utils"

const RowActions = ({ row }: { row: { original: Item } }) => {
  const [showSimulateDialog, setShowSimulateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const item = row.original

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">打开菜单</span>
            <Ellipsis className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setShowSimulateDialog(true)}>
            <Eye className="mr-2 h-4 w-4" />
            <span>查看仿真</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            <span>编辑方案</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            <span>删除</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Simulate Dialog */}
      <Dialog open={showSimulateDialog} onOpenChange={setShowSimulateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>交通仿真: {item.name}</DialogTitle>
            <DialogDescription>
              正在模拟交叉口的交通流量。此窗口为概念演示。
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="bg-muted flex h-64 w-full items-center justify-center rounded-lg">
              <p className="text-muted-foreground">仿真地图区域</p>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowSimulateDialog(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑配时方案</DialogTitle>
            <DialogDescription>
              修改交叉口 &ldquo;{item.name}&rdquo; 的详细信息。
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-muted-foreground text-sm">
              此处将包含用于编辑交叉口名称、车道、信号灯方案的表单字段。
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              取消
            </Button>
            <Button onClick={() => setShowEditDialog(false)}>保存更改</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Alert Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除？</AlertDialogTitle>
            <AlertDialogDescription>
              此操作无法撤销。您确定要永久删除交叉口 &ldquo;{item.name}
              &rdquo; 的数据吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className={cn(
                "bg-destructive text-destructive-foreground hover:bg-destructive/90",
              )}
              onClick={() => {}}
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
        className="translate-y-[2px]"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="选择行"
        className="translate-y-[2px]"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
  },
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        交叉口名称
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
    size: 250,
  },
  {
    accessorKey: "status",
    header: "状态",
    cell: ({ row }) => {
      const status = row.getValue("status") as Item["status"]
      const variant: "default" | "destructive" | "outline" =
        status === "良好"
          ? "default"
          : status === "拥堵"
            ? "destructive"
            : "outline"
      const statusColor =
        status === "良好"
          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
          : status === "拥堵"
            ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
            : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"

      return <Badge className={cn(statusColor)}>{status}</Badge>
    },
    size: 100,
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "lanes",
    header: () => (
      <div className="flex items-center">
        <TrafficCone className="mr-2 h-4 w-4" />
        车道数
      </div>
    ),
    cell: ({ row }) => <div>{row.original.lanes.length}</div>,
    size: 100,
  },
  {
    accessorKey: "signalPlan",
    header: () => (
      <div className="flex items-center">
        <CircleDot className="mr-2 h-4 w-4" />
        相位数
      </div>
    ),
    cell: ({ row }) => <div>{row.original.signalPlan.length}</div>,
    size: 100,
  },
  {
    id: "cycleDuration",
    header: () => (
      <div className="flex items-center">
        <Clock className="mr-2 h-4 w-4" />
        周期时长(s)
      </div>
    ),
    cell: ({ row }) => {
      const totalDuration = row.original.signalPlan.reduce(
        (acc, phase) => acc + phase.duration,
        0,
      )
      return <div>{totalDuration}</div>
    },
    size: 120,
  },
  {
    accessorKey: "vehicles",
    header: () => (
      <div className="flex items-center">
        <Car className="mr-2 h-4 w-4" />
        车辆数
      </div>
    ),
    cell: ({ row }) => <div>{row.original.vehicles.length}</div>,
    size: 100,
  },
  {
    id: "actions",
    cell: ({ row }) => <RowActions row={row} />,
    size: 80,
    enableHiding: false,
  },
]
