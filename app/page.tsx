"use client";

import { useMemo, useState } from "react";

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

    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: 24,
        fontFamily: "system-ui",
      }}
    >



      {/*titiulo*/}
      <h1 style={{ fontSize: 22, marginBottom: 8 }}>{title}</h1>

      <p style={{ marginTop: 0, opacity: 0.8 }}>
        Botón “Siguiente turno” alterna entre OpenAI (cloud) y Llama (local).
      </p>

      {/* Controles */}
      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
        {/* Input del tema (solo editable antes de empezar) */}
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Tema inicial"
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 8,
            border: "1px solid #ccc",
          }}
          disabled={loading || history.length > 0}
        />

        {/*boton iniciar conversacion */}
        <button
          onClick={startConversation}
          disabled={loading || history.length>9}//<-- se desactiva al llegar a 10 mensajes
          style={{
            padding: "10px 14px",
            borderRadius: 8,
            border: "1px solid #ccc",
          }}
        >
          {
            loading
            ? "Generando conversación..."
            : history.length >= 10
            ? "Conversación finalizada"
            : "Iniciar conversación"
          }
        </button>

        {/* Botón reset */}
        <button
          onClick={reset}
          disabled={loading}
          style={{
            padding: "10px 14px",
            borderRadius: 8,
            border: "1px solid #ccc",
          }}
        >
          Reset
        </button>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div
          style={{
            padding: 12,
            borderRadius: 8,
            border: "1px solid #f99",
            marginBottom: 12,
          }}
        >
          <strong>Error:</strong> <span>{error}</span>
        </div>
      )}

      {/* Caja de conversación */}
      <div
        style={{
          minHeight: 360,
          padding: 12,
          borderRadius: 12,
          border: "1px solid #ddd",
          background: "#fafafa",
          overflowY: "auto",
          whiteSpace: "pre-wrap",
        }}
      >
        {/* Mensaje inicial */}
        {history.length === 0 ? 
        (
          <div style={{ opacity: 0.6 }}>
            Aún no hay conversación. Pulsa “Siguiente turno” para que empiece
            OpenAI.
          </div>
        ) : 
        (
          // Renderizamos cada mensaje del historial
          history.map((m, i) => 
          (
            <div
              key={i}
              style={{
                marginBottom: 10,
                padding: 10,
                borderRadius: 10,
                border: "1px solid #e5e5e5",
                background: "white",
              }}
            >
              {/* Quién habla */}
              <div
                style={{
                  fontSize: 12,
                  opacity: 0.7,
                  marginBottom: 6,
                }}
              >
                {m.speaker.toUpperCase()}
              </div>

              {/* Texto del mensaje */}
              <div>{m.content}</div>
            </div>
          ))
        )}
      </div>
    </main>
  </>/*fin del app header */


  );
}
