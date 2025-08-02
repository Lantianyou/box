import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

const ItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  value: z.number(),
  unit: z.string(),
  pinned: z.boolean(),
  precision: z.number().int().min(0).max(5),
  category: z.enum(["电气参数", "机械参数", "能量参数", "其他"]),
})

export type Item = z.infer<typeof ItemSchema>

const generateMockItem = (index: number): Item => {
  const categories = ["电气参数", "机械参数", "能量参数", "其他"] as const
  const category = faker.helpers.arrayElement(categories)

  let name = ""
  let unit = ""
  let value = 0

  switch (category) {
    case "电气参数":
      name = faker.helpers.arrayElement([
        "母线电压",
        "A相电流",
        "B相电流",
        "C相电流",
        "电网频率",
      ])
      unit = faker.helpers.arrayElement(["V", "A", "Hz"])
      value = faker.number.float({ min: 0, max: 500, fractionDigits: 3 })
      break
    case "机械参数":
      name = faker.helpers.arrayElement([
        "电机转速",
        "X轴位置",
        "Y轴位置",
        "Z轴位置",
        "机器人臂展",
      ])
      unit = faker.helpers.arrayElement(["rpm", "mm", "m"])
      value = faker.number.float({ min: -1000, max: 1000, fractionDigits: 2 })
      break
    case "能量参数":
      name = faker.helpers.arrayElement([
        "瞬时功率",
        "累计电能",
        "电池剩余容量",
        "充电功率",
      ])
      unit = faker.helpers.arrayElement(["kW", "kWh", "%"])
      value = faker.number.float({ min: 0, max: 10000, fractionDigits: 2 })
      break
    case "其他":
      name = faker.helpers.arrayElement(["环境温度", "CPU占用率", "内存使用率"])
      unit = faker.helpers.arrayElement(["°C", "%"])
      value = faker.number.float({ min: 0, max: 100, fractionDigits: 1 })
      break
  }

  // Ensure unique names for better display
  name = `${name} #${index + 1}`

  return {
    id: faker.string.uuid(),
    name,
    value,
    unit,
    pinned: faker.datatype.boolean(),
    precision: faker.number.int({ min: 1, max: 4 }),
    category,
  }
}

export const data: Item[] = Array.from({ length: 40 }, (_, index) =>
  generateMockItem(index),
)
