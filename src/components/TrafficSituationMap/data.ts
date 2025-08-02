import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

// 定义交叉口的 Schema
const IntersectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.enum(["正常", "告警"]),
})

// 定义路段的 Schema，这是我们将导出的主要类型
const RoadSegmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  // 交通流状态，用于决定渲染颜色
  status: z.enum(["畅通", "缓行", "拥堵"]), // 对应 绿/黄/红
  // 实时平均速度，悬停时显示
  averageSpeed: z.number().int(),
  // 路段的地理路径，用于在地图上绘制线条
  path: z.array(z.tuple([z.number(), z.number()])),
  // 关键交叉口信息，如果路段末端是关键交叉口，则包含此信息
  intersection: IntersectionSchema.optional(),
})

// 导出 Zod schema，以便在其他地方（如表单验证）复用
export const ItemSchema = RoadSegmentSchema

// 导出根据 Schema 推断出的 TypeScript 类型
export type Item = z.infer<typeof ItemSchema>

// 生成模拟数据
const generateMockData = (): Item[] => {
  const items: Item[] = []
  const roadNames = [
    "人民路",
    "中山路",
    "解放路",
    "世纪大道",
    "南京路",
    "北京路",
    "黄河路",
    "长江路",
  ]

  for (let i = 0; i < 20; i++) {
    const roadName = faker.helpers.arrayElement(roadNames)
    const segmentNumber = faker.number.int({ min: 1, max: 5 })
    const name = `${roadName}${segmentNumber}段`

    // 模拟一条包含多个点的路径
    const startLat = faker.location.latitude({ min: 31.2, max: 31.3 })
    const startLng = faker.location.longitude({ min: 121.4, max: 121.5 })
    const path: [number, number][] = [[startLng, startLat]]
    for (let j = 1; j < 5; j++) {
      path.push([
        path[j - 1][0] + faker.number.float({ min: -0.005, max: 0.005 }),
        path[j - 1][1] + faker.number.float({ min: -0.005, max: 0.005 }),
      ])
    }

    const item: Item = {
      id: `road-${i + 1}`,
      name: name,
      status: faker.helpers.arrayElement(["畅通", "缓行", "拥堵"] as const),
      averageSpeed: faker.number.int({ min: 10, max: 80 }),
      path: path,
    }

    // 大约一半的路段会有关联的关键交叉口
    if (i % 2 === 0) {
      const intersectionName = `${roadName}与${faker.helpers.arrayElement(roadNames.filter((r) => r !== roadName))}交叉口`
      item.intersection = {
        id: `intersection-${i + 1}`,
        name: intersectionName,
        status: faker.helpers.arrayElement(["正常", "告警"] as const),
      }
    }

    items.push(item)
  }
  return items
}

export const data: Item[] = generateMockData()
