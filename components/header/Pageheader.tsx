"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export function AppHeader() {
  return (
    <header className="flex items-center gap-4 border-b px-6 py-4">
      {/* Título */}
      <span className="font-black text-lg tracking-tight">
        Pelea de LLM's!
      </span>

      {/* Info / badges */}
      <div className="flex items-center gap-2">
        <Badge variant="secondary">OpenAI · Cloud</Badge>
        <Badge variant="secondary">Llama · Local</Badge>
      </div>

      
    </header>
  )
}
