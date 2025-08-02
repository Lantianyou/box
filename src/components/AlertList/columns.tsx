"use client"

import { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { MoreHorizontal } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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

const RowActions = ({ row }: { row: any }) => {
  const alert = row.original
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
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
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => setShowDeleteDialog(true)}
          >
            删除预警
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>预警详情</DialogTitle>
            <DialogDescription>查看预警的详细信息。</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 text-sm">
            <div className="grid grid-cols-4 items-center gap-4">
              <span className="text-muted-foreground text-right font-medium">
                ID
              </span>
              <span className="col-span-3 font-mono text-xs">{alert.id}</span>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <span className="text-muted-foreground text-right font-medium">
                等级
              </span>
              <span className="col-span-3">{alert.level}</span>
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <span className="text-muted-foreground pt-1 text-right font-medium">
                内容
              </span>
              <span className="col-span-3">{alert.summary}</span>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <span className="text-muted-foreground text-right font-medium">
                位置
              </span>
              <span className="col-span-3">{alert.location}</span>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <span className="text-muted-foreground text-right font-medium">
                时间
              </span>
              <span className="col-span-3">
                {format(alert.timestamp, "yyyy-MM-dd HH:mm:ss")}
              </span>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowDetailsDialog(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您确定要删除此条预警吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => setShowDeleteDialog(false)}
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
    accessorKey: "level",
    header: "预警等级",
    cell: ({ row }) => {
      const level = row.getValue("level") as string
      return (
        <Badge
          variant={
            level === "高"
              ? "destructive"
              : level === "中"
                ? "secondary"
                : "outline"
          }
        >
          {level}
        </Badge>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "summary",
    header: "预警内容摘要",
    cell: ({ row }) => (
      <div className="max-w-[400px] truncate font-medium">
        {row.getValue("summary")}
      </div>
    ),
  },
  {
    accessorKey: "location",
    header: "发生位置",
  },
  {
    accessorKey: "timestamp",
    header: "发生时间",
    cell: ({ row }) => (
      <div className="whitespace-nowrap">
        {format(row.getValue("timestamp"), "yyyy-MM-dd HH:mm:ss")}
      </div>
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => <RowActions row={row} />,
    enableSorting: false,
    enableHiding: false,
  },
]
