import Image from "next/image";
import Link from "next/link";
import { FiMail, FiMapPin, FiClock } from "react-icons/fi";

export default function Footer() {
  return (
    <footer className="bg-[#0A1A33] text-slate-300 border-t border-white/10">
      <div className="container mx-auto px-4 py-10 sm:py-12 max-w-7xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Marca */}
          <div className="space-y-3">
            <Image
              src="/logo-anglo.png"
              alt="Logo Anglo Electric"
              width={140}
              height={40}
              style={{ width: "auto" }}
              className="h-9 object-contain"
            />
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Equipamiento fotovoltaico e instalaciones solares On-Grid, Híbridas y Off-Grid con evaluación técnica en terreno.
            </p>
          </div>

          {/* Enlaces */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Navegación</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-[#00fc82] transition-colors">Inicio</Link></li>
              <li><Link href="/catalogo" className="hover:text-[#00fc82] transition-colors">Catálogo de productos</Link></li>
              <li><Link href="/cotizador" className="hover:text-[#00fc82] transition-colors">Cotizador solar</Link></li>
              <li><Link href="/agenda" className="hover:text-[#00fc82] transition-colors">Agendar visita técnica</Link></li>
            </ul>
          </div>

          {/* Cobertura y contacto */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Cobertura y contacto</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <FiMapPin className="w-4 h-4 text-[#00fc82] shrink-0 mt-0.5" />
                <span>Valparaíso, Viña del Mar, Concón, Quilpué y Villa Alemana.</span>
              </li>
              <li className="flex items-center gap-2">
                <FiMail className="w-4 h-4 text-[#00fc82] shrink-0" />
                <span className="break-all">angloelectric.chile@gmail.com</span>
              </li>
              <li className="flex items-center gap-2">
                <FiClock className="w-4 h-4 text-[#00fc82] shrink-0" />
                <span>Lunes a viernes · 09:00 a 18:00 hrs</span>
              </li>
            </ul>
          </div>

          {/* Comunidad */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Comunidad</h3>
            <div className="flex items-center gap-3">
              <a
                href="https://www.facebook.com/angloelectric"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Perfil de Facebook de Anglo Electric"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 hover:border-[#00fc82] hover:text-[#00fc82] transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" className="fill-current" aria-hidden="true">
                  <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" />
                </svg>
                <span>Facebook</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Anglo Electric SpA. Todos los derechos reservados.</p>
          <p>Región de Valparaíso, Chile</p>
        </div>
      </div>
    </footer>
  );
}
