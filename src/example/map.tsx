"use client"

import type { LatLngBoundsExpression } from "leaflet"
import "leaflet/dist/leaflet.css"
import { MapContainer, Pane, Rectangle, TileLayer } from "react-leaflet"

const outer: LatLngBoundsExpression = [
  [50.505, -29.09],
  [52.505, 29.09],
]
const inner: LatLngBoundsExpression = [
  [49.505, -2.09],
  [53.505, 2.09],
]

export default function Component() {
  return (
    <MapContainer bounds={outer} scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Pane name="cyan-rectangle" style={{ zIndex: 500 }}>
        <Rectangle bounds={outer} pathOptions={{ color: "cyan" }} />
      </Pane>
      <Pane name="yellow-rectangle" style={{ zIndex: 499 }}>
        <Rectangle bounds={inner} pathOptions={{ color: "yellow" }} />
        <Pane name="purple-rectangle">
          <Rectangle bounds={outer} pathOptions={{ color: "purple" }} />
        </Pane>
      </Pane>
    </MapContainer>
  )
}
