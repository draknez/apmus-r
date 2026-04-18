import { useState } from "react";
import { useLogin } from "../hooks/useLogin";
// import { useAuth } from '../../../context/AuthContext';
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const { formData, handleChange, login, errors, loading, generalError } =
    useLogin();
  const [showPassword, setShowPassword] = useState(false);
  // Aunque AuthContext tiene 'login', aquí usamos la lógica local para el API call
  // y luego forzamos una recarga o actualización del contexto.
  // Como Laravel Auth usa cookies, una recarga completa es lo más seguro para refrescar CSRF y sesión en el primer pase.

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login();

    if (result.success) {
      // Login exitoso
      // Opcion 1: window.location.href = '/workspace' (Recarga completa, segura para cookies/csrf)
      // Opcion 2: navigate('/workspace') (SPA, requiere que AuthContext detecte el cambio)

      // Dado que el estado de autenticación viene de window.APMUS inyectado por Blade,
      // necesitamos recargar la página para que el backend inyecte el nuevo usuario.
      // Detectar si estamos accediendo por IP o dominio
      const isIp = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(
        window.location.hostname,
      );

      window.location.href = isIp
        ? "/apmus/react/workspace"
        : "/react/workspace";
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-lg shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-linear-50 from-red-500 via-orange-400 to-yellow-400 dark:via-none dark:from-blue-500 dark:to-teal-400 p-6 text-center  ">
          <div className="flex flex-col items-center justify-center mb-4">
            <img
              src="/images/logo.png"
              alt="Logo APMUS"
              className="h-12 w-auto mb-2"
            />
            <div className="logoEB text-4xl font-bold text-from-teal-400 bg-linear-to-r from-emerald-500 to-emerald-600 inline-block text-transparent bg-clip-text drop-shadow-[0_3px_3px_rgba(50,99,100,0.5)]">
              ap<b className="text-orange-400">m</b>us
            </div>
          </div>
          <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">
            Bienvenido de nuevo
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Ingresa tus credenciales para acceder
          </p>
        </div>

        {/* Form */}
        <div className="p-8">
          {generalError && (
            <div
              className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded"
              role="alert"
            >
              <p>{generalError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label
                htmlFor="rut"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                RUT
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <span className="material-symbols-outlined text-xl">
                    mail
                  </span>
                </span>
                <input
                  id="rut"
                  name="rut"
                  type="text"
                  autoComplete="rut"
                  required
                  value={formData.rut}
                  onChange={handleChange}
                  className={`pl-10 block w-full rounded-md p-2 shadow-sm border border-slate-300 focus:outline-none focus:ring-2 focus:border-emerald-500 focus:ring-emerald-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white sm:text-sm ${
                    errors.rut
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : ""
                  }`}
                  placeholder="12345678-9"
                />
              </div>
              {errors.rut && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.rut[0]}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Contraseña
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <span className="material-symbols-outlined text-xl">
                    lock
                  </span>
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className={`pl-10 pr-10 block w-full rounded-md p-2 shadow-sm border border-slate-300 focus:outline-none focus:ring-2 focus:border-emerald-500 focus:ring-emerald-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white sm:text-sm ${
                    errors.password
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : ""
                  }`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer focus:outline-none"
                  tabIndex="-1"
                >
                  <span className="material-symbols-outlined text-xl">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.password[0]}
                </p>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember"
                  name="remember"
                  type="checkbox"
                  checked={formData.remember}
                  onChange={handleChange}
                  className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="remember"
                  className="ml-2 block text-sm text-slate-700 dark:text-slate-300"
                >
                  Recordarme
                </label>
              </div>

              <div className="text-sm">
                <a
                  href="#"
                  className="font-medium text-emerald-600 hover:text-emerald-500 dark:text-emerald-400"
                >
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className={`w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors ${
                  loading ? "opacity-75 cursor-not-allowed" : ""
                }`}
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Ingresando...
                  </>
                ) : (
                  "Ingresar"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
