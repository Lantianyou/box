"use client"

import { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { ArrowUpDown } from "lucide-react"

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
  DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type { Item } from "./data"

const LogDetailsCell = ({ row }: { row: any }) => {
  const log = row.original as Item
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="link" size="sm">
          详情
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[80vh] flex-col sm:max-w-[750px]">
        <DialogHeader>
          <DialogTitle>操作日志详情</DialogTitle>
          <DialogDescription>日志ID: {log.id}</DialogDescription>
        </DialogHeader>
        <div className="grid flex-grow grid-cols-2 gap-x-8 gap-y-4 overflow-y-auto pr-4">
          <div className="col-span-1 space-y-1">
            <p className="text-muted-foreground text-sm font-medium">操作人</p>
            <p className="text-base font-semibold">{log.operatorName}</p>
          </div>
          <div className="col-span-1 space-y-1">
            <p className="text-muted-foreground text-sm font-medium">
              操作时间
            </p>
            <p className="text-base">
              {format(log.operationTime, "yyyy-MM-dd HH:mm:ss")}
            </p>
          </div>
          <div className="col-span-1 space-y-1">
            <p className="text-muted-foreground text-sm font-medium">
              操作模块
            </p>
            <p className="text-base">{log.operationModule}</p>
          </div>
          <div className="col-span-1 space-y-1">
            <p className="text-muted-foreground text-sm font-medium">
              操作类型
            </p>
            <p className="text-base">{log.operationType}</p>
          </div>
          <div className="col-span-2 space-y-1">
            <p className="text-muted-foreground text-sm font-medium">
              请求参数
            </p>
            <pre className="bg-muted mt-1 overflow-x-auto rounded-md p-2 text-xs">
              <code>{log.requestParams}</code>
            </pre>
          </div>
          <div className="col-span-2 space-y-1">
            <p className="text-muted-foreground text-sm font-medium">
              数据变更
            </p>
            <pre className="bg-muted mt-1 overflow-x-auto rounded-md p-2 text-xs">
              <code>{log.dataChanges}</code>
            </pre>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => setIsOpen(false)}>关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
        className="flex"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="选择行"
        className="flex"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "operatorName",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        操作人
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "operationTime",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        操作时间
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <div>{format(row.getValue("operationTime"), "yyyy-MM-dd HH:mm:ss")}</div>
    ),
  },
  {
    accessorKey: "operationModule",
    header: "操作模块",
  },
  {
    accessorKey: "operationType",
    header: "操作类型",
  },
  {
    accessorKey: "operationResult",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        操作结果
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const result = row.getValue("operationResult") as string
      return (
        <Badge
          variant={result === "失败" ? "destructive" : "default"}
          className={cn(
            result === "成功" && "bg-green-600 hover:bg-green-600/80",
          )}
        >
          {result}
        </Badge>
      )
    },
  },
  {
    id: "actions",
    header: "操作",
    cell: LogDetailsCell,
  },
]
