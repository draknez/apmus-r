/**
 * Componente de carga genérico usado como fallback en Suspense.
 * Muestra un spinner centrado mientras se carga un módulo lazy.
 *
 * @param {string} [mensaje] - Texto opcional bajo el spinner.
 */
export default function LoadingFallback ({ mensaje = 'Cargando módulo...' }) {
	return (
		<div className="flex items-center justify-center min-h-screen">
			<div className="text-center">
				<div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
				<p className="mt-4 text-gray-600 dark:text-gray-400">{mensaje}</p>
			</div>
		</div>
	);
}
