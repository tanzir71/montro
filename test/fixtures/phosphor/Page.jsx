'use client'
import { Heart, PaperPlaneTilt, IconContext, MagnifyingGlass } from '@phosphor-icons/react'

export function Page() {
  return (
    <IconContext.Provider value={{ size: 24 }}>
      <Heart weight="fill" size={32} />
      <PaperPlaneTilt weight="bold" mirrored />
      <MagnifyingGlass />
    </IconContext.Provider>
  )
}
