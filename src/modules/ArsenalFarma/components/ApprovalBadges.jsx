/**
 * ApprovalBadges - Badges visuales para el estado de aprobación
 *
 * Props:
 * - aprobaciones: { jefe, precomite, comite } con campo decision (true/false/null)
 * - titulo: mostrar etiqueta "Aprobaciones" (default: false)
 */

const ESTADOS = {
  true: {
    icon: "check",
    css: "bg-emerald-400 text-white dark:bg-emerald-900 dark:text-emerald-300",
    label: "Aprobado",
  },
  false: {
    icon: "close",
    css: "bg-red-400 text-white dark:bg-red-900 dark:text-red-300",
    label: "Rechazado",
  },
  null: {
    icon: "pending_actions",
    css: "text-gray-500 dark:text-gray-300",
    label: "Pendiente",
  },
};

const NIVELES = [
  { key: "jefe", abrev: "J" },
  { key: "precomite", abrev: "PC" },
  { key: "comite", abrev: "C" },
];

export default function ApprovalBadges({ aprobaciones = {}, titulo = false }) {
  return (
    <div className="flex gap-1 items-center justify-center">
      {titulo && <span className="dark:text-slate-100">Aprobaciones</span>}

      {NIVELES.map(({ key, abrev }) => {
        const decision = aprobaciones[key]?.decision ?? null;
        const { icon, css, label } = ESTADOS[decision] ?? ESTADOS[null];
        return (
          <div
            key={key}
            className="flex gap-2 p-1 items-center bg-slate-200 dark:bg-slate-600 rounded cursor-pointer"
          >
            <span
              className={`inline-flex items-center justify-center w-5 h-5 rounded ${css}`}
              data-tippy-content={`${abrev}: ${label}`}
            >
              <span className="material-symbols-outlined">{icon}</span>
            </span>
            <span className="text-gray-500 dark:text-gray-100">{abrev}</span>
          </div>
        );
      })}
    </div>
  );
}
