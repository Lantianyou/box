import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

// The schema should be able to meet the feature of 以表格形式清晰地展示所有或经过筛选的信控设备的关键信息。支持通过复选框进行单选或全选，以配合批量操作。每一行数据都包含独立的编辑和删除操作。编辑操作会弹出预填好当前设备信息的弹窗，删除操作会弹出确认对话框。状态列需要用带颜色的状态点和文字直观展示设备运行状态。
export const ItemSchema = z.object({
  id: z.string(),
  name: z.string().describe("设备名称"),
  serialNumber: z.string().describe("设备序列号"),
  ipAddress: z.string().ip().describe("IP地址"),
  location: z.string().describe("安装位置"),
  status: z.enum(["在线", "离线", "故障"]).describe("设备状态"),
  lastOnlineTime: z.date().describe("最后在线时间"),
  owner: z.string().describe("负责人"),
})

export type Item = z.infer<typeof ItemSchema>

export const data: Item[] = Array.from({ length: 50 }, (_, index) => ({
  id: `device-${index + 1}`,
  name: `信控设备-${faker.string.alphanumeric({ length: 5, casing: "upper" })}`,
  serialNumber: faker.string.uuid(),
  ipAddress: faker.internet.ip(),
  location: faker.location.streetAddress(),
  status: faker.helpers.arrayElement(["在线", "离线", "故障"] as const),
  lastOnlineTime: faker.date.recent({ days: 30 }),
  owner: faker.person.fullName(),
}))
