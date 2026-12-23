"use client";

export function PromoBar() {
  const message =
    "Envío gratuito dentro de Córdoba Capital · Envío sin cargo al resto del país en compras desde $80.000 · Recibí tu café en 24 hs en Córdoba Capital.";

  return (
    <div className="fixed top-0 z-[60] h-8 w-full overflow-hidden bg-blue-600 text-white">
      <div className="animate-scroll flex whitespace-nowrap text-xs font-medium tracking-wide">
        <span className="px-8 py-2">{message}</span>
        <span className="px-8 py-2" aria-hidden>
          {message}
        </span>
      </div>
    </div>
  );
}
