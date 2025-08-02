"use client"

import { useState } from "react"
import type { ColumnDef, Row } from "@tanstack/react-table"
import { EllipsisIcon, Footprints } from "lucide-react"

import type { Item } from "./data"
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
} from "@/components/ui/alert-dialog"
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Helper component to render a single traffic light
const TrafficLight = ({ state }: { state: "red" | "yellow" | "green" }) => {
  const colorClass = {
    red: "bg-red-500",
    yellow: "bg-yellow-500",
    green: "bg-green-500",
  }[state]
  return <div className={cn("h-3 w-3 rounded-full", colorClass)} />
}

// Helper component to render a single pedestrian light
const PedestrianLight = ({ state }: { state: "red" | "green" }) => {
  const colorClass = {
    red: "text-red-500",
    green: "text-green-500",
  }[state]
  return <Footprints className={cn("h-4 w-4", colorClass)} />
}

// RowActions component for the actions column
function RowActions({ row }: { row: Row<Item> }) {
  const [showSwitchModeDialog, setShowSwitchModeDialog] = useState(false)
  const [showEmergencyDialog, setShowEmergencyDialog] = useState(false)
  const item = row.original

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">打开菜单</span>
            <EllipsisIcon className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setShowSwitchModeDialog(true)}>
            切换控制模式
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => setShowEmergencyDialog(true)}
          >
            紧急控制
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog
        open={showSwitchModeDialog}
        onOpenChange={setShowSwitchModeDialog}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>切换控制模式</DialogTitle>
            <DialogDescription>
              为路口 “{item.name}” 选择一个新的控制模式。
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="mode-select" className="text-right">
                模式
              </Label>
              <Select defaultValue={item.controlMode}>
                <SelectTrigger id="mode-select" className="col-span-3">
                  <SelectValue placeholder="选择模式" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="自动信号优化">自动信号优化</SelectItem>
                  <SelectItem value="手动控制">手动控制</SelectItem>
                  <SelectItem value="黄闪模式">黄闪模式</SelectItem>
                  <SelectItem value="全红模式">全红模式</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowSwitchModeDialog(false)}
            >
              取消
            </Button>
            <Button
              type="submit"
              onClick={() => setShowSwitchModeDialog(false)}
            >
              确认切换
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={showEmergencyDialog}
        onOpenChange={setShowEmergencyDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认紧急控制？</AlertDialogTitle>
            <AlertDialogDescription>
              此操作将立即将路口 “{item.name}” 切换到全红模式。请谨慎使用。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => setShowEmergencyDialog(false)}
            >
              确认执行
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
    size: 40,
  },
  {
    accessorKey: "name",
    header: "路口名称",
    cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
    size: 250,
  },
  {
    accessorKey: "controlMode",
    header: "当前模式",
    cell: ({ row }) => {
      const mode = row.original.controlMode
      const modeVariant =
        mode === "自动信号优化"
          ? "default"
          : mode === "手动控制"
            ? "secondary"
            : "destructive"
      return <Badge variant={modeVariant}>{mode}</Badge>
    },
    size: 150,
  },
  {
    accessorKey: "vehicleSignals",
    header: "车流信号灯状态",
    cell: ({ row }) => (
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {row.original.vehicleSignals.map((signal) => (
          <div key={signal.id} className="flex items-center gap-2">
            <TrafficLight state={signal.state} />
            <span className="text-muted-foreground text-xs">
              {signal.direction}
            </span>
          </div>
        ))}
      </div>
    ),
    size: 300,
  },
  {
    accessorKey: "pedestrianSignals",
    header: "人行信号灯状态",
    cell: ({ row }) => (
      <div className="flex flex-col gap-2">
        {row.original.pedestrianSignals.map((signal) => (
          <div key={signal.id} className="flex items-center gap-2">
            <PedestrianLight state={signal.state} />
            <span className="text-muted-foreground text-xs">
              {signal.direction}
            </span>
          </div>
        ))}
      </div>
    ),
    size: 200,
  },
  {
    id: "actions",
    cell: ({ row }) => <RowActions row={row} />,
    size: 60,
  },
]
