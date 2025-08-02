"use client"

import * as React from "react"
import { useState } from "react"
import { toast } from "sonner"
import { Rocket } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import DeploymentHistoryTable from "@/components/DeploymentHistoryTable"
import IntersectionSelectionMap from "@/components/IntersectionSelectionMap"

const trafficControlPlans = [
  { id: "plan1", name: "早高峰常规方案" },
  { id: "plan2", name: "晚高峰常规方案" },
  { id: "plan3", name: "节假日疏导方案" },
  { id: "plan4", name: "恶劣天气应急方案" },
]

const PlanDeploymentControl = ({ count }: { count: number }) => {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)

  const handleConfirmDeploy = () => {
    toast.success("部署命令已成功发送")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>方案部署控制</CardTitle>
        <CardDescription>
          已从左侧地图选择{" "}
          <span className="text-primary font-bold">{count}</span> 个路口
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <label className="text-sm font-medium">选择控制方案</label>
          <Select onValueChange={setSelectedPlan}>
            <SelectTrigger>
              <SelectValue placeholder="请选择一个方案..." />
            </SelectTrigger>
            <SelectContent>
              {trafficControlPlans.map((plan) => (
                <SelectItem key={plan.id} value={plan.name}>
                  {plan.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
      <CardFooter>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="w-full" disabled={!selectedPlan}>
              <Rocket className="mr-2 h-4 w-4" />
              立即部署
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>确认部署操作</DialogTitle>
              <DialogDescription>
                您确定要将{" "}
                <span className="text-primary font-semibold">
                  {selectedPlan}
                </span>{" "}
                部署到已选择的{" "}
                <span className="text-primary font-semibold">{count}</span>{" "}
                个路口吗？此操作将立即生效。
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">取消</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button onClick={handleConfirmDeploy}>确认部署</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  )
}

export default function Page() {
  const [selectedIntersectionCount] = useState(3)

  return (
    <div className="flex h-full w-full flex-col gap-6 p-4 sm:p-6 lg:flex-row">
      <div className="h-[calc(100vh-8rem)] flex-grow lg:w-2/3">
        <IntersectionSelectionMap />
      </div>
      <div className="flex flex-col gap-6 lg:w-1/3">
        <PlanDeploymentControl count={selectedIntersectionCount} />
        <div className="flex-grow">
          <DeploymentHistoryTable />
        </div>
      </div>
    </div>
  )
}
