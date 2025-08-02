"use client"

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
import { cn } from "@/lib/utils"
import type { Table } from "@tanstack/react-table"
import { noop } from "es-toolkit"
import {
  CircleAlertIcon,
  CircleXIcon,
  Columns3Icon,
  FilterIcon,
  PinOffIcon,
  SearchIcon,
  Settings2Icon,
} from "lucide-react"
import { useRef } from "react"
import type { Item } from "./data"

export default function Toolbar({ table }: { table: Table<Item> }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const nameFilterValue =
    (table.getColumn("name")?.getFilterValue() as string) ?? ""
  const isPinnedColumn = table.getColumn("isPinned")

  const selectedPinnedFilter =
    (isPinnedColumn?.getFilterValue() as boolean[] | undefined) ?? []

  const handlePinnedFilterChange = (checked: boolean, value: boolean) => {
    const currentFilter =
      (isPinnedColumn?.getFilterValue() as boolean[] | undefined) ?? []
    let newFilter: boolean[]
    if (checked) {
      newFilter = [...currentFilter, value]
    } else {
      newFilter = currentFilter.filter((v) => v !== value)
    }
    if (newFilter.length === 2 || newFilter.length === 0) {
      isPinnedColumn?.setFilterValue(undefined)
    } else {
      isPinnedColumn?.setFilterValue(newFilter)
    }
  }

  const pinnedOptions = [
    { label: "已固定", value: true },
    { label: "未固定", value: false },
  ]

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Input
            ref={inputRef}
            className={cn(
              "peer min-w-60 ps-9",
              Boolean(nameFilterValue) && "pe-9",
            )}
            placeholder="按变量名筛选..."
            value={nameFilterValue}
            onChange={(event) =>
              table.getColumn("name")?.setFilterValue(event.target.value)
            }
            type="text"
          />
          <div className="text-muted-foreground/80 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 peer-disabled:opacity-50">
            <SearchIcon size={16} aria-hidden="true" />
          </div>
          {Boolean(nameFilterValue) && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md"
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

        {isPinnedColumn && (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">
                <FilterIcon
                  className="-ms-1 opacity-60"
                  size={16}
                  aria-hidden="true"
                />
                固定状态
                {selectedPinnedFilter.length > 0 && (
                  <span className="bg-background text-muted-foreground/70 ms-2 -me-1 inline-flex h-5 max-h-full items-center rounded border px-1 font-[inherit] text-[0.625rem] font-medium">
                    {selectedPinnedFilter.length}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto min-w-36 p-3" align="start">
              <div className="space-y-3">
                <div className="text-muted-foreground text-xs font-medium">
                  按固定状态筛选
                </div>
                <div className="space-y-3">
                  {pinnedOptions.map((option, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Checkbox
                        id={`pinned-${i}`}
                        checked={selectedPinnedFilter.includes(option.value)}
                        onCheckedChange={(checked: boolean) =>
                          handlePinnedFilterChange(checked, option.value)
                        }
                      />
                      <Label htmlFor={`pinned-${i}`} className="font-normal">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Columns3Icon
                className="-ms-1 opacity-60"
                size={16}
                aria-hidden="true"
              />
              视图
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>切换列</DropdownMenuLabel>
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  className="capitalize"
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(!!value)}
                  onSelect={(event) => event.preventDefault()}
                >
                  {column.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center gap-3">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <Settings2Icon
                className="-ms-1 opacity-60"
                size={16}
                aria-hidden="true"
              />
              精度
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-3" align="end">
            <div className="space-y-2">
              <Label
                htmlFor="precision-input"
                className="text-muted-foreground text-xs font-medium"
              >
                设置小数位数
              </Label>
              <Input
                id="precision-input"
                type="number"
                min="0"
                max="10"
                defaultValue="4"
                className="w-24"
                onChange={noop}
              />
            </div>
          </PopoverContent>
        </Popover>

        {table.getSelectedRowModel().rows.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive"
              >
                <PinOffIcon
                  className="-ms-1 opacity-60"
                  size={16}
                  aria-hidden="true"
                />
                取消固定
                <span className="bg-destructive/10 text-destructive ms-2 -me-1 inline-flex h-5 max-h-full items-center rounded border border-transparent px-1 font-[inherit] text-[0.625rem] font-medium">
                  {table.getSelectedRowModel().rows.length}
                </span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <div className="flex flex-col gap-2 max-sm:items-center sm:flex-row sm:gap-4">
                <div
                  className="border-destructive/50 text-destructive flex size-9 shrink-0 items-center justify-center rounded-full border"
                  aria-hidden="true"
                >
                  <CircleAlertIcon className="opacity-80" size={16} />
                </div>
                <AlertDialogHeader>
                  <AlertDialogTitle>确定要取消固定吗？</AlertDialogTitle>
                  <AlertDialogDescription>
                    此操作将取消固定 {table.getSelectedRowModel().rows.length}{" "}
                    个选中的变量。
                  </AlertDialogDescription>
                </AlertDialogHeader>
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction
                  onClick={noop}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  确认
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  )
}
