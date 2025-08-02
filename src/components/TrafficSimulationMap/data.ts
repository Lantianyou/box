import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

const LaneSchema = z.object({
  id: z.string(),
  direction: z.string(), // 例如: '北向'
  type: z.enum(["straight", "left", "right", "uturn"]),
})

const SignalPhaseSchema = z.object({
  id: z.string(),
  phaseName: z.string(), // 例如: '南北直行'
  duration: z.number(), // 单位: 秒
  greenLightLaneIds: z.array(z.string()), // 在此相位中绿灯的车道ID列表
})

const VehicleSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(["car", "bus", "truck"]),
  spawnTime: z.number(), // 模拟开始后的秒数
  initialLaneId: z.string(),
})

export const ItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string(), // 交叉口名称
  lanes: z.array(LaneSchema),
  signalPlan: z.array(SignalPhaseSchema),
  vehicles: z.array(VehicleSchema),
  status: z.enum(["良好", "拥堵", "正常"]),
})

export type Item = z.infer<typeof ItemSchema>

const createRandomIntersectionData = (): Item => {
  // 1. 生成车道
  const directions = ["东向", "南向", "西向", "北向"]
  const laneTypes: Array<"straight" | "left" | "right"> = [
    "straight",
    "left",
    "right",
  ]
  const lanes: z.infer<typeof LaneSchema>[] = []
  directions.forEach((dir) => {
    laneTypes.forEach((type) => {
      if (Math.random() > 0.4) {
        // 随机生成车道
        lanes.push({ id: `${dir}-${type}`, direction: dir, type })
      }
    })
  })

  // 2. 基于存在的车道生成信号灯方案
  const possiblePhases = [
    { name: "东西直行", related: ["东向-straight", "西向-straight"] },
    { name: "东西左转", related: ["东向-left", "西向-left"] },
    { name: "南北直行", related: ["南向-straight", "北向-straight"] },
    { name: "南北左转", related: ["南向-left", "北向-left"] },
  ]

  const existingLaneIds = new Set(lanes.map((l) => l.id))
  const signalPlan = possiblePhases
    .map((phase, index) => ({
      id: `phase-${index + 1}`,
      phaseName: phase.name,
      duration: faker.number.int({ min: 20, max: 50 }),
      greenLightLaneIds: phase.related.filter((id) => existingLaneIds.has(id)),
    }))
    .filter((p) => p.greenLightLaneIds.length > 0) // 只保留控制实际车道的相位

  // 3. 生成车辆
  const totalDuration = signalPlan.reduce((acc, p) => acc + p.duration, 0)
  const vehicles: z.infer<typeof VehicleSchema>[] = []
  if (lanes.length > 0 && totalDuration > 0) {
    const vehicleCount = faker.number.int({ min: 80, max: 200 })
    for (let i = 0; i < vehicleCount; i++) {
      vehicles.push({
        id: faker.string.uuid(),
        type: faker.helpers.arrayElement(["car", "bus", "truck"] as const),
        spawnTime: faker.number.int({ min: 0, max: totalDuration - 5 }),
        initialLaneId: faker.helpers.arrayElement(lanes).id,
      })
    }
  }

  return {
    id: faker.string.uuid(),
    name: `${faker.location.streetName()}与${faker.location.streetName()}交叉口`,
    lanes,
    signalPlan,
    vehicles,
    status: faker.helpers.arrayElement(["良好", "拥堵", "正常"] as const),
  }
}

export const data: Item[] = Array.from(
  { length: 10 },
  createRandomIntersectionData,
)
