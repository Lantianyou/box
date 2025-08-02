"use client"

import React, { useState, useEffect } from "react"
import { fakerZH_CN as faker } from "@faker-js/faker"
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { renderToStaticMarkup } from "react-dom/server"
import { MapPin } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Intersection {
  id: string
  name: string
  administrativeArea: string
  coords: { lat: number; lng: number }
}

const administrativeAreas = [
  "黄浦区",
  "徐汇区",
  "长宁区",
  "静安区",
  "普陀区",
  "虹口区",
  "杨浦区",
]

const generateMockIntersections = (count: number): Intersection[] => {
  return Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    name: `${faker.location.street()}${faker.helpers.arrayElement(["口", "站", "路口"])}`,
    administrativeArea: faker.helpers.arrayElement(administrativeAreas),
    coords: {
      lat: faker.location.latitude({ min: 31.15, max: 31.3 }),
      lng: faker.location.longitude({ min: 121.4, max: 121.55 }),
    },
  }))
}

const createCustomIcon = (isSelected: boolean, isHovered: boolean) => {
  const iconMarkup = renderToStaticMarkup(
    <MapPin
      className={`transition-all duration-200 ${isHovered ? "scale-125 transform fill-red-300 text-red-500" : ""} ${isSelected ? "fill-blue-400 text-blue-600" : "fill-gray-400 text-gray-600"} `}
      size={32}
    />,
  )
  return L.divIcon({
    html: iconMarkup,
    className: "bg-transparent border-none",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
  })
}

const MapUpdater = ({
  intersection,
}: {
  intersection: Intersection | null
}) => {
  const map = useMap()
  useEffect(() => {
    if (intersection) {
      map.flyTo([intersection.coords.lat, intersection.coords.lng], 14)
    }
  }, [intersection, map])
  return null
}

const IntersectionListItem = ({
  intersection,
  isSelected,
  isHovered,
  onSelectionChange,
  onHoverChange,
}: {
  intersection: Intersection
  isSelected: boolean
  isHovered: boolean
  onSelectionChange: (id: string) => void
  onHoverChange: (id: string | null) => void
}) => (
  <div
    className={`flex cursor-pointer items-center rounded-md p-2 ${isHovered ? "bg-slate-100" : ""}`}
    onMouseEnter={() => onHoverChange(intersection.id)}
    onClick={() => onSelectionChange(intersection.id)}
  >
    <Checkbox checked={isSelected} readOnly className="mr-3" />
    <div className="flex flex-col">
      <span className="text-sm font-semibold">{intersection.name}</span>
      <span className="text-xs text-gray-500">
        {intersection.administrativeArea}
      </span>
    </div>
  </div>
)

export default function IntersectionSelectionMap() {
  const [allIntersections, setAllIntersections] = useState<Intersection[]>([])
  const [filteredIntersections, setFilteredIntersections] = useState<
    Intersection[]
  >([])
  const [selectedArea, setSelectedArea] = useState<string>("all")
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  useEffect(() => {
    setAllIntersections(generateMockIntersections(100))
  }, [])

  useEffect(() => {
    const filtered = allIntersections.filter((intersection) => {
      const areaMatch =
        selectedArea === "all" ||
        intersection.administrativeArea === selectedArea
      const searchMatch =
        intersection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        intersection.id.includes(searchTerm)
      return areaMatch && searchMatch
    })
    setFilteredIntersections(filtered)
  }, [searchTerm, selectedArea, allIntersections])

  const handleSelectionChange = (id: string) => {
    const newSelectedIds = new Set(selectedIds)
    if (newSelectedIds.has(id)) {
      newSelectedIds.delete(id)
    } else {
      newSelectedIds.add(id)
    }
    setSelectedIds(newSelectedIds)
  }

  const handleInvertSelection = () => {
    const filteredIds = new Set(filteredIntersections.map((i) => i.id))
    const newSelectedIds = new Set<string>()
    for (const id of filteredIds) {
      if (!selectedIds.has(id)) {
        newSelectedIds.add(id)
      }
    }
    setSelectedIds(newSelectedIds)
  }

  const handleSelectAllToggle = () => {
    const allFilteredIds = new Set(filteredIntersections.map((i) => i.id))
    if (selectedIds.size === filteredIntersections.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(allFilteredIds)
    }
  }

  const isAllFilteredSelected =
    filteredIntersections.length > 0 &&
    selectedIds.size === filteredIntersections.length

  const focusedIntersection =
    allIntersections.find((i) => i.id === hoveredId) || null

  return (
    <Card className="flex h-full w-full flex-col">
      <CardHeader>
        <CardTitle>选择目标路口</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-grow flex-col space-y-4 overflow-hidden p-4">
        <div className="space-y-2">
          <Select value={selectedArea} onValueChange={setSelectedArea}>
            <SelectTrigger>
              <SelectValue placeholder="选择行政区域" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">所有区域</SelectItem>
              {administrativeAreas.map((area) => (
                <SelectItem key={area} value={area}>
                  {area}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            placeholder="搜索路口名称或ID"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2">
            <Checkbox
              checked={isAllFilteredSelected}
              onCheckedChange={handleSelectAllToggle}
            />
            {isAllFilteredSelected ? "取消全选" : "全选"}
          </label>
          <Button variant="outline" size="sm" onClick={handleInvertSelection}>
            反选
          </Button>
        </div>

        <ScrollArea
          className="flex-grow rounded-md border"
          onMouseLeave={() => setHoveredId(null)}
        >
          <div className="space-y-1 p-2">
            {filteredIntersections.length > 0 ? (
              filteredIntersections.map((intersection) => (
                <IntersectionListItem
                  key={intersection.id}
                  intersection={intersection}
                  isSelected={selectedIds.has(intersection.id)}
                  isHovered={hoveredId === intersection.id}
                  onSelectionChange={handleSelectionChange}
                  onHoverChange={setHoveredId}
                />
              ))
            ) : (
              <div className="py-4 text-center text-sm text-gray-500">
                暂无数据
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="mt-4 h-[350px] overflow-hidden rounded-md border">
          <MapContainer
            center={[31.23, 121.47]}
            zoom={11}
            style={{ height: "100%", width: "100%" }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapUpdater intersection={focusedIntersection} />
            {filteredIntersections.map((intersection) => (
              <Marker
                key={intersection.id}
                position={[intersection.coords.lat, intersection.coords.lng]}
                icon={createCustomIcon(
                  selectedIds.has(intersection.id),
                  hoveredId === intersection.id,
                )}
                eventHandlers={{
                  click: () => handleSelectionChange(intersection.id),
                  mouseover: () => setHoveredId(intersection.id),
                  mouseout: () => setHoveredId(null),
                }}
              >
                <Popup>
                  <b>{intersection.name}</b>
                  <br />
                  {intersection.administrativeArea}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </CardContent>
    </Card>
  )
}
