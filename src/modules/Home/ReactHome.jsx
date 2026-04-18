export default function ReactHome() {
  return (
    <div className="min-h-screen bg-teal-50 dark:bg-gray-900">

      {/* Contenido Principal Centrado */}
      <div className="flex-1 flex flex-col items-center justify-center pt-20 px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl shadow-xl overflow-hidden p-8 text-center border border-gray-100 dark:border-gray-700">

          {/* Logo */}
          <div className="mb-6">
            <img
              src="/images/apmuslogo.png"
              alt="APMUS Logo"
              className="h-24 w-auto mx-auto mb-4"
            />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              Bienvenido a APMUS
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2">
              Plataforma React de Nueva Generación
            </p>
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-800 dark:text-blue-200 mb-6">
            <p className="text-sm">
              Seleccione "Acceder" en la barra superior para iniciar sesión.
            </p>
          </div>

          {/* Footer pequeño */}
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <p className="text-xs text-gray-400">
              Hospital las Higueras &copy; {new Date().getFullYear()}
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
