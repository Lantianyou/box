import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

const DispatchTypeEnum = z.enum([
  "手动控制",
  "自动优化",
  "紧急调度",
  "日常巡检",
])
const ExecutionResultEnum = z.enum(["成功", "失败", "进行中", "已取消"])

export const ItemSchema = z.object({
  id: z.string(),
  operationTime: z.date(),
  intersectionName: z.string(),
  dispatchType: DispatchTypeEnum,
  operator: z.string(),
  executionResult: ExecutionResultEnum,
  details: z.string(),
})

export type Item = z.infer<typeof ItemSchema>

const generateDetail = (item: Omit<Item, "id" | "details">): string => {
  const time = item.operationTime.toLocaleString("zh-CN")
  switch (item.dispatchType) {
    case "手动控制":
      return `操作员 ${item.operator} 于 ${time} 在 ${item.intersectionName} 进行了手动干预，将信号灯周期临时调整为90秒，以应对突发交通拥堵。执行结果：${item.executionResult}。`
    case "自动优化":
      return `系统于 ${time} 对 ${item.intersectionName} 的信号配时方案进行了自动优化。根据实时车流量数据，绿信比已调整，预计通行效率提升15%。执行人：系统自动。执行结果：${item.executionResult}。`
    case "紧急调度":
      return `接到紧急调度指令，操作员 ${item.operator} 于 ${time} 为通过 ${item.intersectionName} 的紧急车辆（救护车）开启了绿色通道。执行结果：${item.executionResult}。`
    case "日常巡检":
      return `操作员 ${item.operator} 于 ${time} 对 ${item.intersectionName} 的设备进行了远程例行检查，所有设备均正常运行。执行结果：${item.executionResult}。`
    default:
      return `在 ${item.intersectionName} 发生了一项操作，类型为 ${item.dispatchType}，操作员为 ${item.operator}，时间为 ${time}。`
  }
}

export const data: Item[] = Array.from({ length: 88 }, (_, index) => {
  const partialItem = {
    operationTime: faker.date.recent({ days: 30 }),
    intersectionName: `${faker.location.street()}与${faker.location.street()}交叉口`,
    dispatchType: faker.helpers.arrayElement(DispatchTypeEnum.options),
    operator: faker.helpers.arrayElement([
      "系统管理员",
      faker.person.fullName(),
    ]),
    executionResult: faker.helpers.arrayElement(ExecutionResultEnum.options),
  }

  return {
    id: `log-${index + 1}-${faker.string.uuid()}`,
    ...partialItem,
    details: generateDetail(partialItem),
  }
})
