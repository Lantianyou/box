"use client"

import {
  ComposedChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { data } from "./data"

const CustomMapTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const pointData = payload[0].payload
    return (
      <div className="bg-background rounded-lg border p-2 shadow-sm">
        <div className="grid grid-cols-1 gap-1">
          <p className="text-sm font-bold">{pointData.name}</p>
          <p className="text-muted-foreground text-xs">
            经度: {pointData.coordinates.lng.toFixed(4)}
          </p>
          <p className="text-muted-foreground text-xs">
            纬度: {pointData.coordinates.lat.toFixed(4)}
          </p>
        </div>
      </div>
    )
  }
  return null
}

const TrunkLineMapDisplay = () => {
  // For this POC, we display the first trunk line from the mock data.
  // In a real application, this would be driven by user selection state.
  const selectedTrunkLine = data[0]
  const mapData = selectedTrunkLine?.path ?? []

  return (
    <Card className="h-full w-full">
      <CardHeader>
        <CardTitle>{selectedTrunkLine?.name || "干线地理视图"}</CardTitle>
        <CardDescription>
          在地图上可视化选定的主干线路径及其包含的交叉口。
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[calc(100%-88px)] w-full p-0">
        {mapData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={mapData}
              margin={{
                top: 20,
                right: 30,
                bottom: 20,
                left: 20,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.5} />
              <XAxis
                dataKey="coordinates.lng"
                type="number"
                domain={["dataMin - 0.01", "dataMax + 0.01"]}
                hide
              />
              <YAxis
                dataKey="coordinates.lat"
                type="number"
                domain={["dataMin - 0.01", "dataMax + 0.01"]}
                hide
              />
              <Tooltip
                content={<CustomMapTooltip />}
                cursor={{ stroke: "#888", strokeDasharray: "3 3" }}
              />
              <Line
                dataKey="coordinates.lat"
                stroke="#16a34a"
                strokeWidth={3}
                dot={false}
                type="monotone"
                name="路径"
              />
              <Scatter dataKey="coordinates.lat" fill="#16a34a" name="交叉口" />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <div className="bg-muted/50 flex h-full w-full items-center justify-center rounded-b-lg">
            <p className="text-muted-foreground">暂无数据可供显示。</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default TrunkLineMapDisplay
