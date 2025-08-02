"use client"

import { fakerZH_CN as faker } from "@faker-js/faker"
import {
  Background,
  type Edge,
  type Node,
  type NodeProps,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { noop } from "es-toolkit"
import { useCallback } from "react"
import { toast } from "sonner"

// 知识点掌握度类型
type MasteryLevel = "已掌握" | "需加强" | "未掌握"

// 知识点节点数据类型
type KnowledgeNodeData = {
  label: string
  mastery: MasteryLevel
  questionTemplate: string
  owner: string
}

// 颜色映射
const masteryColor: Record<MasteryLevel, string> = {
  已掌握: "bg-green-200 border-green-500",
  需加强: "bg-yellow-200 border-yellow-500",
  未掌握: "bg-red-200 border-red-500",
}

// 知识点 mock 数据
const knowledgeNodes: Node<KnowledgeNodeData>[] = [
  {
    id: "1",
    data: {
      label: "函数的定义",
      mastery: "已掌握",
      questionTemplate: "请解释函数的定义，并举一个例子。",
      owner: faker.person.fullName(),
    },
    position: { x: 0, y: 0 },
    type: "default",
  },
]

// 知识点之间的依赖关系
const knowledgeEdges: Edge[] = [
  { id: "1-2", source: "1", target: "2" },
  { id: "1-3", source: "1", target: "3" },
  { id: "3-4", source: "3", target: "4" },
  { id: "4-5", source: "4", target: "5" },
  { id: "4-6", source: "4", target: "6" },
  { id: "5-7", source: "5", target: "7" },
  { id: "6-7", source: "6", target: "7" },
]

// 自定义节点组件
const KnowledgeNode = (props: NodeProps<Node<KnowledgeNodeData>>) => {
  const { data, selected } = props
  const nodeData = data as KnowledgeNodeData

  // 发送问题模板到 ChatConsole
  const handleInsertTemplate = useCallback(() => {
    window.dispatchEvent(
      new CustomEvent("chatconsole-insert-template", {
        detail: { template: nodeData.questionTemplate },
      }),
    )
    toast.success("已插入问题模板到 ChatConsole")
  }, [nodeData.questionTemplate])

  // 键盘支持
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      handleInsertTemplate()
    }
  }

  return (
    <div
      tabIndex={0}
      aria-label={`知识点：${nodeData.label}，掌握度：${nodeData.mastery}`}
      onClick={handleInsertTemplate}
      onKeyDown={handleKeyDown}
      className={`max-w-[220px] min-w-[160px] cursor-pointer rounded-lg border-2 px-4 py-2 shadow-md outline-hidden transition ${masteryColor[nodeData.mastery]} ${selected ? "ring-2 ring-blue-400" : ""} hover:scale-105 hover:ring-2 hover:ring-blue-300`}
      title={nodeData.questionTemplate}
      role="button"
    >
      <div className="flex flex-col gap-1">
        <span className="text-base font-semibold text-gray-800">
          {nodeData.label}
        </span>
        <span className="text-xs text-gray-500">{nodeData.owner}</span>
        <span
          className={`text-xs font-medium ${
            nodeData.mastery === "已掌握"
              ? "text-green-700"
              : nodeData.mastery === "需加强"
                ? "text-yellow-700"
                : "text-red-700"
          }`}
        >
          掌握度：{nodeData.mastery}
        </span>
      </div>
    </div>
  )
}

const nodeTypes = { default: KnowledgeNode }

export default function KnowledgeGraph() {
  const [nodes, setNodes, onNodesChange] = useNodesState(knowledgeNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(knowledgeEdges)

  return (
    <div className="h-[600px] w-full rounded-xl border bg-white">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onNodesDelete={noop}
        onEdgesChange={onEdgesChange}
        onConnect={noop}
        fitView
        nodeTypes={nodeTypes}
        attributionPosition="top-right"
        className="h-full w-full"
      >
        <Background />
      </ReactFlow>
    </div>
  )
}
