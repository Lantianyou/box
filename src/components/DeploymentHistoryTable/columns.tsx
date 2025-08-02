"use client"

import { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { ArrowUpDown, Ellipsis, Eye, History } from "lucide-react"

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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Item } from "./data"

const StatusBadge = ({ status }: { status: Item["status"] }) => {
  const variant: "default" | "destructive" | "secondary" =
    status === "Success"
      ? "default"
      : status === "Failed"
        ? "destructive"
        : "secondary"

  const text =
    status === "Success" ? "成功" : status === "Failed" ? "失败" : "进行中"

  return (
    <Badge
      variant={variant}
      className={cn({
        "bg-green-600": status === "Success",
        "bg-yellow-500": status === "In Progress",
      })}
    >
      {text}
    </Badge>
  )
}

const RowActions = ({ row }: { row: { original: Item } }) => {
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [showRollbackDialog, setShowRollbackDialog] = useState(false)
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
          <DropdownMenuItem onClick={() => setShowDetailsDialog(true)}>
            <Eye className="mr-2 h-4 w-4" />
            查看详情
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setShowRollbackDialog(true)}
            className="text-destructive focus:text-destructive"
          >
            <History className="mr-2 h-4 w-4" />
            回滚
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>部署详情</DialogTitle>
            <DialogDescription>
              部署记录 ID: {item.id} 的详细信息。
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <span className="text-right font-semibold">部署时间</span>
              <span className="col-span-3">
                {format(item.deploymentTime, "yyyy-MM-dd HH:mm:ss")}
              </span>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <span className="text-right font-semibold">操作员</span>
              <span className="col-span-3">{item.operator}</span>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <span className="text-right font-semibold">选用方案</span>
              <span className="col-span-3">{item.selectedPlan}</span>
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <span className="pt-1 text-right font-semibold">目标路口</span>
              <div className="col-span-3">
                {item.targetIntersections.map((intersection) => (
                  <div
                    key={intersection}
                    className="bg-muted mb-1 rounded-md border p-1 px-2 text-sm"
                  >
                    {intersection}
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <span className="text-right font-semibold">状态</span>
              <div className="col-span-3">
                <StatusBadge status={item.status} />
              </div>
            </div>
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

      <AlertDialog
        open={showRollbackDialog}
        onOpenChange={setShowRollbackDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认回滚？</AlertDialogTitle>
            <AlertDialogDescription>
              您确定要回滚此部署操作吗 (ID: {item.id}
              )？此操作可能无法撤销，并将恢复到上一个部署状态。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {}}
            >
              确认回滚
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
    accessorKey: "deploymentTime",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        部署时间
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <div>{format(row.getValue("deploymentTime"), "yyyy-MM-dd HH:mm")}</div>
    ),
  },
  {
    accessorKey: "operator",
    header: "操作员",
  },
  {
    accessorKey: "targetIntersections",
    header: "目标路口",
    cell: ({ row }) => {
      const intersections = row.getValue("targetIntersections") as string[]
      return (
        <div
          className="max-w-[200px] truncate"
          title={intersections.join(", ")}
        >
          {intersections.join(", ")}
        </div>
      )
    },
  },
  {
    accessorKey: "selectedPlan",
    header: "选用方案",
  },
  {
    accessorKey: "status",
    header: "状态",
    cell: ({ row }) => <StatusBadge status={row.getValue("status")} />,
  },
  {
    id: "actions",
    cell: ({ row }) => <RowActions row={row} />,
    enableSorting: false,
    enableHiding: false,
  },
]
