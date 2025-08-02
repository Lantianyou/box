"use client"

import { useState } from "react"
import type { ColumnDef, Row } from "@tanstack/react-table"
import { Ellipsis, AlertCircle, CheckCircle, TrafficCone } from "lucide-react"

import type { Item } from "./data"
import { cn } from "@/lib/utils"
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"

const noop = () => {}

function RowActions({ row }: { row: Row<Item> }) {
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [showReportDialog, setShowReportDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const item = row.original

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="data-[state=open]:bg-muted flex h-8 w-8 p-0"
          >
            <Ellipsis className="h-4 w-4" />
            <span className="sr-only">打开菜单</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[160px]">
          <DropdownMenuItem onClick={() => setShowDetailsDialog(true)}>
            查看详情
          </DropdownMenuItem>
          <DropdownMenuItem onClick={noop}>高亮路段</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setShowReportDialog(true)}>
            上报事件
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => setShowDeleteDialog(true)}
          >
            移除监控
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 查看详情对话框 */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>路段详情: {item.name}</DialogTitle>
            <DialogDescription>查看路段的详细实时信息。</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <p>
              <strong>路段ID:</strong> {item.id}
            </p>
            <p>
              <strong>当前状态:</strong> {item.status}
            </p>
            <p>
              <strong>平均速度:</strong> {item.averageSpeed} km/h
            </p>
            {item.intersection && (
              <>
                <p>
                  <strong>关联路口:</strong> {item.intersection.name}
                </p>
                <p>
                  <strong>路口状态:</strong> {item.intersection.status}
                </p>
              </>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                关闭
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 上报事件对话框 */}
      <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>上报交通事件</DialogTitle>
            <DialogDescription>
              为路段 “{item.name}” 上报新的交通事件。
            </DialogDescription>
          </DialogHeader>
          {/* 在此可以添加表单 */}
          <div className="py-4">
            <p>事件上报表单将在此处呈现。</p>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                取消
              </Button>
            </DialogClose>
            <Button type="submit" onClick={noop}>
              提交
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除对话框 */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认移除</AlertDialogTitle>
            <AlertDialogDescription>
              您确定要从监控列表中移除路段 “{item.name}”
              吗？此操作不会删除路段基础数据。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={noop}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              确认移除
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
  },
  {
    accessorKey: "name",
    header: "路段名称",
    cell: ({ row }) => {
      return (
        <div className="flex space-x-2">
          <span className="max-w-[500px] truncate font-medium">
            {row.getValue("name")}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: "status",
    header: "交通状态",
    cell: ({ row }) => {
      const status = row.getValue("status") as string
      const statusConfig = {
        畅通: {
          variant: "outline",
          className: "bg-green-100 text-green-800 border-green-300",
        },
        缓行: {
          variant: "outline",
          className: "bg-yellow-100 text-yellow-800 border-yellow-300",
        },
        拥堵: {
          variant: "destructive",
          className: "bg-red-100 text-red-800 border-red-300",
        },
      }
      const config = statusConfig[status as keyof typeof statusConfig] || {}

      return (
        <Badge variant={config.variant as any} className={cn(config.className)}>
          {status}
        </Badge>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "averageSpeed",
    header: "平均速度",
    cell: ({ row }) => {
      return <span>{row.getValue("averageSpeed")} km/h</span>
    },
  },
  {
    accessorKey: "intersection",
    header: "关联路口",
    cell: ({ row }) => {
      const intersection = row.original.intersection
      return <span>{intersection?.name || "无"}</span>
    },
  },
  {
    id: "intersectionStatus",
    header: "路口状态",
    cell: ({ row }) => {
      const intersection = row.original.intersection
      if (!intersection) {
        return <span className="text-muted-foreground">N/A</span>
      }
      const isNormal = intersection.status === "正常"
      return (
        <div className="flex items-center">
          {isNormal ? (
            <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
          ) : (
            <AlertCircle className="mr-2 h-4 w-4 text-red-500" />
          )}
          <span>{intersection.status}</span>
        </div>
      )
    },
  },
  {
    id: "actions",
    cell: ({ row }) => <RowActions row={row} />,
  },
]
