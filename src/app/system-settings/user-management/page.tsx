"use client"

import { useState, useEffect, useMemo } from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { format } from "date-fns"
import { Plus, Search, Trash2, Edit, X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"

type User = {
  id: string
  username: string
  name: string
  department: string
  role: "系统管理员" | "流量管理员" | "普通用户"
  status: "启用" | "禁用"
  createdAt: Date
}

const mockUsers: User[] = Array.from({ length: 12 }, () => ({
  id: faker.string.uuid(),
  username: faker.internet.userName(),
  name: faker.person.fullName(),
  department: faker.commerce.department() + "部",
  role: faker.helpers.arrayElement(["系统管理员", "流量管理员", "普通用户"]),
  status: faker.helpers.arrayElement(["启用", "禁用"]),
  createdAt: faker.date.past(),
}))

const userFormSchema = z
  .object({
    username: z.string().min(1, "用户名为必填项"),
    name: z.string().min(1, "姓名为必填项"),
    department: z.string().min(1, "部门为必填项"),
    role: z.enum(["系统管理员", "流量管理员", "普通用户"]),
    status: z.enum(["启用", "禁用"]),
    initialPassword: z.string().optional(),
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.initialPassword || data.confirmPassword) {
        return data.initialPassword === data.confirmPassword
      }
      return true
    },
    {
      message: "两次输入的密码不一致",
      path: ["confirmPassword"],
    },
  )

type UserFormValues = z.infer<typeof userFormSchema>

const UserFilterToolbar = ({ onFilter, onReset, onAddUser }) => {
  const [filters, setFilters] = useState({
    searchTerm: "",
    role: "all",
    status: "all",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({ ...prev, searchTerm: e.target.value }))
  }

  const handleSelectChange = (name: string) => (value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const handleQuery = () => {
    onFilter(filters)
  }

  const handleReset = () => {
    setFilters({ searchTerm: "", role: "all", status: "all" })
    onReset()
  }

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <Input
          placeholder="用户名/姓名"
          value={filters.searchTerm}
          onChange={handleInputChange}
          className="w-48"
        />
        <Select value={filters.role} onValueChange={handleSelectChange("role")}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="所有角色" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">所有角色</SelectItem>
            <SelectItem value="系统管理员">系统管理员</SelectItem>
            <SelectItem value="流量管理员">流量管理员</SelectItem>
            <SelectItem value="普通用户">普通用户</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={filters.status}
          onValueChange={handleSelectChange("status")}
        >
          <SelectTrigger className="w-32">
            <SelectValue placeholder="所有状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">所有状态</SelectItem>
            <SelectItem value="启用">启用</SelectItem>
            <SelectItem value="禁用">禁用</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={handleQuery}>
          <Search className="mr-2 h-4 w-4" />
          查询
        </Button>
        <Button variant="outline" onClick={handleReset}>
          <X className="mr-2 h-4 w-4" />
          重置
        </Button>
      </div>
      <Button onClick={onAddUser}>
        <Plus className="mr-2 h-4 w-4" />
        新增用户
      </Button>
    </div>
  )
}

const UserTable = ({ users, onEdit, onDelete }) => {
  return (
    <Card>
      <CardContent className="pt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>用户名</TableHead>
              <TableHead>姓名</TableHead>
              <TableHead>角色</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>创建时间</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length > 0 ? (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.role}</TableCell>
                  <TableCell>
                    <Badge
                      variant={user.status === "启用" ? "default" : "secondary"}
                    >
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {format(user.createdAt, "yyyy-MM-dd HH:mm")}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(user)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>确定要删除吗？</AlertDialogTitle>
                          <AlertDialogDescription>
                            此操作无法撤销。这将永久删除用户
                            <span className="font-semibold"> {user.name} </span>
                            的账户。
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>取消</AlertDialogCancel>
                          <AlertDialogAction onClick={() => onDelete(user.id)}>
                            确定
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  暂无数据
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

const UserFormModal = ({ isOpen, onOpenChange, user, onSave }) => {
  const isEditMode = !!user
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      username: "",
      name: "",
      department: "",
      role: "普通用户",
      status: "启用",
      initialPassword: "",
      confirmPassword: "",
    },
  })

  useEffect(() => {
    if (isEditMode) {
      form.reset(user)
    } else {
      form.reset()
    }
  }, [user, form, isEditMode])

  const handleSubmit = (values: UserFormValues) => {
    onSave(values, user?.id)
    onOpenChange(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "编辑用户" : "新增用户"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>用户名</FormLabel>
                  <FormControl>
                    <Input placeholder="请输入用户名" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>姓名</FormLabel>
                  <FormControl>
                    <Input placeholder="请输入姓名" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="department"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>部门</FormLabel>
                  <FormControl>
                    <Input placeholder="请输入部门" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>角色</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="请选择角色" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="系统管理员">系统管理员</SelectItem>
                      <SelectItem value="流量管理员">流量管理员</SelectItem>
                      <SelectItem value="普通用户">普通用户</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {!isEditMode && (
              <>
                <FormField
                  control={form.control}
                  name="initialPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>初始密码</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>确认密码</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>状态</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex space-x-4"
                    >
                      <FormItem className="flex items-center space-x-2">
                        <FormControl>
                          <RadioGroupItem value="启用" />
                        </FormControl>
                        <FormLabel className="font-normal">启用</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2">
                        <FormControl>
                          <RadioGroupItem value="禁用" />
                        </FormControl>
                        <FormLabel className="font-normal">禁用</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">
                  取消
                </Button>
              </DialogClose>
              <Button type="submit">确认</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default function Page() {
  const [users, setUsers] = useState<User[]>(mockUsers)
  const [filters, setFilters] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)

  const filteredUsers = useMemo(() => {
    if (!filters) return users
    return users.filter((user) => {
      const { searchTerm, role, status } = filters
      const termMatch =
        !searchTerm ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.name.toLowerCase().includes(searchTerm.toLowerCase())
      const roleMatch = role === "all" || user.role === role
      const statusMatch = status === "all" || user.status === status
      return termMatch && roleMatch && statusMatch
    })
  }, [users, filters])

  const handleFilter = (newFilters) => {
    setFilters(newFilters)
  }

  const handleReset = () => {
    setFilters(null)
  }

  const handleAddUser = () => {
    setEditingUser(null)
    setIsModalOpen(true)
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setIsModalOpen(true)
  }

  const handleDeleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((user) => user.id !== userId))
    toast.success("用户删除成功")
  }

  const handleSaveUser = (data: UserFormValues, userId?: string) => {
    if (userId) {
      // Edit mode
      setUsers((prev) =>
        prev.map((user) => (user.id === userId ? { ...user, ...data } : user)),
      )
      toast.success("用户更新成功")
    } else {
      // Add mode
      const newUser: User = {
        id: faker.string.uuid(),
        ...data,
        createdAt: new Date(),
      }
      setUsers((prev) => [newUser, ...prev])
      toast.success("用户新增成功")
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>用户筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <UserFilterToolbar
            onFilter={handleFilter}
            onReset={handleReset}
            onAddUser={handleAddUser}
          />
        </CardContent>
      </Card>
      <UserTable
        users={filteredUsers}
        onEdit={handleEditUser}
        onDelete={handleDeleteUser}
      />
      <UserFormModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        user={editingUser}
        onSave={handleSaveUser}
      />
    </div>
  )
}
