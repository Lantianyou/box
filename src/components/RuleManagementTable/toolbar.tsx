"use client"

import { useRef, useState } from "react"
import type { Table } from "@tanstack/react-table"
import {
  CircleXIcon,
  Columns3Icon,
  ListFilterIcon,
  PlusIcon,
  TrashIcon,
} from "lucide-react"
import { noop } from "es-toolkit"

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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Item } from "./data"

function CreateRuleDialog() {
  const [isOpen, setIsOpen] = useState(false)

  const handleCreate = () => {
    // In a real app, you'd handle form submission here.
    setIsOpen(false) // Close dialog on creation
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon className="-ms-1 me-2 size-4" />
          新建规则
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>新建告警规则</DialogTitle>
          <DialogDescription>
            请填写以下信息以创建一个新的告警规则。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="ruleName" className="text-right">
              规则名称
            </Label>
            <Input
              id="ruleName"
              placeholder="例如：CPU使用率过高"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="monitoredObject" className="text-right">
              监控对象
            </Label>
            <Input
              id="monitoredObject"
              placeholder="例如：服务器-PROD-01"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="triggerCondition" className="text-right">
              触发条件
            </Label>
            <Input
              id="triggerCondition"
              placeholder="例如：CPU使用率 > 90%"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="warningLevel" className="text-right">
              告警等级
            </Label>
            <Select>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="选择告警等级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="高">高</SelectItem>
                <SelectItem value="中">中</SelectItem>
                <SelectItem value="低">低</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            取消
          </Button>
          <Button onClick={handleCreate}>创建</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function Toolbar({ table }: { table: Table<Item> }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const ruleNameFilter =
    (table.getColumn("ruleName")?.getFilterValue() as string) ?? ""

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-1 items-center space-x-2">
        <div className="relative">
          <ListFilterIcon
            size={16}
            aria-hidden="true"
            className="text-muted-foreground/80 pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
          />
          <Input
            ref={inputRef}
            placeholder="按规则名称搜索..."
            value={ruleNameFilter}
            onChange={(event) =>
              table.getColumn("ruleName")?.setFilterValue(event.target.value)
            }
            className="h-9 w-[150px] ps-9 lg:w-[250px]"
          />
          {ruleNameFilter ? (
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-0 right-0 h-full px-3"
              aria-label="清除筛选"
              onClick={() => {
                table.getColumn("ruleName")?.setFilterValue("")
                inputRef.current?.focus()
              }}
            >
              <CircleXIcon size={16} aria-hidden="true" />
            </Button>
          ) : null}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-9">
              <Columns3Icon className="me-2 size-4" />
              视图
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>切换列</DropdownMenuLabel>
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                const columnMeta = column.columnDef.meta as
                  | { name?: string }
                  | undefined
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(Boolean(value))
                    }
                  >
                    {columnMeta?.name || column.id}
                  </DropdownMenuCheckboxItem>
                )
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center space-x-2">
        {table.getFilteredSelectedRowModel().rows.length > 0 ? (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <TrashIcon className="me-2 size-4" />
                删除 ({table.getFilteredSelectedRowModel().rows.length})
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>确认删除？</AlertDialogTitle>
                <AlertDialogDescription>
                  此操作无法撤销。这将永久删除所选的
                  {table.getFilteredSelectedRowModel().rows.length}
                  条规则。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction onClick={noop}>继续删除</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : null}
        <CreateRuleDialog />
      </div>
    </div>
  )
}
