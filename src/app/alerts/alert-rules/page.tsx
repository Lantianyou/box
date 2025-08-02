"use client"

import * as React from "react"
import { useState } from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import { Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import RuleManagementTable from "@/components/RuleManagementTable"

type Rule = {
  id: string
  name: string
  description: string
  status: "enabled" | "disabled"
  level: "critical" | "major" | "minor" | "info"
  lastModified: Date
}

const rules: Rule[] = Array.from({ length: 25 }, () => ({
  id: faker.string.uuid(),
  name:
    faker.helpers.arrayElement([
      "SQL注入风险",
      "跨站脚本攻击(XSS)漏洞",
      "敏感信息泄露",
      "失效的访问控制",
      "安全配置错误",
      "加密机制失效",
      "不安全的组件",
      "身份认证和会话管理缺陷",
    ]) + ` #${faker.number.int({ min: 1, max: 100 })}`,
  description: "这是一个关于规则的详细描述，解释了其目的和检测逻辑。",
  status: faker.helpers.arrayElement(["enabled", "disabled"]),
  level: faker.helpers.arrayElement(["critical", "major", "minor", "info"]),
  lastModified: faker.date.recent({ days: 30 }),
}))

type FilterSidebarProps = {
  keyword: string
  setKeyword: React.Dispatch<React.SetStateAction<string>>
  status: string
  setStatus: React.Dispatch<React.SetStateAction<string>>
  level: string
  setLevel: React.Dispatch<React.SetStateAction<string>>
  onReset: () => void
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({
  keyword,
  setKeyword,
  status,
  setStatus,
  level,
  setLevel,
  onReset,
}) => {
  return (
    <aside className="bg-background w-full max-w-xs flex-shrink-0 border-r">
      <div className="p-4">
        <Card>
          <CardHeader>
            <CardTitle>筛选条件</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="keyword" className="text-sm font-medium">
                关键字
              </label>
              <div className="relative">
                <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                <Input
                  id="keyword"
                  placeholder="按规则名称搜索..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="status" className="text-sm font-medium">
                状态
              </label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger id="status">
                  <SelectValue placeholder="选择状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  <SelectItem value="enabled">已启用</SelectItem>
                  <SelectItem value="disabled">已禁用</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="level" className="text-sm font-medium">
                告警级别
              </label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger id="level">
                  <SelectValue placeholder="选择告警级别" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部级别</SelectItem>
                  <SelectItem value="critical">严重</SelectItem>
                  <SelectItem value="major">主要</SelectItem>
                  <SelectItem value="minor">次要</SelectItem>
                  <SelectItem value="info">信息</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={onReset}
              variant="ghost"
              className="w-full justify-center"
            >
              <X className="mr-2 h-4 w-4" />
              重置筛选
            </Button>
          </CardContent>
        </Card>
      </div>
    </aside>
  )
}

export default function Page() {
  const [keyword, setKeyword] = useState("")
  const [status, setStatus] = useState("all")
  const [level, setLevel] = useState("all")

  const handleReset = () => {
    setKeyword("")
    setStatus("all")
    setLevel("all")
  }

  const filteredRules = rules.filter((rule) => {
    const keywordMatch =
      keyword === "" || rule.name.toLowerCase().includes(keyword.toLowerCase())
    const statusMatch = status === "all" || rule.status === status
    const levelMatch = level === "all" || rule.level === level
    return keywordMatch && statusMatch && levelMatch
  })

  return (
    <div className="bg-muted/40 flex h-screen w-full">
      <FilterSidebar
        keyword={keyword}
        setKeyword={setKeyword}
        status={status}
        setStatus={setStatus}
        level={level}
        setLevel={setLevel}
        onReset={handleReset}
      />
      <main className="flex flex-1 flex-col p-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">规则管理</h1>
          <Button>创建新规则</Button>
        </div>
        <div className="bg-background flex-1 rounded-lg border shadow-sm">
          <RuleManagementTable data={filteredRules} />
        </div>
      </main>
    </div>
  )
}
