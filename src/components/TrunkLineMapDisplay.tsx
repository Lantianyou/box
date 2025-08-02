"use client"

import "leaflet/dist/leaflet.css"
import {
  MapContainer,
  TileLayer,
  Polyline,
  Marker,
  Tooltip,
} from "react-leaflet"
import L from "leaflet"
import { fakerZH_CN as faker } from "@faker-js/faker"
import { MapPin } from "lucide-react"
import ReactDOMServer from "react-dom/server"
import React from "react"

// --- MOCK DATA GENERATION ---
interface Intersection {
  id: string
  name: string
  position: [number, number]
}

const generateMockData = (): Intersection[] => {
  const startLat = 39.9042
  const startLng = 116.4074
  const intersections: Intersection[] = []
  let currentLat = startLat
  let currentLng = startLng

  for (let i = 0; i < 8; i++) {
    intersections.push({
      id: faker.string.uuid(),
      name: `${faker.location.street()}路口`,
      position: [currentLat, currentLng],
    })
    // Create a meandering path
    currentLat += (Math.random() - 0.45) * 0.05
    currentLng += (Math.random() - 0.45) * 0.08
  }
  return intersections
}

const mockIntersections = generateMockData()
const mockTrunkLinePath = mockIntersections.map((i) => i.position)

// --- CUSTOM LEAFLET ICON ---
const customIcon = new L.DivIcon({
  html: ReactDOMServer.renderToString(
    <MapPin
      className="fill-blue-400 text-blue-600"
      size={32}
      strokeWidth={1.5}
    />,
  ),
  className: "bg-transparent border-none",
  iconSize: [32, 32],
  iconAnchor: [16, 32], // Point of the icon which will correspond to marker's location
  popupAnchor: [0, -32], // Point from which the popup should open relative to the iconAnchor
})

// --- COMPONENT DEFINITION ---
const TrunkLineMapDisplay = () => {
  // Handle case where there is no data to display
  if (!mockTrunkLinePath || mockTrunkLinePath.length === 0) {
    return (
      <div className="bg-muted flex h-full w-full items-center justify-center rounded-lg border">
        <p className="text-muted-foreground">暂无干线数据</p>
      </div>
    )
  }

  // Calculate map bounds to fit the entire line
  const bounds = L.latLngBounds(mockTrunkLinePath)

  return (
    <div className="h-full w-full overflow-hidden rounded-lg border">
      <MapContainer
        bounds={bounds}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%", backgroundColor: "#f0f0f0" }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Polyline
          positions={mockTrunkLinePath}
          color="#3b82f6" // A nice blue color
          weight={5}
          opacity={0.8}
        />
        {mockIntersections.map((intersection) => (
          <Marker
            key={intersection.id}
            position={intersection.position}
            icon={customIcon}
          >
            <Tooltip>
              <div className="font-sans font-semibold">{intersection.name}</div>
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

export default TrunkLineMapDisplay
