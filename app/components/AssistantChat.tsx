"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  sendAssistantMessage,
  type AssistantHistoryItem,
} from "../actions/assistantChat";
import MobileBackHeader from "./MobileBackHeader";

interface ChatMessage extends AssistantHistoryItem {
  id: string;
}

interface AssistantChatProps {
  activeCar: Record<string, any> | null;
  isPro: boolean;
}

function renderFormattedText(text: string) {
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? "mt-1.5" : undefined}>
        {parts.map((part, idx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={idx} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <span key={idx}>{part}</span>;
        })}
      </p>
    );
  });
}

export default function AssistantChat({
  activeCar,
  isPro,
}: AssistantChatProps) {
  const carName = useMemo(() => {
    if (!activeCar) return "tu vehículo";
    if (activeCar.brand) {
      return `${activeCar.brand} ${activeCar.model || ""}`.trim();
    }
    if (activeCar.catalogCar?.model) {
      return `${activeCar.catalogCar.model.brand?.name || ""} ${activeCar.catalogCar.model.name || ""}`.trim();
    }
    return "tu vehículo";
  }, [activeCar]);

  const overdueCount = useMemo(() => {
    if (!activeCar?.tasks) return 0;
    const currentKm = activeCar.currentKm || 0;
    const checks = activeCar.maintenanceChecks || [];
    return activeCar.tasks.filter((t: any) => {
      if (!t.frequencyKm) return false;
      const taskChecks = checks.filter((c: any) => c.taskId === t.id);
      const lastKm =
        taskChecks.length > 0
          ? Math.max(...taskChecks.map((c: any) => Number(c.kmMilestone) || 0))
          : 0;
      return currentKm >= lastKm + t.frequencyKm;
    }).length;
  }, [activeCar]);

  const quickPrompts = useMemo(() => {
    const prompts = [
      {
        label:
          overdueCount > 0
            ? `Tengo ${overdueCount} mantenimiento(s) vencido(s)`
            : "¿Qué mantenimiento me toca pronto?",
        query:
          "¿Qué mantenimientos tengo vencidos o próximos según mi kilometraje actual?",
      },
      {
        label: "Analiza mi consumo de gasolina",
        query:
          "¿Cómo va mi consumo y gasto de combustible según mis registros?",
      },
      {
        label: "Cuidados para mi kilometraje",
        query: `¿Qué revisiones preventivas me recomiendas para mi ${carName} con ${(activeCar?.currentKm || 0).toLocaleString()} km?`,
      },
      {
        label: "Diagnóstico de ruido o vibración",
        query: `Mi ${carName} hace un ruido extraño al frenar o pasar baches, ¿qué debería revisar primero?`,
      },
    ];
    return prompts;
  }, [activeCar?.currentKm, carName, overdueCount]);

  const welcomeMessage: ChatMessage = useMemo(
    () => ({
      id: "welcome",
      role: "model",
      text: `Hola, soy **Fiate AI**. Conozco el historial, kilometraje y plan de tu **${carName}**. ¿En qué te ayudo hoy?`,
    }),
    [carName],
  );

  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages([welcomeMessage]);
  }, [welcomeMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  if (!isPro) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-4 lg:max-w-2xl lg:py-12">
        <MobileBackHeader title="Asistente Fiate" />
        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/90 p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">Asistente Fiate PRO</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Chatea con la IA usando los datos reales de tu auto, kilometraje,
            historial de servicios y rendimiento de gasolina.
          </p>
          <Link
            href="/pricing"
            className="mt-6 inline-flex rounded-2xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 hover:bg-orange-400 active:scale-95 transition-all"
          >
            Mejorar a Fiate PRO
          </Link>
        </div>
      </div>
    );
  }

  if (!activeCar) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-4 lg:max-w-2xl lg:py-12">
        <MobileBackHeader title="Asistente Fiate" />
        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/90 p-8 text-center">
          <h1 className="text-xl font-bold text-white">Asistente Fiate</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Agrega o selecciona un vehículo en Inicio para empezar a chatear con
            tu mecánico IA.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-flex rounded-2xl bg-orange-500 px-6 py-2.5 text-sm font-bold text-white"
          >
            Ir a Inicio
          </Link>
        </div>
      </div>
    );
  }

  const handleSend = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    setInputText("");
    setErrorText(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const historyForApi: AssistantHistoryItem[] = messages
      .filter((m) => m.id !== "welcome")
      .map(({ role, text }) => ({ role, text }));

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const res = await sendAssistantMessage(trimmed, historyForApi);
      if (res.reply) {
        setMessages((prev) => [
          ...prev,
          { id: `model-${Date.now()}`, role: "model", text: res.reply! },
        ]);
      } else {
        setErrorText(
          res.error === "PRO_REQUIRED"
            ? "Tu cuenta necesita plan PRO para usar el Asistente Fiate."
            : res.error || "No se pudo obtener respuesta.",
        );
      }
    } catch {
      setErrorText("Error de conexión. Revisa tu internet e intenta de nuevo.");
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-6.25rem-env(safe-area-inset-bottom))] lg:h-[calc(100dvh-5.5rem)] w-full max-w-lg lg:max-w-4xl flex-col px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] lg:px-6 lg:pt-2">
      <MobileBackHeader title="Asistente Fiate" />

      {/* Encabezado del chat */}
      <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/90 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src="/icons/icon-192.png"
            alt="Fiate AI"
            className="h-9 w-9 shrink-0 rounded-xl object-cover ring-1 ring-orange-500/30"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                Asistente Fiate
              </h1>
              <span className="rounded-full bg-orange-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-500">
                PRO
              </span>
            </div>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              {carName} · {(activeCar.currentKm || 0).toLocaleString()} km
            </p>
          </div>
        </div>

        {messages.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setMessages([welcomeMessage]);
              setErrorText(null);
            }}
            className="shrink-0 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white active:scale-95 transition-all"
          >
            Nuevo chat
          </button>
        )}
      </div>

      {/* Historial de mensajes */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${
                isUser ? "justify-end" : "justify-start"
              }`}
            >
              {!isUser && (
                <img
                  src="/icons/icon-192.png"
                  alt="Fiate AI"
                  className="mt-1 h-7 w-7 shrink-0 rounded-full border border-zinc-800 object-cover"
                />
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? "rounded-br-md bg-orange-500 text-white shadow-md shadow-orange-500/20"
                    : "rounded-bl-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100"
                }`}
              >
                {renderFormattedText(msg.text)}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-start gap-2.5">
            <img
              src="/icons/icon-192.png"
              alt="Fiate AI"
              className="mt-1 h-7 w-7 shrink-0 rounded-full border border-zinc-800 object-cover"
            />
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3.5">
              <span className="h-2 w-2 animate-bounce rounded-full bg-orange-500 [animation-delay:-0.2s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-orange-500 [animation-delay:-0.1s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-orange-500" />
            </div>
          </div>
        )}

        {errorText && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-400">
            {errorText}
          </div>
        )}

        {/* Sugerencias rápidas al iniciar */}
        {messages.length <= 1 && !isTyping && (
          <div className="pt-2 space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              Preguntas rápidas
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {quickPrompts.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleSend(item.query)}
                  className="rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/80 px-4 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:border-orange-500/50 active:scale-[0.98] transition-all"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Barra de entrada */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(inputText);
        }}
        className="mt-3 pb-2"
      >
        <div className="flex items-end gap-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2 shadow-lg">
          <textarea
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend(inputText);
              }
            }}
            placeholder={`Pregunta sobre tu ${carName}...`}
            disabled={isTyping}
            className="max-h-28 flex-1 resize-none bg-transparent px-2.5 py-2 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isTyping}
            aria-label="Enviar mensaje"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white shadow-md shadow-orange-500/25 hover:bg-orange-400 active:scale-95 transition-all disabled:opacity-40"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m22 2-7 20-4-9-9-4Z" />
              <path d="M22 2 11 13" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
