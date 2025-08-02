"use client"

import { Application, extend } from "@pixi/react"
import { Assets, Container, Graphics, Sprite, Texture } from "pixi.js"
import { useEffect, useRef, useState } from "react"

extend({
  Container,
  Graphics,
  Sprite,
})

function BunnySprite() {
  const spriteRef = useRef(null)

  const [texture, setTexture] = useState(Texture.EMPTY)

  useEffect(() => {
    if (texture === Texture.EMPTY) {
      Assets.load("https://pixijs.com/assets/bunny.png").then((result) => {
        setTexture(result)
      })
    }
  }, [texture])

  return (
    <pixiSprite
      ref={spriteRef}
      anchor={0.5}
      eventMode={"static"}
      texture={texture}
      x={100}
      y={100}
    />
  )
}

export default function Component() {
  const parentRef = useRef(null!)

  return (
    <div ref={parentRef}>
      <Application resizeTo={parentRef.current}>
        <BunnySprite />
      </Application>
    </div>
  )
}
