"use client"

import { useState } from "react"
import type { ColumnDef, Row } from "@tanstack/react-table"
import { MoreHorizontal, Pin, PinOff, Settings, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Item } from "./data"

const RowActions = ({ row }: { row: Row<Item> }) => {
  const item = row.original
  const [showRemoveDialog, setShowRemoveDialog] = useState(false)
  const [showPrecisionDialog, setShowPrecisionDialog] = useState(false)
  const [precision, setPrecision] = useState(item.precision)

  const handlePrecisionSave = () => {
    // In a real app, this would be a mutation call
    console.log(`Setting precision for ${item.name} to ${precision}`)
    toast.success(`已为 "${item.name}" 设置新精度。`)
    setShowPrecisionDialog(false)
  }

  const handleRemove = () => {
    // In a real app, this would be a mutation call
    console.log(`Removing ${item.name}`)
    toast.success(`已移除变量 "${item.name}"。`)
    setShowRemoveDialog(false)
  }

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
          <DropdownMenuItem onSelect={() => setShowPrecisionDialog(true)}>
            <Settings className="mr-2 h-4 w-4" />
            <span>设置精度</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={() => setShowRemoveDialog(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            <span>移除</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={showPrecisionDialog} onOpenChange={setShowPrecisionDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>设置精度</DialogTitle>
            <DialogDescription>
              为 &ldquo;{item.name}&rdquo; 设置数值显示的小数位数 (0-5)。
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="precision" className="text-right">
                小数位数
              </Label>
              <Input
                id="precision"
                type="number"
                min="0"
                max="5"
                value={precision}
                onChange={(e) =>
                  setPrecision(Math.max(0, Math.min(5, Number(e.target.value))))
                }
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handlePrecisionSave}>保存更改</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认移除</AlertDialogTitle>
            <AlertDialogDescription>
              您确定要移除变量 &ldquo;{item.name}&rdquo; 吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemove}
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

const PinCell = ({ row }: { row: Row<Item> }) => {
  const [isPinned, setIsPinned] = useState(row.original.pinned)

  const handlePinToggle = () => {
    setIsPinned((prev) => {
      const newPinnedState = !prev
      toast.info(
        `"${row.original.name}" 已${newPinnedState ? "置顶" : "取消置顶"}。`,
      )
      return newPinnedState
    })
  }

  return (
    <div className="flex items-center justify-center">
      <Button
        variant="ghost"
        size="icon"
        onClick={handlePinToggle}
        aria-label={isPinned ? "取消置顶" : "置顶"}
      >
        {isPinned ? (
          <Pin className="text-primary h-4 w-4" />
        ) : (
          <PinOff className="text-muted-foreground h-4 w-4" />
        )}
      </Button>
    </div>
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
    size: 40,
  },
  {
    accessorKey: "pinned",
    header: () => <div className="text-center">置顶</div>,
    cell: PinCell,
    size: 60,
    enableSorting: true,
  },
  {
    accessorKey: "name",
    header: "变量名称",
    cell: ({ row }) => (
      <div className="font-medium">{row.getValue("name")}</div>
    ),
    size: 250,
  },
  {
    accessorKey: "value",
    header: () => <div className="text-right">当前值</div>,
    cell: ({ row }) => {
      const value = parseFloat(row.getValue("value"))
      const { precision } = row.original
      const formattedValue = value.toFixed(precision)
      return <div className="text-right font-mono">{formattedValue}</div>
    },
    size: 150,
  },
  {
    accessorKey: "unit",
    header: "单位",
    size: 80,
  },
  {
    accessorKey: "category",
    header: "类别",
    cell: ({ row }) => {
      const category = row.getValue("category") as Item["category"]
      const variantMap: Record<
        Item["category"],
        "default" | "secondary" | "destructive" | "outline"
      > = {
        电气参数: "default",
        机械参数: "secondary",
        能量参数: "destructive",
        其他: "outline",
      }
      return <Badge variant={variantMap[category]}>{category}</Badge>
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
    size: 120,
  },
  {
    id: "actions",
    cell: ({ row }) => <RowActions row={row} />,
    enableHiding: false,
    size: 80,
  },
]
