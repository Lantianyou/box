"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"

export default function WorkspaceForm() {
  return (
    <div className="flex items-center justify-center p-10">
      <form className="sm:mx-auto sm:max-w-7xl">
        <h3 className="text-foreground text-xl font-semibold">
          创建新的设计工作空间
        </h3>
        <div className="grid grid-cols-1 gap-10">
          <div className="mt-6">
            <div className="space-y-4 md:space-y-6">
              <div className="mt-4 md:mt-0">
                <Label htmlFor="workspace" className="font-medium">
                  工作空间名称
                </Label>
                <Input id="workspace" name="workspace" className="mt-2" />
              </div>
              <div>
                <Label htmlFor="region" className="font-medium">
                  地区
                </Label>
                <Select defaultValue="iad1">
                  <SelectTrigger id="region" name="region" className="mt-2">
                    <SelectValue placeholder="选择地区" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fra1">
                      欧洲中部-1 (德国法兰克福)
                    </SelectItem>
                    <SelectItem value="iad1">
                      美国东部-1 (美国华盛顿特区)
                    </SelectItem>
                    <SelectItem value="lhr1">欧洲西部-2 (英国伦敦)</SelectItem>
                    <SelectItem value="sfo1">
                      美国西部-1 (美国旧金山)
                    </SelectItem>
                    <SelectItem value="sin1">亚太东南-1 (新加坡)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-muted-foreground mt-2 text-sm">
                  为了获得最佳性能，请选择最接近您业务的地区
                </p>
              </div>
            </div>
          </div>
        </div>
        <Separator className="my-10" />
        <div className="flex items-center justify-end space-x-4">
          <Button type="button" variant="ghost">
            取消
          </Button>
          <Button type="submit">更新</Button>
        </div>
      </form>
    </div>
  )
}
