"use client";

import { BsCart2 } from "react-icons/bs";
import { FiUser } from "react-icons/fi";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useCart } from "@/src/context/CartContext";
import CartSidebar from "./CartSidebar";
import AuthModal from "./AuthModal";

const navIconClass =
  "text-white hover:text-[#00fc82] hover:bg-transparent focus:bg-transparent active:bg-transparent transition-colors duration-200 relative cursor-pointer min-h-10 min-w-10 flex items-center justify-center";

const cerrarDropdown = () => {
  if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
};

function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { totalItems, isCartOpen, setIsCartOpen, montado } = useCart();

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const getNavLinkClass = (href) => {
    let isActive = false;

    if (href === "/") {
      isActive = pathname === "/";
    } else if (href === "/catalogo") {
      isActive = pathname === "/catalogo" || pathname.startsWith("/producto");
    } else if (href === "/cotizador") {
      isActive = pathname === "/cotizador" || pathname === "/dimensionamiento";
    } else {
      isActive = pathname === href || pathname.startsWith(href);
    }

    return isActive
      ? "text-[#00fc82] font-bold hover:text-[#00fc82] focus:text-[#00fc82] active:text-[#00fc82] hover:bg-transparent focus:bg-transparent active:bg-transparent transition-colors duration-200"
      : "text-white hover:text-[#00fc82] focus:text-white active:text-white hover:bg-transparent focus:bg-transparent active:bg-transparent transition-colors duration-200";
  };

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("token");

      if (token) {
        setIsLoggedIn(true);

        try {
          const base64Url = token.split(".")[1];
          let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");

          while (base64.length % 4) {
            base64 += "=";
          }

          const payload = JSON.parse(window.atob(base64));
          setIsAdmin(payload.rol_id === 1);
        } catch (e) {
          console.error("Error validando token en Navbar:", e);
        }
      } else {
        setIsLoggedIn(false);
        setIsAdmin(false);
      }
    };

    checkAuth();

    const handleOpenAuth = () => setIsAuthOpen(true);

    window.addEventListener("auth-change", checkAuth);
    window.addEventListener("open-auth-modal", handleOpenAuth);

    return () => {
      window.removeEventListener("auth-change", checkAuth);
      window.removeEventListener("open-auth-modal", handleOpenAuth);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setIsAdmin(false);
    window.dispatchEvent(new Event("auth-change"));
    router.push("/");
    router.refresh();
  };

  return (
    <>
      <div className="navbar bg-[#0A1A33] border-b border-white/10 shadow-xs justify-between md:justify-start px-4 relative z-40">
        <div className="flex items-center gap-2 md:gap-6">
          <div className="dropdown md:hidden">
            <div
              tabIndex={0}
              role="button"
              aria-label="Abrir menú de navegación"
              className="btn btn-ghost text-white px-0 mr-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </div>

            <ul
              tabIndex={0}
              className="menu menu-sm dropdown-content bg-[#0F2547] text-white rounded-box z-50 mt-3 w-56 p-2 shadow-xl border border-white/10"
            >
              <li>
                <Link className={getNavLinkClass("/")} href="/" onClick={cerrarDropdown}>
                  Inicio
                </Link>
              </li>
              <li>
                <Link className={getNavLinkClass("/catalogo")} href="/catalogo" onClick={cerrarDropdown}>
                  Productos
                </Link>
              </li>
              <li>
                <Link className={getNavLinkClass("/cotizador")} href="/cotizador" onClick={cerrarDropdown}>
                  Cotizador
<<<<<<< HEAD
                </Link>
              </li>
              <li>
                <Link className={getNavLinkClass("/agenda")} href="/agenda" onClick={cerrarDropdown}>
                  Agenda
=======
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                </Link>
              </li>
              <li>
                <Link className={getNavLinkClass("/agenda")} href="/agenda" onClick={cerrarDropdown}>
                  Agenda
                </Link>
              </li>

              {isAdmin && (
                <li>
<<<<<<< HEAD
                  <Link 
                    href="/admin" 
                    onClick={cerrarDropdown}
                    className={pathname.startsWith("/admin") ? "text-[#00fc82] font-bold" : "text-white hover:text-[#00fc82] font-medium"}
=======
                  <Link
                    href="/admin"
                    onClick={cerrarDropdown}
                    className={
                      pathname.startsWith("/admin")
                        ? "text-[#00fc82] font-bold"
                        : "text-white hover:text-[#00fc82] font-medium"
                    }
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                  >
                    Panel Admin
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <Link href="/" className="cursor-pointer hover:opacity-80 transition-opacity duration-200">
            <Image
              src="/logo-anglo.png"
              alt="Anglo Electric"
              width={160}
              height={45}
              className="h-8 md:h-10 object-contain"
              style={{ width: "auto" }}
              priority
            />
          </Link>
        </div>

        <div className="hidden md:flex flex-1">
          <ul className="menu menu-horizontal px-1 items-center gap-1">
            <li>
              <Link className={getNavLinkClass("/")} href="/">
                Inicio
              </Link>
            </li>
            <li>
              <Link className={getNavLinkClass("/catalogo")} href="/catalogo">
                Productos
              </Link>
            </li>
            <li>
              <Link className={getNavLinkClass("/cotizador")} href="/cotizador">
                Cotizador
<<<<<<< HEAD
              </Link>
            </li>
            <li>
              <Link className={getNavLinkClass("/agenda")} href="/agenda">
                Agenda
=======
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
              </Link>
            </li>
            <li>
              <Link className={getNavLinkClass("/agenda")} href="/agenda">
                Agenda
              </Link>
            </li>

            {isAdmin && (
              <li className="ml-2">
<<<<<<< HEAD
                <Link 
                  href="/admin" 
=======
                <Link
                  href="/admin"
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                  className={
                    pathname.startsWith("/admin")
                      ? "bg-[#00fc82] text-[#0A1A33] px-3 py-2 rounded-lg font-bold border border-[#00fc82] transition-all"
                      : "bg-[#00fc82]/10 text-[#00fc82] hover:bg-[#00fc82] hover:text-[#0A1A33] px-3 py-2 rounded-lg font-bold border border-[#00fc82]/30 transition-all"
                  }
                >
                  Panel Admin
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div className="flex items-center gap-1 md:gap-4 ml-auto">
          {isLoggedIn ? (
            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className={navIconClass}
                aria-label="Menú de Usuario"
              >
                <div className="w-8 h-8 rounded-full bg-[#00fc82] flex items-center justify-center text-[#0F2547] font-bold text-sm border-2 border-white shadow-sm">
                  U
                </div>
              </div>

              <ul
                tabIndex={0}
                className="dropdown-content menu bg-white text-gray-800 rounded-xl z-50 mt-3 w-48 p-1.5 shadow-xl border border-slate-200"
              >
                <li>
<<<<<<< HEAD
                  <Link href="/perfil" onClick={cerrarDropdown} className="hover:bg-slate-50 font-medium">Mi Perfil</Link>
                </li>
                <li>
                  <Link href="/mis-pedidos" onClick={cerrarDropdown} className="hover:bg-slate-50 font-medium">Mis Compras</Link>
                </li>
                <li className="mt-1 pt-1 border-t border-slate-100">
                  <button 
                    onClick={() => { cerrarDropdown(); handleLogout(); }}
=======
                  <Link href="/perfil" onClick={cerrarDropdown} className="hover:bg-slate-50 font-medium">
                    Mi Perfil
                  </Link>
                </li>
                <li>
                  <Link href="/mis-pedidos" onClick={cerrarDropdown} className="hover:bg-slate-50 font-medium">
                    Mis Compras
                  </Link>
                </li>
                <li className="mt-1 pt-1 border-t border-slate-100">
                  <button
                    onClick={() => {
                      cerrarDropdown();
                      handleLogout();
                    }}
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                    className="text-red-500 hover:bg-red-50 hover:text-red-600 font-bold"
                  >
                    Cerrar Sesión
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <div
              className={navIconClass}
              aria-label="Iniciar Sesión"
              onClick={() => setIsAuthOpen(true)}
            >
              <FiUser className="h-6 w-6" />
            </div>
          )}

          <div
            className={navIconClass}
            aria-label="Abrir carrito"
            onClick={() => setIsCartOpen(true)}
          >
            <BsCart2 className="h-6 w-6" />
            {montado && totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#00fc82] text-[#0F2547] text-xs font-black w-5 h-5 flex items-center justify-center rounded-full shadow-md animate-bounce-short">
                {totalItems}
              </span>
            )}
          </div>
        </div>
      </div>

      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
}

export default Navbar;