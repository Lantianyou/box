"use client"

import "maplibre-gl/dist/maplibre-gl.css"
import { Map, Marker, NavigationControl } from "react-map-gl/maplibre"
import { fakerZH_CN as faker } from "@faker-js/faker"
import { MapPin } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type CongestionStatus = "low" | "medium" | "high"

interface Intersection {
  id: string
  name: string
  latitude: number
  longitude: number
  status: CongestionStatus
}

const statuses: CongestionStatus[] = ["low", "medium", "high"]
const mockIntersections: Intersection[] = Array.from({ length: 8 }, () => ({
  id: faker.string.uuid(),
  name: `${faker.location.street()}路口`,
  latitude: faker.location.latitude({ min: 31.2, max: 31.26, precision: 5 }),
  longitude: faker.location.longitude({
    min: 121.45,
    max: 121.52,
    precision: 5,
  }),
  status: statuses[faker.number.int({ min: 0, max: 2 })],
}))

const getStatusColor = (status: CongestionStatus) => {
  switch (status) {
    case "low":
      return "text-green-500 fill-green-500/30"
    case "medium":
      return "text-yellow-500 fill-yellow-500/30"
    case "high":
      return "text-red-500 fill-red-500/30"
    default:
      return "text-gray-500 fill-gray-500/30"
  }
}

const IntersectionLocationMap = () => {
  const initialViewState = {
    longitude: 121.48,
    latitude: 31.23,
    zoom: 13,
    pitch: 30,
  }

  return (
    <Card className="flex h-full w-full flex-col">
      <CardHeader>
        <CardTitle>交叉口位置地图</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow p-0">
        <TooltipProvider>
          <Map
            initialViewState={initialViewState}
            style={{ width: "100%", height: "100%" }}
            mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
          >
            <NavigationControl position="top-left" />
            {mockIntersections.map((intersection) => (
              <Marker
                key={intersection.id}
                longitude={intersection.longitude}
                latitude={intersection.latitude}
                anchor="bottom"
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <MapPin
                      className={`h-10 w-10 cursor-pointer drop-shadow-lg ${getStatusColor(intersection.status)}`}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{intersection.name}</p>
                  </TooltipContent>
                </Tooltip>
              </Marker>
            ))}
          </Map>
        </TooltipProvider>
      </CardContent>
    </Card>
  )
}

export default IntersectionLocationMap
