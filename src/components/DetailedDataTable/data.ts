import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

// Helper to generate realistic time slices
const timeSlices = [
  "07:00-07:15",
  "07:15-07:30",
  "07:30-07:45",
  "07:45-08:00",
  "08:00-08:15",
  "08:15-08:30",
  "08:30-08:45",
  "08:45-09:00",
  "17:00-17:15",
  "17:15-17:30",
  "17:30-17:45",
  "17:45-18:00",
]

const ItemSchema = z.object({
  id: z.string(),
  intersectionName: z.string().describe("路口名称"),
  date: z.date().describe("日期"),
  timeSlice: z.string().describe("时间片"),
  throughput: z.number().describe("通行量 (辆)"),
  delayDuration: z.number().describe("延误时长 (秒)"),
  stopRate: z.number().describe("停车率 (%)"),
  averageSpeed: z.number().describe("平均速度 (km/h)"),
})

export type Item = z.infer<typeof ItemSchema>

export const data: Item[] = Array.from({ length: 100 }, (_, index) => ({
  id: `item-${index + 1}`,
  intersectionName: `${faker.location.street()}路口`,
  date: faker.date.recent({ days: 30 }),
  timeSlice: faker.helpers.arrayElement(timeSlices),
  throughput: faker.number.int({ min: 200, max: 1500 }),
  delayDuration: faker.number.float({
    min: 15,
    max: 60,
    fractionDigits: 2,
  }),
  stopRate: faker.number.float({ min: 10, max: 50, fractionDigits: 2 }),
  averageSpeed: faker.number.float({
    min: 20,
    max: 50,
    fractionDigits: 2,
  }),
}))
