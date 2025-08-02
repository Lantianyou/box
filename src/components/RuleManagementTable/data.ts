import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

// 'Rule Name', 'Monitored Object', 'Trigger Condition', 'Warning Level', 'Status', and 'Update Time'
const RuleManagementSchema = z.object({
  id: z.string(),
  ruleName: z.string().describe("规则名称"),
  monitoredObject: z.string().describe("监控对象"),
  triggerCondition: z.string().describe("触发条件"),
  warningLevel: z.enum(["高", "中", "低"]).describe("告警等级"),
  status: z.boolean().describe("状态"),
  updateTime: z.date().describe("更新时间"),
})

export type Item = z.infer<typeof RuleManagementSchema>

const createRandomRule = (): Item => {
  return {
    id: faker.string.uuid(),
    ruleName: `${faker.commerce.productName()}告警规则`,
    monitoredObject: `服务器-${faker.string.alphanumeric(5).toUpperCase()}`,
    triggerCondition: `当 ${faker.helpers.arrayElement([
      "CPU使用率",
      "内存占用",
      "磁盘空间",
      "网络延迟",
    ])} ${faker.helpers.arrayElement([
      ">",
      "<",
      "=",
    ])} ${faker.number.int({ min: 50, max: 100 })}${faker.helpers.arrayElement([
      "%",
      "ms",
      "GB",
    ])}`,
    warningLevel: faker.helpers.arrayElement(["高", "中", "低"] as const),
    status: faker.datatype.boolean(),
    updateTime: faker.date.recent({ days: 30 }),
  }
}

export const data: Item[] = Array.from({ length: 55 }, createRandomRule)
