"use client"

import React, { useState, useMemo } from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { toast } from "sonner"
import { Search, Trash2, Edit, PlusCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

// --- Mock Data Generation ---
const deviceStatus = ["在线", "离线", "故障"]
const intersections = Array.from({ length: 5 }, () =>
  faker.location.streetAddress(false),
)

const createDevice = () => ({
  id: faker.string.uuid(),
  name: `摄像头-${faker.string.alphanumeric(4)}`,
  code: `CAM${faker.string.numeric(8)}`,
  status: faker.helpers.arrayElement(deviceStatus),
  intersection: faker.helpers.arrayElement(intersections),
  ip: faker.internet.ip(),
  model: `型号-${faker.string.alphanumeric({ length: 3, casing: "upper" })}`,
  lastUpdated: faker.date.recent({ days: 30 }),
  remarks: faker.lorem.sentence(),
})

const MOCK_DEVICES = Array.from({ length: 55 }, createDevice)

// --- Type Definitions ---
type Device = (typeof MOCK_DEVICES)[0]

// --- Zod Schema for Form Validation ---
const deviceFormSchema = z.object({
  name: z.string().min(1, "设备名称不能为空"),
  code: z.string().min(1, "设备编号不能为空"),
  model: z.string().optional(),
  intersection: z.string().min(1, "请选择安装路口"),
  ip: z
    .string()
    .ip({ version: "v4", message: "无效的IP地址" })
    .optional()
    .or(z.literal("")),
  remarks: z.string().optional(),
})

// --- Reusable Components ---

const DeviceFilter = ({
  filters,
  onFilterChange,
  onQuery,
  onReset,
  intersections,
}) => (
  <div className="bg-card text-card-foreground flex flex-col gap-4 rounded-lg border p-4">
    <h3 className="font-semibold">筛选查询</h3>
    <Input
      placeholder="设备名称/编号"
      value={filters.search}
      onChange={(e) => onFilterChange("search", e.target.value)}
      className="w-full"
    />
    <Select
      value={filters.status}
      onValueChange={(value) => onFilterChange("status", value)}
    >
      <SelectTrigger>
        <SelectValue placeholder="设备状态" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">全部状态</SelectItem>
        {deviceStatus.map((s) => (
          <SelectItem key={s} value={s}>
            {s}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
    <Select
      value={filters.intersection}
      onValueChange={(value) => onFilterChange("intersection", value)}
    >
      <SelectTrigger>
        <SelectValue placeholder="所属路口" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">全部路口</SelectItem>
        {intersections.map((i) => (
          <SelectItem key={i} value={i}>
            {i}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
    <div className="flex gap-2">
      <Button onClick={onQuery} className="flex-1">
        <Search className="mr-2 h-4 w-4" />
        查询
      </Button>
      <Button onClick={onReset} variant="outline" className="flex-1">
        重置
      </Button>
    </div>
  </div>
)

const DeviceActions = ({ onAdd, onBatchDelete, isBatchDeleteDisabled }) => (
  <div className="mb-4 flex justify-end gap-2">
    <Button onClick={onAdd}>
      <PlusCircle className="mr-2 h-4 w-4" />
      新增设备
    </Button>
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" disabled={isBatchDeleteDisabled}>
          <Trash2 className="mr-2 h-4 w-4" />
          批量删除
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认删除吗？</AlertDialogTitle>
          <AlertDialogDescription>
            此操作将永久删除所选设备，操作无法撤销。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction onClick={onBatchDelete}>确定</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
)

const DeviceTable = ({
  devices,
  selected,
  onSelectionChange,
  onEdit,
  onDelete,
}) => {
  const handleSelectAll = (checked) => {
    onSelectionChange(checked ? devices.map((d) => d.id) : [])
  }

  const handleSelectOne = (id, checked) => {
    onSelectionChange(
      checked ? [...selected, id] : selected.filter((sId) => sId !== id),
    )
  }

  const isAllSelected = devices.length > 0 && selected.length === devices.length

  const getStatusBadge = (status) => {
    switch (status) {
      case "在线":
        return (
          <Badge variant="default" className="bg-green-500">
            在线
          </Badge>
        )
      case "离线":
        return <Badge variant="secondary">离线</Badge>
      case "故障":
        return <Badge variant="destructive">故障</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[50px]">
              <Checkbox
                checked={isAllSelected}
                onCheckedChange={handleSelectAll}
              />
            </TableHead>
            <TableHead>设备名称</TableHead>
            <TableHead>设备编号</TableHead>
            <TableHead>设备状态</TableHead>
            <TableHead>所属路口</TableHead>
            <TableHead>IP地址</TableHead>
            <TableHead>更新时间</TableHead>
            <TableHead className="text-center">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {devices.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="h-24 text-center">
                暂无数据
              </TableCell>
            </TableRow>
          ) : (
            devices.map((device) => (
              <TableRow key={device.id}>
                <TableCell>
                  <Checkbox
                    checked={selected.includes(device.id)}
                    onCheckedChange={(checked) =>
                      handleSelectOne(device.id, checked)
                    }
                  />
                </TableCell>
                <TableCell>{device.name}</TableCell>
                <TableCell>{device.code}</TableCell>
                <TableCell>{getStatusBadge(device.status)}</TableCell>
                <TableCell>{device.intersection}</TableCell>
                <TableCell>{device.ip}</TableCell>
                <TableCell>
                  {new Date(device.lastUpdated).toLocaleDateString()}
                </TableCell>
                <TableCell className="flex justify-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(device)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          确认删除设备 {device.name} 吗？
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          此操作无法撤销。
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>取消</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => onDelete([device.id])}
                        >
                          确定
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}

const DevicePagination = ({
  total,
  page,
  perPage,
  onPageChange,
  onPerPageChange,
}) => {
  const totalPages = Math.ceil(total / perPage)
  return (
    <div className="mt-4 flex items-center justify-between">
      <div className="text-muted-foreground text-sm">共 {total} 条记录</div>
      <div className="flex items-center gap-4">
        <Select
          value={String(perPage)}
          onValueChange={(val) => onPerPageChange(Number(val))}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[10, 20, 50].map((val) => (
              <SelectItem key={val} value={String(val)}>
                {val} 条/页
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            上一页
          </Button>
          <span>
            第 {page} / {totalPages > 0 ? totalPages : 1} 页
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            下一页
          </Button>
        </div>
      </div>
    </div>
  )
}

const DeviceFormModal = ({
  isOpen,
  onOpenChange,
  device,
  onSubmit,
  intersections,
}) => {
  const isEditing = !!device
  const form = useForm({
    resolver: zodResolver(deviceFormSchema),
    defaultValues: useMemo(
      () => ({
        name: device?.name || "",
        code: device?.code || "",
        model: device?.model || "",
        intersection: device?.intersection || "",
        ip: device?.ip || "",
        remarks: device?.remarks || "",
      }),
      [device],
    ),
  })

  React.useEffect(() => {
    form.reset(
      isEditing
        ? {
            name: device.name,
            code: device.code,
            model: device.model,
            intersection: device.intersection,
            ip: device.ip,
            remarks: device.remarks,
          }
        : {
            name: "",
            code: `CAM${faker.string.numeric(8)}`,
            model: "",
            intersection: "",
            ip: "",
            remarks: "",
          },
    )
  }, [device, isEditing, form])

  const handleSubmit = (values) => {
    onSubmit(values, device?.id)
    onOpenChange(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "编辑设备" : "新增设备"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="grid gap-4 py-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>设备名称</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>设备编号</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={isEditing} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>设备型号</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="intersection"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>安装路口</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="请选择路口" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {intersections.map((i) => (
                          <SelectItem key={i} value={i}>
                            {i}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ip"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>IP地址</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="remarks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>备注</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  取消
                </Button>
              </DialogClose>
              <Button type="submit">确定</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

// --- Main Page Component ---
export default function Page() {
  const [allDevices, setAllDevices] = useState(MOCK_DEVICES)
  const [filteredDevices, setFilteredDevices] = useState(MOCK_DEVICES)
  const [selectedIds, setSelectedIds] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDevice, setEditingDevice] = useState(null)
  const [pagination, setPagination] = useState({ page: 1, perPage: 10 })
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    intersection: "all",
  })

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const handleQuery = () => {
    let result = allDevices
    if (filters.search) {
      result = result.filter(
        (d) =>
          d.name.includes(filters.search) || d.code.includes(filters.search),
      )
    }
    if (filters.status !== "all") {
      result = result.filter((d) => d.status === filters.status)
    }
    if (filters.intersection !== "all") {
      result = result.filter((d) => d.intersection === filters.intersection)
    }
    setFilteredDevices(result)
    setPagination({ ...pagination, page: 1 })
    setSelectedIds([])
  }

  const handleReset = () => {
    setFilters({ search: "", status: "all", intersection: "all" })
    setFilteredDevices(allDevices)
    setPagination({ ...pagination, page: 1 })
    setSelectedIds([])
  }

  const handleAddClick = () => {
    setEditingDevice(null)
    setIsModalOpen(true)
  }

  const handleEditClick = (device) => {
    setEditingDevice(device)
    setIsModalOpen(true)
  }

  const handleDelete = (ids) => {
    const newDevices = allDevices.filter((d) => !ids.includes(d.id))
    setAllDevices(newDevices)
    setFilteredDevices(newDevices) // Refresh filtered list
    setSelectedIds([])
    toast.success(`成功删除 ${ids.length} 台设备`)
  }

  const handleBatchDelete = () => {
    handleDelete(selectedIds)
  }

  const handleFormSubmit = (data, id) => {
    if (id) {
      // Editing
      const updatedDevices = allDevices.map((d) =>
        d.id === id ? { ...d, ...data, lastUpdated: new Date() } : d,
      )
      setAllDevices(updatedDevices)
      setFilteredDevices(updatedDevices)
      toast.success("设备信息更新成功")
    } else {
      // Adding
      const newDevice = { ...createDevice(), ...data, id: faker.string.uuid() }
      const updatedDevices = [newDevice, ...allDevices]
      setAllDevices(updatedDevices)
      setFilteredDevices(updatedDevices)
      toast.success("设备新增成功")
    }
  }

  const paginatedDevices = useMemo(() => {
    const start = (pagination.page - 1) * pagination.perPage
    const end = start + pagination.perPage
    return filteredDevices.slice(start, end)
  }, [filteredDevices, pagination])

  return (
    <div className="bg-muted/40 flex h-full gap-4 p-4">
      <aside className="w-1/4 min-w-[280px]">
        <DeviceFilter
          filters={filters}
          onFilterChange={handleFilterChange}
          onQuery={handleQuery}
          onReset={handleReset}
          intersections={intersections}
        />
      </aside>
      <main className="flex flex-1 flex-col">
        <DeviceActions
          onAdd={handleAddClick}
          onBatchDelete={handleBatchDelete}
          isBatchDeleteDisabled={selectedIds.length === 0}
        />
        <div className="bg-card flex flex-1 flex-col rounded-lg p-4">
          <DeviceTable
            devices={paginatedDevices}
            selected={selectedIds}
            onSelectionChange={setSelectedIds}
            onEdit={handleEditClick}
            onDelete={handleDelete}
          />
          <DevicePagination
            total={filteredDevices.length}
            page={pagination.page}
            perPage={pagination.perPage}
            onPageChange={(page) => setPagination((p) => ({ ...p, page }))}
            onPerPageChange={(perPage) => setPagination({ page: 1, perPage })}
          />
        </div>
      </main>
      <DeviceFormModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        device={editingDevice}
        onSubmit={handleFormSubmit}
        intersections={intersections}
      />
    </div>
  )
}
