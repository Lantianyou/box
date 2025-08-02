"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { SearchIcon, PlusIcon, DownloadIcon } from "lucide-react"
import { noop } from "es-toolkit"
import type { Item } from "./data"

const CreateTrunkLineDialog = () => {
  const [isOpen, setIsOpen] = useState(false)

  const handleCreate = () => {
    noop()
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon className="mr-2 h-4 w-4" />
          新建主干线
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>新建主干线</DialogTitle>
          <DialogDescription>
            输入新主干线的名称以创建。路径将在地图上进行编辑。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              名称
            </Label>
            <Input
              id="name"
              defaultValue="主干线示例"
              className="col-span-3"
              placeholder="请输入主干线名称"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            取消
          </Button>
          <Button onClick={handleCreate}>创建</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const Toolbar = () => {
  return (
    <div className="bg-card flex items-center justify-between gap-4 rounded-t-lg border-b p-3">
      <div className="flex flex-1 items-center gap-2">
        <div className="relative w-full max-w-sm">
          <SearchIcon className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input placeholder="搜索主干线..." className="pl-10" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={noop}>
          <DownloadIcon className="mr-2 h-4 w-4" />
          导出
        </Button>
        <CreateTrunkLineDialog />
      </div>
    </div>
  )
}

export default Toolbar
