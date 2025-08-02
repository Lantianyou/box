"use client"

import { type Table } from "@tanstack/react-table"
import { useRef, useState } from "react"
import { noop } from "es-toolkit"
import {
  CircleXIcon,
  Columns3Icon,
  FilterIcon,
  ListFilterIcon,
  PlusIcon,
  SettingsIcon,
  TrashIcon,
  CircleAlertIcon,
} from "lucide-react"

import { type Item } from "./data"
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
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
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

function TableActions() {
  const [showAddDialog, setShowAddDialog] = useState(false)

  return (
    <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon className="-ms-1 size-4" />
          添加路口
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>添加新路口</DialogTitle>
          <DialogDescription>
            填写以下信息以创建一个新的监控路口。
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="name">路口名称</Label>
            <Input id="name" placeholder="例如: 人民路与中山路交叉口" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="controlMode">控制模式</Label>
            <Select>
              <SelectTrigger id="controlMode">
                <SelectValue placeholder="选择初始控制模式" />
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
          <Button variant="outline" onClick={() => setShowAddDialog(false)}>
            取消
          </Button>
          <Button onClick={noop}>确认添加</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function Toolbar({ table }: { table: Table<Item> }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const nameFilter = (table.getColumn("name")?.getFilterValue() as string) ?? ""
  const modeColumn = table.getColumn("controlMode")
  const selectedModes = (modeColumn?.getFilterValue() as string[]) ?? []

  const uniqueModes = modeColumn
    ? Array.from(modeColumn.getFacetedUniqueValues().keys()).sort()
    : []

  const handleModeChange = (checked: boolean, value: string) => {
    const currentFilter = (modeColumn?.getFilterValue() as string[]) ?? []
    const newFilter = checked
      ? [...currentFilter, value]
      : currentFilter.filter((v) => v !== value)
    modeColumn?.setFilterValue(newFilter.length ? newFilter : undefined)
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Input
            ref={inputRef}
            placeholder="按路口名称筛选..."
            value={nameFilter}
            onChange={(e) =>
              table.getColumn("name")?.setFilterValue(e.target.value)
            }
            className={cn("peer w-60 ps-9", nameFilter && "pe-9")}
          />
          <ListFilterIcon
            className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2"
            size={16}
          />
          {nameFilter && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-0 right-0 h-full w-9"
              onClick={() => table.getColumn("name")?.setFilterValue("")}
            >
              <CircleXIcon size={16} />
            </Button>
          )}
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <FilterIcon className="-ms-1 size-4" />
              控制模式
              {selectedModes.length > 0 && (
                <span className="bg-background text-muted-foreground ms-2 -me-1 inline-flex h-5 items-center rounded border px-1.5 text-xs font-medium">
                  {selectedModes.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-3" align="start">
            <div className="space-y-2">
              <p className="text-muted-foreground text-xs font-medium">
                按模式筛选
              </p>
              {uniqueModes.map((mode) => (
                <div key={mode} className="flex items-center gap-2">
                  <Checkbox
                    id={mode}
                    checked={selectedModes.includes(mode)}
                    onCheckedChange={(checked) =>
                      handleModeChange(!!checked, mode)
                    }
                  />
                  <Label htmlFor={mode} className="font-normal">
                    {mode}
                  </Label>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Columns3Icon className="-ms-1 size-4" />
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
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(!!value)}
                >
                  {column.id === "name" && "路口名称"}
                  {column.id === "controlMode" && "控制模式"}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center gap-2">
        {table.getFilteredSelectedRowModel().rows.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <TrashIcon className="-ms-1 size-4" />
                删除 ({table.getFilteredSelectedRowModel().rows.length})
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <div className="flex gap-4">
                <div className="bg-muted/50 flex size-10 shrink-0 items-center justify-center rounded-full border">
                  <CircleAlertIcon className="text-destructive size-5" />
                </div>
                <div className="flex-grow">
                  <AlertDialogHeader>
                    <AlertDialogTitle>确认删除？</AlertDialogTitle>
                    <AlertDialogDescription>
                      此操作无法撤销。将永久删除所选的
                      {table.getFilteredSelectedRowModel().rows.length}
                      个路口数据。
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                </div>
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction onClick={noop}>确认删除</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        <TableActions />
      </div>
    </div>
  )
}
