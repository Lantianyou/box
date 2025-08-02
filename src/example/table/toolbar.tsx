import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTrigger,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog"
import { useRef, useState } from "react"
import { cn } from "@/lib/utils"
import {
  ListFilterIcon,
  PlusIcon,
  CircleXIcon,
  FilterIcon,
  Columns3Icon,
  TrashIcon,
  CircleAlertIcon,
} from "lucide-react"
import { noop } from "es-toolkit"
import { Table } from "@tanstack/react-table"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Item } from "./data"

function TableActions() {
  const [showAddUserDialog, setShowAddUserDialog] = useState(false)
  const handleAddUser = () => {
    setShowAddUserDialog(false)
  }

  return (
    <Dialog open={showAddUserDialog} onOpenChange={setShowAddUserDialog}>
      <DialogTrigger asChild>
        <Button className="ml-auto" variant="outline">
          <PlusIcon className="-ms-1 opacity-60" size={16} aria-hidden="true" />
          添加用户
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>添加新用户</DialogTitle>
          <DialogDescription>
            在下面填写用户信息以添加新用户。
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">姓名</Label>
            <Input id="name" placeholder="请输入用户姓名" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">邮箱</Label>
            <Input id="email" type="email" placeholder="请输入邮箱地址" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">位置</Label>
            <Input id="location" placeholder="请输入位置" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="flag">国家代码</Label>
            <Input id="flag" placeholder="如: CN, US, UK" maxLength={2} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">状态</Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="balance">余额</Label>
            <Input
              id="balance"
              type="number"
              step="0.01"
              min="0"
              placeholder="请输入余额"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setShowAddUserDialog(false)
            }}
          >
            取消
          </Button>
          <Button onClick={handleAddUser}>添加用户</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function Toolbar({ table }: { table: Table<Item> }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const statusColumn = table.getColumn("status")
  const uniqueStatusValues = statusColumn
    ? Array.from(statusColumn.getFacetedUniqueValues().keys()).sort()
    : []

  const statusCounts = statusColumn
    ? statusColumn.getFacetedUniqueValues()
    : new Map()

  const selectedStatuses =
    (table.getColumn("status")?.getFilterValue() as string[]) ?? []

  const handleStatusChange = (checked: boolean, value: string) => {
    const filterValue =
      (table.getColumn("status")?.getFilterValue() as string[]) ?? []
    const newFilterValue = checked
      ? [...filterValue, value]
      : filterValue.filter((v) => v !== value)

    table
      .getColumn("status")
      ?.setFilterValue(newFilterValue.length ? newFilterValue : undefined)
  }

  const nameFilterValue =
    (table.getColumn("name")?.getFilterValue() as string) ?? ""

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="relative">
          <Input
            ref={inputRef}
            className={cn(
              "peer min-w-60 ps-9",
              Boolean(nameFilterValue) && "pe-9",
            )}
            placeholder="按姓名或邮箱筛选..."
            value={nameFilterValue}
            onChange={(event) =>
              table.getColumn("name")?.setFilterValue(event.target.value)
            }
            type="text"
          />
          <div className="text-muted-foreground/80 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 peer-disabled:opacity-50">
            <ListFilterIcon size={16} aria-hidden="true" />
          </div>
          {Boolean(nameFilterValue) && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md"
              aria-label="清除筛选"
              onClick={() => {
                table.getColumn("name")?.setFilterValue("")
                if (inputRef.current) {
                  inputRef.current.focus()
                }
              }}
            >
              <CircleXIcon size={16} aria-hidden="true" />
            </Button>
          )}
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <FilterIcon
                className="-ms-1 opacity-60"
                size={16}
                aria-hidden="true"
              />
              状态
              {selectedStatuses.length > 0 && (
                <span className="bg-background text-muted-foreground/70 -me-1 inline-flex h-5 max-h-full items-center rounded border px-1 font-[inherit] text-[0.625rem] font-medium">
                  {selectedStatuses.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto min-w-36 p-3" align="start">
            <div className="space-y-3">
              <div className="text-muted-foreground text-xs font-medium">
                筛选
              </div>
              <div className="space-y-3">
                {uniqueStatusValues.map((value, i) => (
                  <div key={value} className="flex items-center gap-2">
                    <Checkbox
                      id={`${i}`}
                      checked={selectedStatuses.includes(value)}
                      onCheckedChange={(checked: boolean) =>
                        handleStatusChange(checked, value)
                      }
                    />
                    <Label
                      htmlFor={`${i}`}
                      className="flex grow justify-between gap-2 font-normal"
                    >
                      {value}
                      <span className="text-muted-foreground ms-2 text-xs">
                        {statusCounts.get(value)}
                      </span>
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>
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
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                    onSelect={(event) => event.preventDefault()}
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                )
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="flex items-center gap-3">
        {table.getSelectedRowModel().rows.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button className="ml-auto" variant="outline">
                <TrashIcon
                  className="-ms-1 opacity-60"
                  size={16}
                  aria-hidden="true"
                />
                删除
                <span className="bg-background text-muted-foreground/70 -me-1 inline-flex h-5 max-h-full items-center rounded border px-1 font-[inherit] text-[0.625rem] font-medium">
                  {table.getSelectedRowModel().rows.length}
                </span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <div className="flex flex-col gap-2 max-sm:items-center sm:flex-row sm:gap-4">
                <div
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border"
                  aria-hidden="true"
                >
                  <CircleAlertIcon className="opacity-80" size={16} />
                </div>
                <AlertDialogHeader>
                  <AlertDialogTitle>您确定要执行此操作吗？</AlertDialogTitle>
                  <AlertDialogDescription>
                    此操作无法撤销。这将永久删除{" "}
                    {table.getSelectedRowModel().rows.length} 个选中的{" "}
                    {table.getSelectedRowModel().rows.length === 1
                      ? "行"
                      : "行"}
                    。
                  </AlertDialogDescription>
                </AlertDialogHeader>
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction onClick={noop}>删除</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        <TableActions />
      </div>
    </div>
  )
}
