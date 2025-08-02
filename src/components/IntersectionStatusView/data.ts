import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

/**
 * 定义交通信号灯的状态
 */
const SignalStateSchema = z.enum(["red", "yellow", "green"])

/**
 * 定义行人信号灯的状态
 */
const PedestrianStateSchema = z.enum(["red", "green"])

/**
 * 定义单个车流方向的信号灯对象
 */
const VehicleSignalSchema = z.object({
  id: z.string(),
  direction: z.string(), // 例如: "东向直行", "南向左转"
  state: SignalStateSchema,
})

/**
 * 定义单个人行横道的信号灯对象
 */
const PedestrianSignalSchema = z.object({
  id: z.string(),
  direction: z.string(), // 例如: "东西向人行道"
  state: PedestrianStateSchema,
})

/**
 * 定义路口状态的完整数据结构
 */
const ItemSchema = z.object({
  id: z.string(),
  name: z.string(), // 路口名称, 例如: "人民路与中山路交叉口"
  controlMode: z.enum(["自动信号优化", "手动控制", "黄闪模式", "全红模式"]),
  vehicleSignals: z.array(VehicleSignalSchema),
  pedestrianSignals: z.array(PedestrianSignalSchema),
})

export type Item = z.infer<typeof ItemSchema>

/**
 * 生成单个路口的模拟数据。
 * 该函数模拟了一个基本的四向路口交通灯循环逻辑。
 */
const createIntersectionData = (): Item => {
  // 随机决定当前是东西方向通行还是南北方向通行
  const isEastWestGreen = faker.datatype.boolean()

  const vehicleDirections = [
    "东向直行",
    "东向左转",
    "西向直行",
    "西向左转",
    "南向直行",
    "南向左转",
    "北向直行",
    "北向左转",
  ]

  const pedestrianDirections = ["东西向人行", "南北向人行"]

  return {
    id: faker.string.uuid(),
    name: `${faker.location.streetName()}与${faker.location.streetName()}交叉口`,
    controlMode: faker.helpers.arrayElement([
      "自动信号优化",
      "手动控制",
      "黄闪模式",
    ] as const),
    vehicleSignals: vehicleDirections.map((direction) => {
      const isEW = direction.includes("东") || direction.includes("西")
      let state: "red" | "yellow" | "green" = "red"

      // 根据主方向设置红绿灯
      if (isEW && isEastWestGreen) {
        state = "green"
      } else if (!isEW && !isEastWestGreen) {
        state = "green"
      }

      // 为绿灯状态增加一个变为黄灯的可能性，以模拟状态切换
      if (state === "green" && Math.random() < 0.15) {
        state = "yellow"
      }

      return {
        id: faker.string.uuid(),
        direction,
        state,
      }
    }),
    pedestrianSignals: pedestrianDirections.map((direction) => ({
      id: faker.string.uuid(),
      direction,
      // 行人灯与对应的车流方向保持一致
      state:
        (direction.includes("东西") && isEastWestGreen) ||
        (direction.includes("南北") && !isEastWestGreen)
          ? "green"
          : "red",
    })),
  }
}

// 导出的数据是一个包含单个路口对象的数组
export const data: Item[] = [createIntersectionData()]
