"use client";

import { useEffect, useRef, useState } from "react";

type SiteNoticeModalProps = {
  enabled?: boolean;
};

const returnDate = new Date("2027-01-13T09:00:00-03:00");

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  hasReturned: boolean;
};

function getCountdown(): Countdown {
  const remainingMilliseconds = Math.max(
    0,
    returnDate.getTime() - Date.now(),
  );
  const remainingSeconds = Math.floor(remainingMilliseconds / 1000);

  return {
    days: Math.floor(remainingSeconds / 86400),
    hours: Math.floor((remainingSeconds % 86400) / 3600),
    minutes: Math.floor((remainingSeconds % 3600) / 60),
    seconds: remainingSeconds % 60,
    hasReturned: remainingMilliseconds === 0,
  };
}

function ReturnCountdown() {
  const [countdown, setCountdown] = useState<Countdown>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    hasReturned: false,
  });

  useEffect(() => {
    const updateCountdown = () => setCountdown(getCountdown());

    updateCountdown();
    const interval = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const units = [
    { label: "Dias", value: countdown.days },
    { label: "Horas", value: countdown.hours },
    { label: "Minutos", value: countdown.minutes },
    { label: "Segundos", value: countdown.seconds },
  ];
  const hasReturned = countdown.hasReturned;

  return (
    <div
      className="rounded-2xl border border-[#b8d3f5] bg-[linear-gradient(135deg,#082249,#1554a0)] p-3 text-white"
      role="timer"
      aria-live="polite"
      aria-label={
        hasReturned
          ? "Retorno a partir de agora"
          : `Faltam ${countdown.days} dias, ${countdown.hours} horas, ${countdown.minutes} minutos e ${countdown.seconds} segundos`
      }
    >
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#bcd7fb]">
        Contagem regressiva para o retorno
      </p>
      {hasReturned ? (
        <p className="mt-3 text-center text-xl font-bold">Retorno a partir de agora</p>
      ) : (
        <div className="mt-2 grid grid-cols-4 gap-2">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="min-w-0 rounded-xl border border-white/15 bg-white/10 px-1 py-2 text-center"
            >
              <strong className="block font-heading text-2xl leading-none tabular-nums sm:text-3xl">
                {unit.value.toString().padStart(2, "0")}
              </strong>
              <span className="mt-1 block text-[0.65rem] font-bold uppercase tracking-[0.08em] text-[#d7e7fb]">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SiteNoticeModal({ enabled = false }: SiteNoticeModalProps) {
  const [isOpen, setIsOpen] = useState(enabled);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!enabled || !isOpen || !dialog) {
      return;
    }

    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [enabled, isOpen]);

  if (!enabled || !isOpen) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={() => setIsOpen(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setIsOpen(false);
        }
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-[#18457f] bg-white p-0 text-[#071427] shadow-2xl backdrop:bg-[#041022]/80 backdrop:backdrop-blur-sm"
      aria-modal="true"
      aria-labelledby="site-notice-title"
      aria-describedby="site-notice-description"
    >
      <div className="relative bg-linear-to-br from-[#082249] to-[#13427e] px-6 pt-6 pb-4 sm:px-8">
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#071427]/85 text-2xl leading-none text-white transition hover:bg-[#0c57d0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f79ff]"
          aria-label="Fechar aviso de atendimento"
          title="Fechar aviso"
        >
          <span aria-hidden="true">&times;</span>
        </button>
        <p className="pr-12 text-xs font-bold uppercase tracking-[0.18em] text-[#afd0ff]">
          Comunicado importante
        </p>
        <h2
          id="site-notice-title"
          className="mt-2 font-heading text-3xl font-bold tracking-tight text-white"
        >
          AVISO FÉRIAS COLETIVAS
        </h2>
      </div>
      <div className="space-y-3 px-6 py-5 sm:px-8">
        <div id="site-notice-description" className="space-y-2 text-justify text-base leading-6">
          <p>
            A partir de <strong>17 de Dezembro de 2026</strong> e retorno em{" "}
            <strong>13 de Janeiro de 2027</strong>.
          </p>
          <p>
            Nosso pessoal está de férias coletivas para recuperar as energias e iremos aproveitar esse período para fazer algumas reformas e manutenções para um melhor atendimento em nosso retorno em 2027.
          </p>
        </div>
        <ReturnCountdown />
        <div className="relative overflow-hidden rounded-2xl border border-[#c9def7] bg-[#f0f6ff] px-4 py-3 text-center">
          {["left-1", "right-1 -scale-x-100"].map((position) => (
            <svg
              key={position}
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 h-full w-16 text-[#4c83bd]/25 ${position}`}
              viewBox="0 0 64 72"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
            >
              <path d="M17 0v15m-4 0h8v4h-8z" />
              <circle cx="17" cy="29" r="10" />
              <path d="M11 28c3-3 9-3 12 0M38 9v10m-5-5h10M45 42v14m-7-7h14M13 54v6m-3-3h6" />
            </svg>
          ))}
          <p className="relative font-semibold text-[#0c2e5e]">
            Desejamos a você e sua família Boas Festas
            <br />
            e um próspero 2027
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="w-full rounded-md bg-[#0c57d0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0846ab] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f79ff]"
        >
          Fechar aviso
        </button>
      </div>
    </dialog>
  );
}