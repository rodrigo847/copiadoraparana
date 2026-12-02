"use client";

import { FormEvent, useMemo, useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { buildQuote } from "@/lib/orcamento-quote";

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
};

export function OrcamentoChatBasic() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      text: "Descreva seu orçamento abaixo:",
    },
  ]);

  const placeholder = useMemo(
    () => "Ex: preciso de 100 adesivos 3x3cm em vinil fosco com meio corte",
    []
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const clean = prompt.trim();
    if (!clean) return;

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      text: clean,
    };

    const quote = buildQuote(clean);
    const assistantText = quote.ok
      ? `${quote.summary}`
      : `${quote.error}\n\n${quote.hint ?? "Tente algo como: 150 adesivos 3x3cm em vinil brilho."}`;

    const assistantMessage: ChatMessage = {
      id: Date.now() + 1,
      role: "assistant",
      text: assistantText,
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setPrompt("");

    // Salva a interação no Firestore para aprendizado futuro
    addDoc(collection(db, "chat_logs"), {
      pergunta: clean,
      resposta: assistantText,
      resolvido: quote.ok,
      campos_faltando: quote.missing ?? [],
      timestamp: serverTimestamp(),
    }).catch(() => {
      // falha silenciosa — não impacta o usuário
    });
  };

  return (
    <section className="mx-auto w-full max-w-none rounded-2xl border border-[#c7d4e6] bg-[#f7f9fc] px-5 py-7 shadow-[0_12px_28px_rgba(19,38,68,0.08)] sm:px-7 sm:py-8">
      <div className="rounded-2xl border border-[#d3e1f3] bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#d9e9ff] text-[#165bb8]">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
            </svg>
          </span>
          <div>
            <h2 className="font-heading text-2xl tracking-tight text-[#0f1f39]">Chat de Orçamento!</h2>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                message.role === "assistant"
                  ? "bg-[#eef5ff] text-[#193a62]"
                  : "ml-auto bg-[#1b63c4] text-white"
              }`}
            >
              <p className="whitespace-pre-line">{message.text}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            className="h-12 w-full rounded-2xl border border-[#c8d2df] bg-white px-4 text-[1rem] text-[#203653] outline-none transition focus:border-[#77a6e7]"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder={placeholder}
          />
          <button
            type="submit"
            className="inline-flex h-12 items-center justify-center rounded-2xl bg-[#79a2e3] px-6 text-[1rem] font-semibold text-white transition hover:bg-[#668fd3]"
          >
            Orçar
          </button>
        </form>
      </div>
    </section>
  );
}
