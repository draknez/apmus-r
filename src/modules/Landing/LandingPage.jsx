/**
 * ========================================================================
 * APMUS - Landing Page (React)
 * ========================================================================
 * Landing institucional del Hospital Las Higueras
 * Primera conversión de Blade a React
 */

// import React from 'react';

export default function LandingPage() {
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 via-emerald-500 to-blue-500 flex flex-col">

      {/* Contenedor principal */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="relative z-10 bg-white rounded-3xl shadow-2xl max-w-5xl w-full overflow-hidden">

          {/* Header institucional */}
          <div className="bg-gradient-to-r from-green-400 to-blue-500 p-8 md:p-12">
            <div className="flex flex-col items-center text-center">

              {/* Logo principal APMUS */}
              <div className="floating mb-6">
                <img
                  src="/images/apmuslogo.png"
                  alt="Logo APMUS"
                  className="h-32 md:h-40 w-auto drop-shadow-2xl"
                />
              </div>

              {/* Logo del Hospital */}
              <div className="mb-4">
                <img
                  src="/images/logoL.png"
                  alt="Hospital las Higueras"
                  className="h-16 md:h-20 w-auto drop-shadow-lg"
                />
              </div>

              {/* Título y descripción */}
              <div className="mt-6 text-white">
                <p className="text-lg md:text-xl font-light mb-2 opacity-95">
                  Aplicación Modular para Unidades Sistematizadas
                </p>
                <h1 className="text-2xl md:text-3xl font-bold tracking-wide">
                  Hospital las Higueras
                </h1>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Footer institucional */}
      <footer className="w-full bg-white/20 backdrop-blur-md border-t border-white/30 p-6 mt-auto">
        <div className="max-w-7xl mx-auto">

          {/* Contenedor principal en 3 columnas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center mb-6">

            {/* Izquierda: Logo ministerial */}
            <div className="flex justify-center md:justify-start">
              <picture>
                <source srcSet="/images/HH-bln.png" media="(prefers-color-scheme: dark)" />
                <img
                  src="/images/HH-clr.png"
                  alt="Logo Ministerial Hospital las Higueras"
                  className="h-20 md:h-24 w-auto opacity-90 hover:opacity-100 transition"
                />
              </picture>
            </div>

            {/* Centro: Ico y descripción */}
            <div className="flex flex-col items-center text-center">
              <img
                src="/images/ico.png"
                alt="APMUS Logo"
                className="h-14 w-auto drop-shadow mb-2"
              />
              <p className="text-white font-medium text-sm drop-shadow">
                Aplicación Modular para Unidades Sistematizadas
              </p>
            </div>

            {/* Derecha: Información del área */}
            <div className="flex justify-center md:justify-end">
              <div className="text-center md:text-right">
                <p className="text-white/90 font-semibold text-base">
                  Hospital las Higueras
                </p>
                <p className="text-white/80 text-sm">
                  Área TIC • Unidad de Sistemas
                </p>
              </div>
            </div>

          </div>

          {/* Línea divisoria y derechos */}
          <div className="border-t border-white/30 pt-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-2">
              <p className="text-white/80 text-sm">
                &copy; {currentYear} Hospital las Higueras. Todos los derechos reservados.
              </p>
              <p className="text-white/70 text-sm">
                Tecnología al servicio de la salud 🫀🫁🧠
              </p>
            </div>
          </div>

        </div>
      </footer>

      {/* Estilos de animación */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        .floating {
          animation: float 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
