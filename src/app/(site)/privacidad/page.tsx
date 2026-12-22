import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de privacidad | Orí Cafe",
  description:
    "Cómo Orí Cafe usa datos de navegación y de compra, incluido el píxel de Meta, para medir publicidad.",
};

const sections = [
  {
    title: "Quiénes somos",
    body: "Orí Cafe es una microtostadora de café de especialidad en Córdoba, Argentina. Esta política explica qué datos se usan en www.oricafe.com.ar y para qué.",
  },
  {
    title: "Datos que usamos",
    body: "En la web se pueden registrar visitas, productos vistos, productos agregados al carrito y el inicio de un pedido por WhatsApp. Si confirmamos una venta, también podemos usar el monto, los productos vendidos y el teléfono de contacto para medir esa compra.",
  },
  {
    title: "Píxel de Meta y medición de publicidad",
    body: "Usamos el píxel de Meta y, cuando corresponda, la API de Conversiones de Meta para medir campañas de ventas. Eso implica enviar a Meta datos de navegación y, si una compra se concreta, datos de esa venta. Meta usa esa información según sus propias políticas para atribuir y optimizar anuncios.",
  },
  {
    title: "Pedidos por WhatsApp",
    body: "El pedido se arma en la web y se envía por WhatsApp. El mensaje incluye el detalle del carrito y el número de pedido. WhatsApp trata esos datos según sus condiciones.",
  },
  {
    title: "Cookies",
    body: "El píxel de Meta puede guardar cookies en el navegador, como _fbp y _fbc, para reconocer la visita y relacionarla con un anuncio.",
  },
  {
    title: "Contacto",
    body: "Para consultas sobre privacidad escribinos a oritostadores@gmail.com o por WhatsApp al +54 351 305-3755.",
  },
];

export default function PrivacidadPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-10">
      <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-gray-600">
        Legal
      </p>
      <h1 className="mb-6 text-3xl font-medium tracking-tight text-gray-900">
        Política de privacidad
      </h1>
      <p className="mb-12 text-sm leading-relaxed text-gray-600">
        Última actualización: diciembre 2026.
      </p>
      <div className="space-y-10">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="mb-3 text-lg font-medium text-gray-900">
              {section.title}
            </h2>
            <p className="text-sm leading-relaxed text-gray-600">{section.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
