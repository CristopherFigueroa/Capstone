"use client";

import { useEffect, useRef, useState } from "react";

import api from "@/src/services/api";
import { mensajeError } from "@/src/utils/solicitudes";
import { sanitizeText } from "@/src/utils/validations";

const BIENVENIDA = {
  role: "assistant",
  content: "Hola soy el asistente solar de Anglo Electric",
};

const NOMBRES_MENU = new Set([
  "Productos",
  "Cotizador",
  "Mis Compras",
  "Mis cotizaciones",
  "Agenda",
]);

function TextoAsistente({ texto }) {
  const partes = texto.split(
    /\b(Mis cotizaciones|Mis Compras|Productos|Cotizador|Agenda)\b/g
  );

  return partes.map((parte, indice) =>
    NOMBRES_MENU.has(parte)
      ? <strong key={indice}>{parte}</strong>
      : parte
  );
}

export default function ChatbotSolar() {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState("");
  const [mensajes, setMensajes] = useState([BIENVENIDA]);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");

  const bloqueo = useRef(false);
  const historialRef = useRef(null);

  useEffect(() => {
    const historial = historialRef.current;

    if (abierto && historial) {
      historial.scrollTo({
        top: historial.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [abierto, mensajes, ocupado, error]);

  async function enviar(evento) {
    evento.preventDefault();

    const consulta = texto.trim();

    if (!consulta || bloqueo.current) return;

    bloqueo.current = true;
    setOcupado(true);
    setError("");
    setTexto("");

    const anteriores = mensajes.slice(-20);

    const mensajeUsuario = {
      role: "user",
      content: consulta,
    };

    setMensajes((actuales) => [
      ...actuales,
      mensajeUsuario,
    ]);

    try {
      const { data } = await api.post(
        "/ia/chat",
        {
          message: consulta,
          history: anteriores,
        },
        { timeout: 60000 }
      );

      if (typeof data?.reply !== "string" || !data.reply.trim()) {
        throw new Error("El asistente devolvió una respuesta vacía");
      }

      setMensajes((actuales) => [
        ...actuales,
        {
          role: "assistant",
          content: data.reply.trim(),
        },
      ]);
    } catch (fallo) {
      const detalle =
        fallo.response || fallo.request
          ? mensajeError(fallo)
          : fallo.message;

      setError(
        typeof detalle === "string" && detalle
          ? detalle
          : "No se pudo conectar con el asistente"
      );

      setTexto(consulta);

      setMensajes((actuales) =>
        actuales.filter((mensaje) => mensaje !== mensajeUsuario)
      );
    } finally {
      bloqueo.current = false;
      setOcupado(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end sm:bottom-6 sm:right-6">
      {abierto && (
        <section
          id="chat-asistente-solar"
          aria-label="Chat con el asistente solar"
          className="mb-3 flex max-h-[80dvh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#00B4D8]/30 bg-white shadow-2xl sm:w-96"
        >
          <header className="flex items-center justify-between gap-3 bg-linear-to-r from-[#09203F] to-[#007C99] px-5 py-4 text-white">
            <h2 className="font-bold">
              Asistente Solar
            </h2>

            <button
              type="button"
              onClick={() => setAbierto(false)}
              aria-label="Cerrar el chat"
              className="cursor-pointer rounded-lg px-2 py-1 text-sm font-medium hover:bg-white/20"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.2}
                stroke="currentColor"
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18 18 6M6 6l12 12"
                />
              </svg>
            </button>
          </header>

          <div
            ref={historialRef}
            role="log"
            aria-label="Conversación"
            aria-live="polite"
            className="flex min-h-48 max-h-[50dvh] flex-col gap-3 overflow-y-auto bg-slate-50 p-4 sm:max-h-96"
          >
            {mensajes.map((mensaje, indice) => {
              const esUsuario = mensaje.role === "user";

              return (
                <div
                  key={indice}
                  className={`flex flex-col ${
                    esUsuario ? "items-end" : "items-start"
                  }`}
                >
                  <span className="mb-1 text-xs text-slate-500">
                    {esUsuario ? "Tú" : "Asistente Solar"}
                  </span>

                  <p
                    className={`max-w-[90%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                      esUsuario
                        ? "bg-[#0F2547] text-white"
                        : "border border-slate-200 bg-white text-[#0F2547]"
                    }`}
                  >
                    {esUsuario ? (
                      mensaje.content
                    ) : (
                      <TextoAsistente texto={mensaje.content} />
                    )}
                  </p>
                </div>
              );
            })}

            {ocupado && (
              <p role="status" className="text-sm text-slate-500">
                Consultando
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs font-medium text-red-700"
              >
                {error}
              </p>
            )}
          </div>

          <form
            onSubmit={enviar}
            className="flex gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              type="text"
              aria-label="Mensaje para el asistente"
              placeholder="Escriba su consulta"
              autoComplete="off"
              maxLength={2000}
              value={texto}
              onChange={(evento) =>
                setTexto(sanitizeText(evento.target.value, 2000))
              }
              disabled={ocupado}
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0F2547] outline-none focus:border-[#007C99]"
            />

            <button
              type="submit"
              disabled={ocupado || !texto.trim()}
              className="cursor-pointer rounded-xl bg-[#0F2547] px-4 py-2 text-sm font-bold text-white disabled:cursor-default disabled:opacity-40"
            >
              Enviar
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        aria-expanded={abierto}
        aria-controls="chat-asistente-solar"
        onClick={() => setAbierto((actual) => !actual)}
        className="cursor-pointer rounded-full bg-[#0F2547] px-5 py-3 font-bold text-white shadow-lg hover:bg-[#17416E]"
      >
        {abierto ? "Cerrar chat" : "Asistente solar"}
      </button>
    </div>
  );
}