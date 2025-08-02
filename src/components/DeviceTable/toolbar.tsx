"use client"

import { useRef } from "react"
import { Table } from "@tanstack/react-table"
import {
  Columns3Icon,
  FilterIcon,
  ListFilterIcon,
  PlusIcon,
  TrashIcon,
  CircleXIcon,
} from "lucide-react"
import { noop } from "es-toolkit"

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
import type { Item } from "./data"

function AddDeviceDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon className="mr-2 size-4" />
          添加设备
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>添加新设备</DialogTitle>
          <DialogDescription>
            填写以下信息以添加新的信控设备。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              设备名称
            </Label>
            <Input
              id="name"
              placeholder="例如：路口-01主控"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="serialNumber" className="text-right">
              设备编号
            </Label>
            <Input
              id="serialNumber"
              placeholder="请输入设备唯一编号"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="location" className="text-right">
              所属路口
            </Label>
            <Input
              id="location"
              placeholder="例如：中山路与南京路交叉口"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="status" className="text-right">
              状态
            </Label>
            <Select>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="选择初始状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="在线">在线</SelectItem>
                <SelectItem value="离线">离线</SelectItem>
                <SelectItem value="故障">故障</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <DialogTrigger asChild>
            <Button variant="outline">取消</Button>
          </DialogTrigger>
          <Button onClick={noop}>确认添加</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function Toolbar({ table }: { table: Table<Item> }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const isFiltered = table.getState().columnFilters.length > 0
  const nameFilter = (table.getColumn("name")?.getFilterValue() as string) ?? ""

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-1 items-center space-x-2">
        <div className="relative">
          <ListFilterIcon className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            ref={inputRef}
            placeholder="搜索设备名称..."
            value={nameFilter}
            onChange={(event) =>
              table.getColumn("name")?.setFilterValue(event.target.value)
            }
            className="h-9 w-[150px] pl-9 lg:w-[250px]"
          />
          {nameFilter ? (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-1/2 right-1 size-6 -translate-y-1/2"
              onClick={() => table.getColumn("name")?.setFilterValue("")}
            >
              <CircleXIcon className="size-4" />
            </Button>
          ) : null}
        </div>
        {table.getColumn("status") && (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="h-9">
                <FilterIcon className="mr-2 size-4" />
                状态
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-2" align="start">
              <div className="space-y-1">
                {["在线", "离线", "故障"].map((status) => (
                  <div
                    key={status}
                    className="hover:bg-muted flex items-center gap-2 rounded px-2 py-1.5"
                  >
                    <Checkbox
                      id={`status-${status}`}
                      checked={(
                        (table
                          .getColumn("status")
                          ?.getFilterValue() as string[]) ?? []
                      ).includes(status)}
                      onCheckedChange={(checked) => {
                        const currentFilter =
                          (table
                            .getColumn("status")
                            ?.getFilterValue() as string[]) ?? []
                        const newFilter = checked
                          ? [...currentFilter, status]
                          : currentFilter.filter((s) => s !== status)
                        table
                          .getColumn("status")
                          ?.setFilterValue(
                            newFilter.length ? newFilter : undefined,
                          )
                      }}
                    />
                    <Label
                      htmlFor={`status-${status}`}
                      className="flex-1 cursor-pointer font-normal"
                    >
                      {status}
                    </Label>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        )}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-9 px-2 lg:px-3"
          >
            重置
            <CircleXIcon className="ml-2 size-4" />
          </Button>
        )}
      </div>
      <div className="flex items-center space-x-2">
        {table.getSelectedRowModel().rows.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <TrashIcon className="mr-2 size-4" />
                删除 ({table.getSelectedRowModel().rows.length})
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>确认删除</AlertDialogTitle>
                <AlertDialogDescription>
                  您确定要删除选中的 {table.getSelectedRowModel().rows.length}{" "}
                  个设备吗？此操作无法撤销。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction
                  onClick={noop}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  确认删除
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto hidden h-9 lg:flex">
              <Columns3Icon className="mr-2 size-4" />
              视图
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>切换列</DropdownMenuLabel>
            {table
              .getAllColumns()
              .filter(
                (column) =>
                  typeof column.accessorFn !== "undefined" &&
                  column.getCanHide(),
              )
              .map((column) => {
                const columnMap: Record<string, string> = {
                  name: "设备名称",
                  serialNumber: "设备编号",
                  location: "所属路口",
                  status: "状态",
                  lastOnlineTime: "最后更新时间",
                }
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {columnMap[column.id] ?? column.id}
                  </DropdownMenuCheckboxItem>
                )
              })}
          </DropdownMenuContent>
        </DropdownMenu>
        <AddDeviceDialog />
      </div>
    </div>
  )
}
