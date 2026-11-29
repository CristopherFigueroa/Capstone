"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { FiArrowRight, FiCalendar, FiMapPin } from "react-icons/fi";
import ProductCard from "@/src/components/ProductCard";
import { productService } from "@/src/services/api";

const PROYECTOS = [
  {
    id: "slide1",
    src: "/proyecto-paneles.jpg",
    alt: "Arreglo de paneles solares instalados sobre cubierta metálica",
    titulo: "Sistema fotovoltaico residencial",
    zona: "Región de Valparaíso",
    posicion: "object-center",
  },
  {
    id: "slide2",
    src: "/proyecto-inversor.jpg",
    alt: "Inversor solar y batería de litio instalados con canalización",
    titulo: "Inversor y batería de litio instalados",
    zona: "Montaje y canalización",
    posicion: "object-[center_22%]",
  },
  {
    id: "slide3",
    src: "/proyecto-terreno.jpg",
    alt: "Técnico de Anglo Electric junto a paneles solares instalados",
    titulo: "Instalación directa en terreno",
    zona: "Equipo Anglo Electric",
    posicion: "object-[center_35%]",
  },
];

const PASOS = [
  {
    num: "1",
    titulo: "Calcula según tu boleta",
    texto: "Ingresa tu consumo mensual en kWh y tu comuna para conocer la potencia y el kit recomendado.",
  },
  {
    num: "2",
    titulo: "Visita técnica en tu propiedad",
    texto: "Coordinamos una evaluación de 1 hora para revisar tu techo, sombras e instalación eléctrica.",
  },
  {
    num: "3",
    titulo: "Equipos e instalación",
    texto: "Elige tus equipos con stock disponible y avanza con el respaldo técnico de nuestro equipo.",
  },
];

export default function Inicio() {
  const [slideActual, setSlideActual] = useState(0);
  const [productosDestacados, setProductosDestacados] = useState([]);

  useEffect(() => {
    const intervalo = setInterval(() => {
      setSlideActual((prev) => (prev + 1) % PROYECTOS.length);
    }, 5000);

    let cancelado = false;
    productService.getAll()
      .then((data) => {
        if (!cancelado && Array.isArray(data)) setProductosDestacados(data.slice(0, 3));
      })
      .catch(() => {});

    return () => {
      cancelado = true;
      clearInterval(intervalo);
    };
  }, []);

  const proyectoActivo = PROYECTOS[slideActual];

  return (
    <main className="w-full">
      {/* HERO MODERNO Y CLARO */}
      <section className="bg-[#0A1A33] text-white">
        <div className="container mx-auto px-4 py-10 sm:py-14 lg:py-16 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#00fc82]">
                Anglo Electric · Región de Valparaíso
              </p>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-white">
                Energía solar pensada para tu hogar y tu consumo real.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Venta de equipos fotovoltaicos e instalación de sistemas On-Grid, Híbridos y Off-Grid con visita técnica en terreno.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href="/cotizador"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#00fc82] text-[#0A1A33] font-bold text-sm hover:bg-[#00e374] transition-colors"
                >
                  <span>Cotizar mi sistema</span>
                  <FiArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/catalogo"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-white/10 text-white font-semibold text-sm border border-white/15 hover:bg-white/15 transition-colors"
                >
                  Ver catálogo
                </Link>
              </div>

              <div className="pt-1">
                <Link
                  href="/agenda"
                  className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors"
                >
                  <FiCalendar className="w-4 h-4 text-[#00fc82]" />
                  <span>Agendar visita técnica →</span>
                </Link>
              </div>
            </div>

            {/* Galería limpia de proyectos */}
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#102547] min-h-72 sm:min-h-100 lg:min-h-112 shadow-xl">
              {PROYECTOS.map((trabajo, index) => (
                <div
                  key={trabajo.id}
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    index === slideActual ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
                >
                  <Image
                    src={trabajo.src}
                    alt={trabajo.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className={`object-cover ${trabajo.posicion}`}
                    priority={index === 0}
                  />
                </div>
              ))}

              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#0A1A33]/90 via-[#0A1A33]/40 to-transparent p-5 pt-14 z-10">
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00fc82]">
                  <FiMapPin className="w-3.5 h-3.5" />
                  <span>{proyectoActivo.zona}</span>
                </p>
                <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
                  {proyectoActivo.titulo}
                </h2>

                <div className="grid grid-cols-3 gap-2 mt-3.5">
                  {PROYECTOS.map((trabajo, index) => (
                    <button
                      key={trabajo.id}
                      type="button"
                      onClick={() => setSlideActual(index)}
                      aria-label={`Ver proyecto ${index + 1}: ${trabajo.titulo}`}
                      className="py-1.5 cursor-pointer group"
                    >
                      <span
                        className={`block h-1 rounded-full transition-colors ${
                          index === slideActual ? "bg-[#00fc82]" : "bg-white/30 group-hover:bg-white/60"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTENIDO */}
      <div className="container mx-auto px-4 py-12 sm:py-18 max-w-7xl space-y-16 sm:space-y-22">
        {/* CÓMO FUNCIONA */}
        <section className="space-y-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2547] tracking-tight">
              Cómo pasamos de tu boleta al sistema instalado
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Un proceso claro, sin letra chica y con acompañamiento técnico de principio a fin.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PASOS.map((paso) => (
              <div
                key={paso.num}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 hover:border-slate-300 transition-colors"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#0A1A33] text-[#00fc82] text-sm font-bold">
                  {paso.num}
                </span>
                <h3 className="text-base font-bold text-[#0F2547]">{paso.titulo}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{paso.texto}</p>
              </div>
            ))}
          </div>

          {/* Invitación directa al cotizador y agenda */}
          <div className="bg-[#0A1A33] text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <p className="text-xs font-semibold text-[#00fc82]">
                Valparaíso · Viña del Mar · Concón · Quilpué · Villa Alemana
              </p>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                ¿Quieres saber qué sistema se ajusta a tu consumo?
              </h3>
              <p className="text-sm text-slate-300">
                Obtén tu recomendación en el cotizador o agenda una visita técnica con nuestro equipo.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/cotizador"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#00fc82] text-[#0A1A33] font-bold text-sm hover:bg-[#00e374] transition-colors"
              >
                <span>Ir al cotizador</span>
                <FiArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/agenda"
                className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white/10 text-white font-semibold text-sm border border-white/15 hover:bg-white/15 transition-colors"
              >
                Agendar visita
              </Link>
            </div>
          </div>
        </section>

        {/* PRODUCTOS DESTACADOS */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2547] tracking-tight">
                Equipos disponibles
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Paneles, inversores, baterías y kits solares con stock actualizado.
              </p>
            </div>
            <Link
              href="/catalogo"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F2547] hover:text-[#00B4D8] transition-colors"
            >
              <span>Ver todo el catálogo</span>
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {productosDestacados.map((producto) => (
              <ProductCard key={producto.id} producto={producto} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
