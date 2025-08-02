"use client"

import { useRef, useState } from "react"
import type { Table } from "@tanstack/react-table"
import {
  CircleXIcon,
  DownloadIcon,
  FilterIcon,
  ListFilterIcon,
  PlusIcon,
} from "lucide-react"
import { noop } from "es-toolkit"

import type { Item } from "./data"
import { cn } from "@/lib/utils"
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

function AddIntersectionDialog() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon className="-ms-1 size-4" />
          添加交叉口
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>添加新交叉口</DialogTitle>
          <DialogDescription>
            填写以下信息以添加新的交叉口位置。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              名称
            </Label>
            <Input
              id="name"
              placeholder="例如: 中山路与黄兴路交叉口"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="longitude" className="text-right">
              经度
            </Label>
            <Input
              id="longitude"
              type="number"
              placeholder="例如: 116.404"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="latitude" className="text-right">
              纬度
            </Label>
            <Input
              id="latitude"
              type="number"
              placeholder="例如: 39.915"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="congestion" className="text-right">
              拥堵程度
            </Label>
            <Select>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="选择拥堵程度" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">低</SelectItem>
                <SelectItem value="medium">中</SelectItem>
                <SelectItem value="high">高</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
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
  const nameFilterValue =
    (table.getColumn("name")?.getFilterValue() as string) ?? ""

  const congestionColumn = table.getColumn("congestion")
  const uniqueCongestionValues = congestionColumn
    ? Array.from(congestionColumn.getFacetedUniqueValues().keys()).sort()
    : []
  const selectedCongestion =
    (congestionColumn?.getFilterValue() as string[]) ?? []

  const handleCongestionChange = (checked: boolean, value: string) => {
    const currentFilter = (congestionColumn?.getFilterValue() as string[]) ?? []
    const newFilter = checked
      ? [...currentFilter, value]
      : currentFilter.filter((v) => v !== value)
    congestionColumn?.setFilterValue(newFilter.length ? newFilter : undefined)
  }

  const congestionLabels: Record<string, string> = {
    low: "低",
    medium: "中",
    high: "高",
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <ListFilterIcon
            size={16}
            aria-hidden="true"
            className="text-muted-foreground/80 pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
          />
          <Input
            ref={inputRef}
            placeholder="按交叉口名称筛选..."
            value={nameFilterValue}
            onChange={(event) =>
              table.getColumn("name")?.setFilterValue(event.target.value)
            }
            className={cn("w-60 ps-9", nameFilterValue && "pe-9")}
          />
          {nameFilterValue && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-1/2 right-0 h-full -translate-y-1/2 px-3"
              aria-label="清除筛选"
              onClick={() => {
                table.getColumn("name")?.setFilterValue("")
                inputRef.current?.focus()
              }}
            >
              <CircleXIcon size={16} aria-hidden="true" />
            </Button>
          )}
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="gap-1">
              <FilterIcon size={14} />
              <span>拥堵程度</span>
              {selectedCongestion.length > 0 && (
                <span className="bg-muted text-muted-foreground -me-1 ml-1 flex h-5 items-center justify-center rounded-full px-2 text-xs font-bold">
                  {selectedCongestion.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-3" align="start">
            <div className="space-y-2">
              <p className="text-muted-foreground text-sm">按拥堵程度筛选</p>
              <div className="space-y-2">
                {uniqueCongestionValues.map((value) => (
                  <div key={value} className="flex items-center gap-2">
                    <Checkbox
                      id={`congestion-${value}`}
                      checked={selectedCongestion.includes(value)}
                      onCheckedChange={(checked) => {
                        handleCongestionChange(Boolean(checked), value)
                      }}
                    />
                    <Label
                      htmlFor={`congestion-${value}`}
                      className="font-normal"
                    >
                      {congestionLabels[value] ?? value}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={noop}>
          <DownloadIcon className="-ms-1 size-4" />
          批量导出
        </Button>
        <AddIntersectionDialog />
      </div>
    </div>
  )
}
