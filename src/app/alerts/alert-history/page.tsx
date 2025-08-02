"use client"

import { useState, useMemo } from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import { format } from "date-fns"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  RefreshCw,
  Download,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

// --- Mock Data Generation ---
type Event = {
  id: string
  location: string
  timestamp: Date
  type: "拥堵" | "事故" | "施工" | "其他"
  level: "轻微" | "一般" | "严重"
  status: "待处理" | "处理中" | "已解决"
  officer: string
}

const eventTypes: Event["type"][] = ["拥堵", "事故", "施工", "其他"]
const eventLevels: Event["level"][] = ["轻微", "一般", "严重"]
const eventStatuses: Event["status"][] = ["待处理", "处理中", "已解决"]

const mockEvents: Event[] = Array.from({ length: 55 }, () => ({
  id: faker.string.uuid().slice(0, 8).toUpperCase(),
  location: `${faker.location.street()}路口`,
  timestamp: faker.date.recent({ days: 30 }),
  type: faker.helpers.arrayElement(eventTypes),
  level: faker.helpers.arrayElement(eventLevels),
  status: faker.helpers.arrayElement(eventStatuses),
  officer: faker.person.fullName(),
}))

// --- Sub-components Implementation ---

const EventFilterPanel = ({
  onQuery,
  onReset,
}: {
  onQuery: (filters: any) => void
  onReset: () => void
}) => {
  const [keyword, setKeyword] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [type, setType] = useState("all")
  const [level, setLevel] = useState("all")

  const handleQuery = () => {
    onQuery({ keyword, startDate, endDate, type, level })
  }

  const handleReset = () => {
    setKeyword("")
    setStartDate("")
    setEndDate("")
    setType("all")
    setLevel("all")
    onReset()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>筛选条件</CardTitle>
        <CardDescription>通过以下条件精确筛选历史事件</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input
          placeholder="事件ID/路口名称"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <div className="space-y-2">
          <label className="text-sm font-medium">开始日期</label>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">结束日期</label>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger>
            <SelectValue placeholder="事件类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">所有类型</SelectItem>
            {eventTypes.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger>
            <SelectValue placeholder="事件等级" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">所有等级</SelectItem>
            {eventLevels.map((l) => (
              <SelectItem key={l} value={l}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button onClick={handleQuery}>
          <Search className="mr-2 h-4 w-4" />
          查询
        </Button>
        <Button variant="outline" onClick={handleReset}>
          重置
        </Button>
      </CardFooter>
    </Card>
  )
}

const EventToolbar = () => {
  const handleExport = () => {
    /* no-op */
  }
  const handleRefresh = () => {
    window.location.reload()
  }

  return (
    <div className="flex justify-end gap-2">
      <Button variant="outline" onClick={handleRefresh}>
        <RefreshCw className="mr-2 h-4 w-4" />
        刷新数据
      </Button>
      <Button variant="outline" onClick={handleExport}>
        <Download className="mr-2 h-4 w-4" />
        导出数据
      </Button>
    </div>
  )
}

const EventTable = ({ events }: { events: Event[] }) => {
  const levelVariant = (
    level: Event["level"],
  ): "default" | "secondary" | "destructive" => {
    if (level === "严重") return "destructive"
    if (level === "一般") return "secondary"
    return "default"
  }

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>事件ID</TableHead>
              <TableHead>路口名称</TableHead>
              <TableHead>上报时间</TableHead>
              <TableHead>事件类型</TableHead>
              <TableHead>事件等级</TableHead>
              <TableHead>处理状态</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.length > 0 ? (
              events.map((event) => (
                <TableRow key={event.id}>
                  <TableCell className="font-mono">{event.id}</TableCell>
                  <TableCell>{event.location}</TableCell>
                  <TableCell>
                    {format(event.timestamp, "yyyy-MM-dd HH:mm")}
                  </TableCell>
                  <TableCell>{event.type}</TableCell>
                  <TableCell>
                    <Badge variant={levelVariant(event.level)}>
                      {event.level}
                    </Badge>
                  </TableCell>
                  <TableCell>{event.status}</TableCell>
                  <TableCell>
                    <Button variant="link" size="sm">
                      查看详情
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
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

const PaginationControl = ({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  onItemsPerPageChange,
  totalItems,
}: {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  itemsPerPage: number
  onItemsPerPageChange: (size: number) => void
  totalItems: number
}) => {
  return (
    <div className="text-muted-foreground flex items-center justify-between text-sm">
      <div>共 {totalItems} 条记录</div>
      <div className="flex items-center gap-4">
        <Select
          value={String(itemsPerPage)}
          onValueChange={(value) => onItemsPerPageChange(Number(value))}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[10, 20, 50].map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size} 条/页
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span>
            第 {currentPage} / {totalPages} 页
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

// --- Main Page Component ---

export default function HistoryEventPage() {
  const [events, setEvents] = useState<Event[]>(mockEvents)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const filteredEvents = useMemo(() => {
    // In a real app, filters would be managed in state and applied here.
    // For this POC, we just use the full event list.
    return events
  }, [events])

  const paginatedEvents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredEvents.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredEvents, currentPage, itemsPerPage])

  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage)

  const handleQuery = (filters: any) => {
    let newFilteredEvents = mockEvents.filter((event) => {
      const keywordMatch = filters.keyword
        ? event.id.includes(filters.keyword) ||
          event.location.includes(filters.keyword)
        : true
      const startDateMatch = filters.startDate
        ? new Date(event.timestamp) >= new Date(filters.startDate)
        : true
      const endDateMatch = filters.endDate
        ? new Date(event.timestamp) <= new Date(filters.endDate)
        : true
      const typeMatch =
        filters.type !== "all" ? event.type === filters.type : true
      const levelMatch =
        filters.level !== "all" ? event.level === filters.level : true
      return (
        keywordMatch &&
        startDateMatch &&
        endDateMatch &&
        typeMatch &&
        levelMatch
      )
    })
    setEvents(newFilteredEvents)
    setCurrentPage(1)
  }

  const handleReset = () => {
    setEvents(mockEvents)
    setCurrentPage(1)
  }

  const handleItemsPerPageChange = (size: number) => {
    setItemsPerPage(size)
    setCurrentPage(1)
  }

  return (
    <div className="bg-muted/40 flex h-full min-h-screen w-full gap-4 p-4">
      <div className="w-full max-w-xs">
        <EventFilterPanel onQuery={handleQuery} onReset={handleReset} />
      </div>
      <div className="flex flex-1 flex-col gap-4">
        <EventToolbar />
        <div className="flex-1">
          <EventTable events={paginatedEvents} />
        </div>
        <PaginationControl
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={handleItemsPerPageChange}
          totalItems={filteredEvents.length}
        />
      </div>
    </div>
  )
}
