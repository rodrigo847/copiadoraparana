"use client";

import { useEffect, useState } from "react";

const notices = [
  {
    title: "Férias coletivas!",
    description:
      "Estaremos em férias coletivas: \n18 de dezembro de 2026 \nretornaremos 14 de janeiro de 2027.",
  },
  {
    title: "Sábados fechados!",
    description:
      "Aderindo a nova escala 5x2, \nnão estamos mais \ntrabalhando aos sábados",
  },
];

export function RotatingSiteNotice() {
  const [noticeIndex, setNoticeIndex] = useState(0);
  const notice = notices[noticeIndex];
  const isHolidayNotice = noticeIndex === 0;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNoticeIndex((currentIndex) => (currentIndex + 1) % notices.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [noticeIndex]);

  return (
    <aside
      aria-label={`Aviso: ${notice.title}`}
      className={`relative mt-8 flex shrink-0 items-center gap-3 overflow-hidden rounded-2xl border px-4 py-4 transition-colors duration-500 sm:gap-4 lg:mt-2 lg:py-2 ${
        isHolidayNotice
          ? "border-amber-200/35 bg-[linear-gradient(110deg,rgba(251,191,36,0.12),rgba(255,255,255,0.025))]"
          : "border-cyan-200/35 bg-[linear-gradient(110deg,rgba(34,211,238,0.14),rgba(255,255,255,0.025))]"
      }`}
    >
      <svg
        className={`pointer-events-none absolute -right-4 top-1/2 h-48 w-48 -translate-y-1/2 opacity-20 sm:h-56 sm:w-56 ${
          isHolidayNotice ? "text-amber-100" : "text-cyan-100"
        }`}
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.2"
        aria-hidden="true"
      >
        {isHolidayNotice ? (
          <>
            <rect x="18" y="32" width="64" height="50" rx="8" />
            <path d="M36 32v-7a8 8 0 018-8h12a8 8 0 018 8v7M18 48h64M34 32v50M66 32v50M18 56c10 5 21 7 32 7s22-2 32-7M30 82v5m40-5v5" />
            <path d="M45 59h10v7H45z" fill="currentColor" fillOpacity=".25" />
          </>
        ) : (
          <>
            <rect x="16" y="23" width="68" height="62" rx="8" />
            <path d="M32 16v14M68 16v14M16 40h68" />
            <path d="M29 52h5m12 0h5m12 0h5M29 64h5m12 0h5M29 76h5m12 0h5" />
            <circle cx="68" cy="69" r="12" fill="currentColor" fillOpacity=".12" />
            <path d="m63 64 10 10m0-10-10 10" />
          </>
        )}
      </svg>
      <div className="relative z-10 min-w-0 flex-1">
        <p
          className={`text-xs font-semibold uppercase tracking-[0.12em] ${
            isHolidayNotice ? "text-amber-200" : "text-cyan-200"
          }`}
        >
          Aviso!
        </p>
        <div className="grid">
          {notices.map((item, index) => (
            <div
              key={item.title}
              className={`col-start-1 row-start-1 ${noticeIndex === index ? "" : "invisible"}`}
              aria-hidden={noticeIndex !== index}
            >
              <div
                key={noticeIndex === index ? "active" : "inactive"}
                className={noticeIndex === index ? "notice-slide" : undefined}
              >
                <h3 className="mt-1 whitespace-pre-line font-heading text-base font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#e7f0fb] lg:mt-2 lg:leading-5">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div
          className="-ml-2 mt-2 flex items-center gap-1.5"
          role="group"
          aria-label="Selecionar aviso"
        >
          {notices.map((item, index) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setNoticeIndex(index)}
              className="flex h-6 w-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
              aria-label={`Mostrar aviso ${index + 1}: ${item.title}`}
              aria-current={noticeIndex === index ? "true" : undefined}
            >
              <span
                className={`h-2 rounded-full transition-all duration-300 ${
                  noticeIndex === index
                    ? isHolidayNotice
                      ? "w-5 bg-amber-200"
                      : "w-5 bg-cyan-200"
                    : "w-2 bg-white/45 hover:bg-white/75"
                }`}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
