"use client"

import { fakerZH_CN as faker } from "@faker-js/faker"
import { PlusCircle, Search } from "lucide-react"
import React, { useState, useEffect, useMemo } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

// --- 类型定义 ---
interface Permission {
  id: string
  name: string
  children?: Permission[]
}

interface Role {
  id: string
  name: string
  description: string
  permissionIds: Set<string>
}

// --- 模拟数据 ---
const ALL_PERMISSIONS: Permission[] = [
  {
    id: "dashboard",
    name: "仪表盘",
    children: [
      { id: "dashboard:view", name: "查看仪表盘" },
      { id: "dashboard:analytics", name: "查看分析" },
    ],
  },
  {
    id: "user",
    name: "用户管理",
    children: [
      { id: "user:list", name: "查看用户列表" },
      { id: "user:create", name: "创建用户" },
      { id: "user:edit", name: "编辑用户" },
      { id: "user:delete", name: "删除用户" },
    ],
  },
  {
    id: "role",
    name: "角色管理",
    children: [
      { id: "role:list", name: "查看角色列表" },
      { id: "role:create", name: "创建角色" },
      { id: "role:edit", name: "编辑角色" },
      { id: "role:delete", name: "删除角色" },
    ],
  },
  {
    id: "content",
    name: "内容管理",
    children: [
      { id: "content:publish", name: "发布内容" },
      { id: "content:review", name: "审核内容" },
      { id: "content:manage", name: "管理所有内容" },
    ],
  },
]

const MOCK_ROLES: Role[] = [
  {
    id: "role-1",
    name: "超级管理员",
    description: "拥有系统所有权限的最高级别角色。",
    permissionIds: new Set(
      ALL_PERMISSIONS.flatMap((p) => [
        p.id,
        ...(p.children?.map((c) => c.id) ?? []),
      ]),
    ),
  },
  {
    id: "role-2",
    name: "内容编辑",
    description: "负责创建、编辑和发布网站内容。",
    permissionIds: new Set([
      "dashboard",
      "dashboard:view",
      "content",
      "content:publish",
    ]),
  },
  {
    id: "role-3",
    name: "用户运营",
    description: "管理用户信息，但不能进行删除操作。",
    permissionIds: new Set(["user", "user:list", "user:create", "user:edit"]),
  },
  {
    id: "role-4",
    name: "访客",
    description: "仅拥有最基本的查看权限。",
    permissionIds: new Set(["dashboard", "dashboard:view"]),
  },
]

// --- 页面组件 ---

const PageActions = ({ onNewRole }: { onNewRole: () => void }) => {
  return (
    <div className="p-4">
      <Button className="w-full" onClick={onNewRole}>
        <PlusCircle className="mr-2 h-4 w-4" />
        新建角色
      </Button>
    </div>
  )
}

const RoleList = ({
  roles,
  searchTerm,
  setSearchTerm,
  selectedRoleId,
  onSelectRole,
}: {
  roles: Role[]
  searchTerm: string
  setSearchTerm: (term: string) => void
  selectedRoleId: string | null
  onSelectRole: (id: string) => void
}) => {
  const filteredRoles = roles.filter((role) =>
    role.name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <Card className="h-full border-0 shadow-none">
      <CardHeader className="p-4">
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2" />
          <Input
            placeholder="搜索角色..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </CardHeader>
      <Separator />
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-200px)]">
          {filteredRoles.length > 0 ? (
            <div className="p-2">
              {filteredRoles.map((role) => (
                <div
                  key={role.id}
                  onClick={() => onSelectRole(role.id)}
                  className={cn(
                    "cursor-pointer rounded-md px-3 py-2 text-sm font-medium",
                    "hover:bg-accent",
                    selectedRoleId === role.id &&
                      "bg-primary text-primary-foreground",
                  )}
                >
                  {role.name}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-muted-foreground p-4 text-center text-sm">
              暂无数据
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

const PermissionConfigurator = ({
  selectedRoleId,
  roles,
  permissions,
}: {
  selectedRoleId: string | null
  roles: Role[]
  permissions: Permission[]
}) => {
  const [roleName, setRoleName] = useState("")
  const [roleDescription, setRoleDescription] = useState("")
  const [checkedPermissions, setCheckedPermissions] = useState<Set<string>>(
    new Set(),
  )

  const isNewRole = selectedRoleId === null

  const getDescendantIds = (permissionId: string): string[] => {
    const permission = permissions.find((p) => p.id === permissionId)
    if (!permission || !permission.children) return []
    return permission.children.map((child) => child.id)
  }

  useEffect(() => {
    if (isNewRole) {
      setRoleName("")
      setRoleDescription("")
      setCheckedPermissions(new Set())
    } else {
      const role = roles.find((r) => r.id === selectedRoleId)
      if (role) {
        setRoleName(role.name)
        setRoleDescription(role.description)
        setCheckedPermissions(new Set(role.permissionIds))
      }
    }
  }, [selectedRoleId, roles, isNewRole])

  const handlePermissionChange = (permissionId: string, isChecked: boolean) => {
    const newChecked = new Set(checkedPermissions)
    const descendants = getDescendantIds(permissionId)

    const toggle = (id: string, check: boolean) =>
      check ? newChecked.add(id) : newChecked.delete(id)

    toggle(permissionId, isChecked)
    descendants.forEach((id) => toggle(id, isChecked))

    // Update parent state
    permissions.forEach((parent) => {
      if (parent.children?.some((child) => child.id === permissionId)) {
        const childIds = parent.children.map((c) => c.id)
        const allChildrenChecked = childIds.every((id) => newChecked.has(id))
        toggle(parent.id, allChildrenChecked)
      }
    })

    setCheckedPermissions(newChecked)
  }

  const PermissionNode = ({ permission }: { permission: Permission }) => {
    const childIds = useMemo(
      () => (permission.children || []).map((c) => c.id),
      [permission.children],
    )
    const checkedChildrenCount = useMemo(
      () => childIds.filter((id) => checkedPermissions.has(id)).length,
      [childIds, checkedPermissions],
    )

    const isChecked = checkedPermissions.has(permission.id)
    const isIndeterminate =
      !isChecked &&
      checkedChildrenCount > 0 &&
      checkedChildrenCount < childIds.length

    return (
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Checkbox
            id={permission.id}
            checked={isChecked}
            onCheckedChange={(checked) =>
              handlePermissionChange(permission.id, !!checked)
            }
          />
          <Label htmlFor={permission.id} className="font-semibold">
            {permission.name}
          </Label>
        </div>
        {permission.children && (
          <div className="ml-6 space-y-2 border-l pl-4">
            {permission.children.map((child) => (
              <div key={child.id} className="flex items-center space-x-2">
                <Checkbox
                  id={child.id}
                  checked={checkedPermissions.has(child.id)}
                  onCheckedChange={(checked) =>
                    handlePermissionChange(child.id, !!checked)
                  }
                />
                <Label htmlFor={child.id}>{child.name}</Label>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{isNewRole ? "新建角色" : "编辑角色权限"}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="role-name">角色名称</Label>
          <Input
            id="role-name"
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            placeholder="例如：内容管理员"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="role-desc">角色描述</Label>
          <Input
            id="role-desc"
            value={roleDescription}
            onChange={(e) => setRoleDescription(e.target.value)}
            placeholder="输入角色的简要描述"
          />
        </div>
        <Separator />
        <div className="space-y-4">
          <h3 className="text-lg font-medium">权限配置</h3>
          <ScrollArea className="h-[calc(100vh-450px)]">
            <div className="space-y-4 p-1">
              {permissions.map((permission) => (
                <PermissionNode key={permission.id} permission={permission} />
              ))}
            </div>
          </ScrollArea>
        </div>
        <div className="flex justify-end space-x-2 pt-4">
          <Button variant="outline" onClick={() => {}}>
            取消
          </Button>
          <Button onClick={() => {}}>保存</Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default function RolePermissionPage() {
  const [roles] = useState<Role[]>(MOCK_ROLES)
  const [permissions] = useState<Permission[]>(ALL_PERMISSIONS)
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(
    roles[0]?.id ?? null,
  )
  const [searchTerm, setSearchTerm] = useState("")

  const handleNewRole = () => {
    setSelectedRoleId(null)
  }

  return (
    <div className="bg-background grid h-screen grid-cols-[300px_1fr]">
      <div className="flex flex-col border-r">
        <PageActions onNewRole={handleNewRole} />
        <Separator />
        <RoleList
          roles={roles}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedRoleId={selectedRoleId}
          onSelectRole={setSelectedRoleId}
        />
      </div>
      <div className="p-6">
        <PermissionConfigurator
          selectedRoleId={selectedRoleId}
          roles={roles}
          permissions={permissions}
        />
      </div>
    </div>
  )
}
