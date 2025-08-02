"use client"

import { fakerZH_CN as faker } from "@faker-js/faker"
import type {
  GeoJSONSource,
  LayerProps,
  MapLayerMouseEvent,
} from "react-map-gl/maplibre"
import "maplibre-gl/dist/maplibre-gl.css"
import { Map, Layer, Source, Popup } from "react-map-gl/maplibre"
import React, { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { AlertTriangle, CheckCircle2 } from "lucide-react"

// --- Mock Data Generation ---
const generateMockData = () => {
  const center: [number, number] = [121.4737, 31.2304] // Shanghai center

  const roads = Array.from({ length: 15 }, (_, i) => {
    const startPoint: [number, number] = [
      center[0] + (Math.random() - 0.5) * 0.08,
      center[1] + (Math.random() - 0.5) * 0.08,
    ]
    const midPoint: [number, number] = [
      startPoint[0] + (Math.random() - 0.5) * 0.04,
      startPoint[1] + (Math.random() - 0.5) * 0.04,
    ]
    const endPoint: [number, number] = [
      midPoint[0] + (Math.random() - 0.5) * 0.04,
      midPoint[1] + (Math.random() - 0.5) * 0.04,
    ]
    return {
      type: "Feature" as const,
      geometry: {
        type: "LineString" as const,
        coordinates: [startPoint, midPoint, endPoint],
      },
      properties: {
        id: `road-${i}`,
        name: faker.location.street() + "路",
        status: faker.helpers.arrayElement(["normal", "congested", "blocked"]),
        speed: faker.number.int({ min: 10, max: 80 }),
      },
    }
  })

  const intersections = Array.from({ length: 8 }, (_, i) => ({
    type: "Feature" as const,
    geometry: {
      type: "Point" as const,
      coordinates: [
        center[0] + (Math.random() - 0.5) * 0.1,
        center[1] + (Math.random() - 0.5) * 0.1,
      ],
    },
    properties: {
      id: `intersection-${i}`,
      name: `${faker.location.street()}路与${faker.location.street()}路交叉口`,
      status: faker.helpers.arrayElement(["normal", "alert"]),
    },
  }))

  return {
    roadsGeoJson: { type: "FeatureCollection" as const, features: roads },
    intersectionsGeoJson: {
      type: "FeatureCollection" as const,
      features: intersections,
    },
  }
}

// --- Layer Styles ---
const roadLayerStyle: LayerProps = {
  id: "roads",
  type: "line",
  paint: {
    "line-width": 6,
    "line-opacity": 0.85,
    "line-color": [
      "match",
      ["get", "status"],
      "normal",
      "#27AE60",
      "congested",
      "#F39C12",
      "blocked",
      "#E74C3C",
      "#BDC3C7",
    ],
  },
}

const intersectionLayerStyle: LayerProps = {
  id: "intersections",
  type: "circle",
  paint: {
    "circle-radius": 9,
    "circle-color": [
      "match",
      ["get", "status"],
      "normal",
      "#3498DB",
      "alert",
      "#E74C3C",
      "#95A5A6",
    ],
    "circle-stroke-width": 2,
    "circle-stroke-color": "white",
  },
}

const intersectionHighlightLayerStyle: LayerProps = {
  id: "intersections-highlight",
  type: "circle",
  paint: {
    "circle-radius": 14,
    "circle-color": [
      "match",
      ["get", "status"],
      "normal",
      "#3498DB",
      "alert",
      "#E74C3C",
      "#95A5A6",
    ],
    "circle-opacity": 0.4,
    "circle-stroke-width": 3,
    "circle-stroke-color": "white",
  },
}

// --- Component ---
export default function TrafficSituationMap() {
  const [mockData] = useState(generateMockData)
  const [hoverInfo, setHoverInfo] = useState<{
    longitude: number
    latitude: number
    properties: any
  } | null>(null)
  const [selectedIntersection, setSelectedIntersection] = useState<any | null>(
    null,
  )
  const [cursor, setCursor] = useState("grab")

  const handleMouseMove = (event: MapLayerMouseEvent) => {
    const roadFeature = event.features?.find((f) => f.layer.id === "roads")
    if (roadFeature) {
      setCursor("pointer")
      setHoverInfo({
        longitude: event.lngLat.lng,
        latitude: event.lngLat.lat,
        properties: roadFeature.properties,
      })
    } else {
      setCursor("grab")
      if (hoverInfo) setHoverInfo(null)
    }
  }

  const handleClick = (event: MapLayerMouseEvent) => {
    const intersectionFeature = event.features?.find(
      (f) => f.layer.id === "intersections",
    )
    if (intersectionFeature) {
      setSelectedIntersection(intersectionFeature.properties)
    } else {
      setSelectedIntersection(null)
    }
  }

  const highlightFilter: any[] = [
    "==",
    "id",
    selectedIntersection ? selectedIntersection.id : "",
  ]

  return (
    <div className="h-full w-full overflow-hidden rounded-lg border">
      <Map
        initialViewState={{
          longitude: 121.4737,
          latitude: 31.2304,
          zoom: 12.5,
        }}
        minZoom={11}
        mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
        onMouseMove={handleMouseMove}
        onClick={handleClick}
        interactiveLayerIds={["roads", "intersections"]}
        cursor={cursor}
      >
        <Source id="roads-source" type="geojson" data={mockData.roadsGeoJson}>
          <Layer {...roadLayerStyle} />
        </Source>
        <Source
          id="intersections-source"
          type="geojson"
          data={mockData.intersectionsGeoJson}
        >
          <Layer {...intersectionLayerStyle} />
          <Layer
            {...intersectionHighlightLayerStyle}
            filter={highlightFilter}
          />
        </Source>

        {hoverInfo && (
          <Popup
            longitude={hoverInfo.longitude}
            latitude={hoverInfo.latitude}
            closeButton={false}
            closeOnClick={false}
            offset={15}
            anchor="bottom"
          >
            <Card className="w-64 border-none bg-transparent shadow-none">
              <CardHeader className="p-2">
                <CardTitle className="text-base">
                  {hoverInfo.properties.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-2 pt-0">
                <p className="text-sm">
                  实时速度: {hoverInfo.properties.speed} km/h
                </p>
              </CardContent>
            </Card>
          </Popup>
        )}

        {selectedIntersection && (
          <Popup
            longitude={
              mockData.intersectionsGeoJson.features.find(
                (f) => f.properties.id === selectedIntersection.id,
              )!.geometry.coordinates[0]
            }
            latitude={
              mockData.intersectionsGeoJson.features.find(
                (f) => f.properties.id === selectedIntersection.id,
              )!.geometry.coordinates[1]
            }
            closeButton={true}
            closeOnClick={false}
            onClose={() => setSelectedIntersection(null)}
            offset={15}
            anchor="bottom"
            maxWidth="300px"
          >
            <Card className="border-none shadow-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {selectedIntersection.status === "alert" ? (
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  )}
                  {selectedIntersection.name}
                </CardTitle>
                <CardDescription>路口详情</CardDescription>
              </CardHeader>
              <CardContent>
                <p>
                  状态:{" "}
                  <span
                    className={
                      selectedIntersection.status === "alert"
                        ? "text-red-400"
                        : "text-green-400"
                    }
                  >
                    {selectedIntersection.status === "alert" ? "告警" : "正常"}
                  </span>
                </p>
                <p className="text-muted-foreground mt-2 text-sm">
                  ID: {selectedIntersection.id}
                </p>
              </CardContent>
            </Card>
          </Popup>
        )}
      </Map>
    </div>
  )
}
