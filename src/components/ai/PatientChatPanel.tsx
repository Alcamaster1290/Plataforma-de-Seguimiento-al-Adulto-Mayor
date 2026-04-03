"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Input, Panel } from "@/components/ui/primitives";
import type { PatientProfileView } from "@/lib/selectors/queries";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function PatientChatPanel({ profile }: { profile: PatientProfileView }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [generating, setGenerating] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    if (!input.trim() || generating) return;
    const userMessage = input.trim();
    setInput("");
    const nextMessages: Message[] = [...messages, { role: "user", content: userMessage }];
    setMessages(nextMessages);
    setGenerating(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          messages,
          patientContext: profile,
        }),
      });

      if (!response.body) throw new Error("Sin respuesta del servidor");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      setMessages([...nextMessages, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantContent += decoder.decode(value, { stream: true });
        setMessages([...nextMessages, { role: "assistant", content: assistantContent }]);
      }
    } catch {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content:
            "Error al conectar con Claude. Verifica que la API key esté configurada en .env.local.",
        },
      ]);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Asistente Claude
        </p>
        <Button
          tone={open ? "ghost" : "primary"}
          size="sm"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Cerrar chat" : "Chat con Claude"}
        </Button>
      </div>

      {open ? (
        <Panel>
          <div className="flex flex-col gap-3">
            <div className="h-72 space-y-3 overflow-y-auto pr-1">
              {messages.length === 0 ? (
                <p className="pt-8 text-center text-sm text-muted">
                  Consulta sobre {profile.patientName} o solicita un análisis clínico.
                </p>
              ) : null}
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`rounded-[1.1rem] px-4 py-3 text-sm leading-6 whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "ml-8 bg-ink text-white"
                      : "mr-8 bg-accent-soft text-ink"
                  }`}
                >
                  {msg.content ||
                    (generating && i === messages.length - 1 ? "..." : "")}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Pregunta sobre el paciente..."
                disabled={generating}
              />
              <Button
                tone="primary"
                size="sm"
                onClick={sendMessage}
                disabled={generating || !input.trim()}
              >
                {generating ? "..." : "Enviar"}
              </Button>
            </div>
          </div>
        </Panel>
      ) : null}
    </section>
  );
}
