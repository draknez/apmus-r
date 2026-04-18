import React from 'react';

/**
 * ArsenalFarmaHelp - Contenido específico para el módulo Arsenal Farmacológico
 */
const ArsenalFarmaHelp = () => {
  return (
    <>
      <h2 className="font-medium text-2xl text-center mb-4">Ayuda sobre Solicitudes de Arsenal Farmacológico</h2>
      <strong className="text-lg block mb-2 text-slate-700 dark:text-slate-200">Gestión de Solicitudes</strong>
      <p className="mb-4">En esta sección se listan todas las solicitudes de incorporación y eliminación de medicamentos ingresadas a la unidad.</p>

      <h2 className="text-lg font-bold my-3 text-slate-700 dark:text-slate-200">Elementos del sistema</h2>
      <ul className="mb-6 list-disc ml-5 space-y-2">
        <li className="flex items-center gap-2">
          <span className="material-symbols-outlined text-lg text-green-700 bg-green-100 p-1.5 rounded-full inline-flex">sim_card_download</span>
          <span>Exportar la lista actual a formato Excel.</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="material-symbols-outlined text-lg text-slate-600 bg-slate-200 p-1.5 rounded-full inline-flex">filter_alt_off</span>
          <span>Limpiar todos los filtros de búsqueda aplicados.</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="material-symbols-outlined text-lg text-emerald-700 bg-emerald-100 p-1.5 rounded-full inline-flex">add_circle</span>
          <span>Crear una nueva solicitud de incorporación o eliminación.</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="material-symbols-outlined text-lg text-yellow-700 bg-yellow-100 p-1.5 rounded-full inline-flex">question_mark</span>
          <span>Muestra este panel de ayuda.</span>
        </li>
      </ul>

      <h2 className="text-lg font-bold my-3 text-slate-700 dark:text-slate-200">Estados de Solicitud</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-slate-400"></span>
          <span>Borrador: Solicitud iniciada pero no enviada.</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-sky-500"></span>
          <span>En Revisión: Pendiente de aprobación por jefatura.</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
          <span>Pre-Comité: En revisión técnica.</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-purple-500"></span>
          <span>Comité: En evaluación final.</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
          <span>Aprobada: Solicitud aceptada.</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-500"></span>
          <span>Rechazada: Solicitud denegada.</span>
        </div>
      </div>
    </>
  );
};

export default ArsenalFarmaHelp;
