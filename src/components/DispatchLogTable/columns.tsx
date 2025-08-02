"use client"

import { useState } from "react"
import type { ColumnDef, Row } from "@tanstack/react-table"
import { format } from "date-fns"
import { ArrowUpDown, MoreHorizontal } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import type { Item } from "./data"

const RowActions = ({ row }: { row: Row<Item> }) => {
  const log = row.original
  const [showDetailDialog, setShowDetailDialog] = useState(false)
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
          <DropdownMenuItem onClick={() => setShowDetailDialog(true)}>
            查看详情
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => setShowDeleteDialog(true)}
          >
            删除日志
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>日志详情</DialogTitle>
            <DialogDescription>
              操作时间：{format(log.operationTime, "yyyy-MM-dd HH:mm:ss")}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <p>
              <strong>交叉口:</strong> {log.intersectionName}
            </p>
            <p>
              <strong>调度类型:</strong> {log.dispatchType}
            </p>
            <p>
              <strong>操作员:</strong> {log.operator}
            </p>
            <p>
              <strong>执行结果:</strong> {log.executionResult}
            </p>
            <p className="bg-muted rounded-md p-4 text-sm">
              <strong>详细信息:</strong>
              <br />
              {log.details}
            </p>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button">关闭</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您确定要删除这条调度日志吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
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

const SortableHeader = ({ column, title }: { column: any; title: string }) => (
  <Button
    variant="ghost"
    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
  >
    {title}
    <ArrowUpDown className="ml-2 h-4 w-4" />
  </Button>
)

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
  },
  {
    accessorKey: "operationTime",
    header: ({ column }) => <SortableHeader column={column} title="操作时间" />,
    cell: ({ row }) => (
      <div>{format(row.getValue("operationTime"), "yyyy-MM-dd HH:mm:ss")}</div>
    ),
  },
  {
    accessorKey: "intersectionName",
    header: ({ column }) => (
      <SortableHeader column={column} title="交叉口名称" />
    ),
    cell: ({ row }) => (
      <div className="w-[180px] truncate">
        {row.getValue("intersectionName")}
      </div>
    ),
  },
  {
    accessorKey: "dispatchType",
    header: ({ column }) => <SortableHeader column={column} title="调度类型" />,
  },
  {
    accessorKey: "operator",
    header: ({ column }) => <SortableHeader column={column} title="操作员" />,
  },
  {
    accessorKey: "executionResult",
    header: ({ column }) => <SortableHeader column={column} title="执行结果" />,
    cell: ({ row }) => {
      const result = row.getValue("executionResult") as string
      const variant: "default" | "destructive" | "secondary" | "outline" =
        result === "成功"
          ? "default"
          : result === "失败"
            ? "destructive"
            : result === "进行中"
              ? "outline"
              : "secondary"

      const colorClass =
        result === "成功"
          ? "bg-green-500/15 text-green-700 border-green-500/30 dark:text-green-400 dark:border-green-500/50"
          : result === "进行中"
            ? "bg-blue-500/15 text-blue-700 border-blue-500/30 dark:text-blue-400 dark:border-blue-500/50"
            : ""

      return (
        <Badge variant={variant} className={cn(colorClass)}>
          {result}
        </Badge>
      )
    },
  },
  {
    id: "actions",
    cell: ({ row }) => <RowActions row={row} />,
    enableSorting: false,
    enableHiding: false,
  },
]
