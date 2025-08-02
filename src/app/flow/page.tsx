"use client"

import {
  Background,
  type Edge,
  type Node,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react"

import "@xyflow/react/dist/style.css"
import { noop } from "es-toolkit"

const initialNodes: Node[] = [
  {
    id: "1",
    type: "input",
    data: { label: "Start here..." },
    position: { x: -150, y: 0 },
  },
  {
    id: "2",
    type: "input",
    data: { label: "...or here!" },
    position: { x: 150, y: 0 },
  },
  { id: "3", data: { label: "Delete me." }, position: { x: 0, y: 100 } },
  { id: "4", data: { label: "Then me!" }, position: { x: 0, y: 200 } },
  {
    id: "5",
    type: "output",
    data: { label: "End here!" },
    position: { x: 0, y: 300 },
  },
]

const initialEdges: Edge[] = [
  { id: "1->3", source: "1", target: "3" },
  { id: "2->3", source: "2", target: "3" },
  { id: "3->4", source: "3", target: "4" },
  { id: "4->5", source: "4", target: "5" },
]

export default function Component() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onNodesDelete={noop}
      onEdgesChange={onEdgesChange}
      onConnect={noop}
      fitView
      attributionPosition="top-right"
    >
      <Background />
    </ReactFlow>
  )
}
