import { ResponsiveFunnel } from "@nivo/funnel"

const data = [
  {
    id: "step_sent",
    value: 62261,
    label: "已发送",
  },
  {
    id: "step_viewed",
    value: 46870,
    label: "已查看",
  },
  {
    id: "step_clicked",
    value: 30220,
    label: "已点击",
  },
  {
    id: "step_add_to_card",
    value: 24847,
    label: "加入购物车",
  },
  {
    id: "step_purchased",
    value: 21677,
    label: "已购买",
  },
]

export default function Component() {
  return (
    <ResponsiveFunnel
      data={data}
      margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
      valueFormat=">-.4s"
      colors={{ scheme: "spectral" }}
      borderWidth={20}
      labelColor={{ from: "color", modifiers: [["darker", 3]] }}
      beforeSeparatorLength={100}
      beforeSeparatorOffset={20}
      afterSeparatorLength={100}
      afterSeparatorOffset={20}
      currentPartSizeExtension={10}
      currentBorderWidth={40}
    />
  )
}
