"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Download, Search, X } from "lucide-react"
import { noop } from "es-toolkit"
import type { Item } from "./data"

interface ToolbarProps {
  searchQuery: string
  onSearchQueryChange: (query: string) => void
  selectedArea: string
  onSelectedAreaChange: (area: string) => void
  administrativeAreas: string[]
  selectedCount: number
  onExport?: () => void
  onClearFilters: () => void
}

const Toolbar = ({
  searchQuery,
  onSearchQueryChange,
  selectedArea,
  onSelectedAreaChange,
  administrativeAreas,
  selectedCount,
  onExport = noop,
  onClearFilters,
}: ToolbarProps) => {
  const isFiltered =
    searchQuery !== "" || (selectedArea && selectedArea !== "all")

  return (
    <div className="bg-card flex flex-wrap items-center justify-between gap-4 border-b p-3">
      <div className="flex min-w-[300px] flex-1 items-center gap-2">
        <div className="relative w-full max-w-xs">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            placeholder="搜索路口名称或ID"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={selectedArea} onValueChange={onSelectedAreaChange}>
          <SelectTrigger className="w-auto min-w-[150px]">
            <SelectValue placeholder="选择行政区域" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">所有区域</SelectItem>
            {administrativeAreas.length > 0 ? (
              administrativeAreas.map((area) => (
                <SelectItem key={area} value={area}>
                  {area}
                </SelectItem>
              ))
            ) : (
              <SelectItem value="none" disabled>
                暂无区域
              </SelectItem>
            )}
          </SelectContent>
        </Select>

        {isFiltered && (
          <Button
            variant="ghost"
            onClick={onClearFilters}
            className="text-muted-foreground"
          >
            <X className="mr-1 h-4 w-4" />
            清空筛选
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          onClick={onExport}
          disabled={selectedCount === 0}
        >
          <Download className="mr-2 h-4 w-4" />
          <span>批量导出</span>
          {selectedCount > 0 && (
            <span className="bg-primary text-primary-foreground ml-2 inline-flex h-5 items-center justify-center rounded-full px-2 text-xs font-semibold">
              {selectedCount}
            </span>
          )}
        </Button>
      </div>
    </div>
  )
}

export default Toolbar
