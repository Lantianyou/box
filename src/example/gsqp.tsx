"use client"

import { useRef, useState } from "react"
import gsap from "gsap"
import { Flip } from "gsap/Flip"
import { useGSAP } from "@gsap/react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

gsap.registerPlugin(Flip, useGSAP)

interface Item {
  id: number
  color: string
  status: "entered" | "exiting"
}

let count = 0
const wrapColor = gsap.utils.wrap(["blue", "green", "red", "orange"])

function createItem(): Item {
  return { id: ++count, color: wrapColor(count), status: "entered" }
}

const gradientClasses: { [key: string]: string } = {
  blue: "bg-gradient-to-r from-cyan-400 to-blue-600",
  green: "bg-gradient-to-r from-teal-200 to-teal-600",
  red: "bg-gradient-to-r from-pink-500 to-red-500",
  orange: "bg-gradient-to-r from-yellow-400 to-orange-500",
}

export default function FlipAnimationPage() {
  const container = useRef<HTMLDivElement>(null)
  const q = gsap.utils.selector(container)

  const [layout, setLayout] = useState<{
    items: Item[]
    state?: Flip.FlipState
  }>(() => ({
    items: [createItem(), createItem(), createItem(), createItem()].reverse(),
  }))

  useGSAP(
    () => {
      if (!layout.state) return

      const removeItemsFromState = (exitingItems: Item[]) => {
        if (!exitingItems.length) return
        setLayout((prev) => ({
          ...prev,
          items: prev.items.filter((item) => !exitingItems.includes(item)),
        }))
      }

      const exiting = layout.items.filter((item) => item.status === "exiting")

      const timeline = Flip.from(layout.state, {
        absolute: true,
        ease: "power1.inOut",
        targets: q(".box, .button"),
        scale: true,
        simple: true,
        onEnter: (elements) =>
          gsap.fromTo(
            elements,
            { opacity: 0, scale: 0 },
            { opacity: 1, scale: 1, delay: 0.2, duration: 0.3 },
          ),
        onLeave: (elements) => gsap.to(elements, { opacity: 0, scale: 0 }),
      })

      timeline.add(() => removeItemsFromState(exiting))
    },
    { dependencies: [layout], scope: container },
  )

  const addItem = () => {
    setLayout({
      state: Flip.getState(q(".box, .button")),
      items: [createItem(), ...layout.items],
    })
  }

  const shuffle = () => {
    setLayout({
      state: Flip.getState(q(".box, .button")),
      items: [...gsap.utils.shuffle(layout.items)],
    })
  }

  const remove = (itemToRemove: Item) => {
    const newItems = layout.items.map((item) =>
      item.id === itemToRemove.id
        ? { ...item, status: "exiting" as const }
        : item,
    )

    setLayout({
      items: newItems,
      state: Flip.getState(q(".box, .button")),
    })
  }

  return (
    <div
      ref={container}
      className="flex w-full max-w-4xl flex-col items-center gap-8"
    >
      <div className="flex gap-4">
        <Button onClick={addItem}>Add Box</Button>
        <Button onClick={shuffle}>Shuffle</Button>
      </div>
      <div className="relative flex min-h-[150px] w-full flex-wrap justify-center gap-4 p-4">
        {layout.items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "box grid h-24 w-24 cursor-pointer place-items-center rounded-xl font-bold text-white shadow-lg select-none",
              gradientClasses[item.color],
              item.status === "exiting" && "pointer-events-none",
            )}
            onClick={() => remove(item)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") remove(item)
            }}
          >
            Click Me
          </div>
        ))}
      </div>
    </div>
  )
}
