"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

//librerias creadas
import { AppHeader } from "@/components/header/Pageheader";




//se crea una variable de dos elementos: un binario openai/llama, 
//y un string que puede ser cualquier cosa
type ChatMsg = { speaker: "openai" | "llama"; content: string };

export default function Home() 
{

  //primer de la conversación
  const [topic, setTopic] = useState("CSS flexbox y diseño responsive");
  //Estado: historial completo de la conversación
  const [history, setHistory] = useState<ChatMsg[]>([]);
  //Estado: indica a qué LLM le toca hablar
  const [turn, setTurn] = useState<"openai" | "llama">("openai");
  // Estado: indica si estamos esperando una respuesta del backend
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const title = useMemo(() => { return `Conversación LLM vs LLM · Turno actual: ${turn.toUpperCase()}`;}, [turn]);


  //se auto llama a si mismo con la funcion startConversation
  async function nextTurn(speaker: "openai" | "llama", historySnapshot: ChatMsg[]) 
  {
    setLoading(true);
    setError(null);
  
    try {
      const endpoint =
        speaker === "openai" ? "/api/openai-turn" : "/api/llama-turn";
  
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: historySnapshot, topic }),
      });
  
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `HTTP ${res.status}`);
      }
  
      const msg = (await res.json()) as ChatMsg;
      return msg;
    } catch (e: any) {
      setError(e?.message ?? "Error desconocido");
      throw e;
    } finally {
      setLoading(false);
    }
  }

  //funcion empezar conversación: el boton de empezar en vez de ejecutar next turn, ejecutará esto:
  async function startConversation() 
  {
    if (loading || history.length > 0) return;
  
    let localHistory: ChatMsg[] = [];
    let currentTurn: "openai" | "llama" = "openai";
    
    const MAX_TURNS = 10;
    for (let i = 0; i < MAX_TURNS; i++) 
    {
      const msg = await nextTurn(currentTurn, localHistory);
  
      localHistory = [...localHistory, msg];
  
      // Actualizamos React SOLO para pintar
      setHistory([...localHistory]);
      setTurn(currentTurn === "openai" ? "llama" : "openai");
  
      // Alternamos turno local
      currentTurn = currentTurn === "openai" ? "llama" : "openai";
  
      // pausa UX
      await new Promise((r) => setTimeout(r, 500));
    }
  }


  //Reinicia la conversación.Vuelve al estado inicial
  function reset() {
    setHistory([]);
    setTurn("openai");
    setError(null);
  }

  //interfaz final visible
  return (
    <>
    <AppHeader />

    <main className="relative max-w-md mx-auto bg-neutral-100 h-[90vh] flex flex-col rounded-lg shadow-lg border border-gray-200 overflow-hidden">

      {/* Header*/}
      <div className="bg-emerald-600 text-white p-4 flex items-center gap-3">
        <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center font-bold">
          🧠
        </div>
        <div>
          <h1 className="text-lg font-semibold">{title}</h1>
          <p className="text-xs text-white/70">Conversación entre dos IA</p>
        </div>
      </div>

      {/* Zona de conversación */}
      <div className="flex-1 overflow-y-auto bg-chat-pattern p-4 space-y-3 relative">
        {history.length === 0 ? (
          <p className="text-center text-gray-500 italic text-sm mt-10">
            No hay mensajes aún. Pulsa”.
          </p>
        ) : (
          history.map((m, i) => {
            const isAI1 = m.speaker === "openai"
            return (
              <div
                key={i}
                className={`flex ${isAI1 ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                    isAI1
                      ? "bg-emerald-500 text-white rounded-br-none"
                      : "bg-white text-gray-900 rounded-bl-none border border-gray-200"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.content}</p>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Barra inferior con controles */}
      <div className="p-3 bg-white border-t border-gray-200 space-y-2">
        <div className="flex gap-2">
          <Input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Tema inicial..."
            disabled={loading || history.length > 0}
            className="flex-1 text-gray-800 border-gray-300"
          />
          <Button
            onClick={startConversation}
            disabled={loading || history.length > 9}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {loading
              ? "Generando..."
              : history.length >= 10
              ? "Fin"
              : "Iniciar"}
          </Button>
        </div>

        <div className="flex justify-end">
          <Button
            variant="outline"
            onClick={reset}
            disabled={loading}
            className="border-gray-400 text-gray-700 hover:bg-gray-100 text-xs"
          >
            Reset
          </Button>
        </div>

        {error && (
          <div className="text-red-600 text-sm p-2 bg-red-50 border border-red-200 rounded">
            {error}
          </div>
        )}
      </div>
    </main>
  </>
)
}