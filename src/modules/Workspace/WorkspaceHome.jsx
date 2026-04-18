import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiCall } from '../../api/api';

export default function WorkspaceHome() {
  const { user } = useAuth();
  const [capsules, setCapsules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await apiCall('/backnd/workspace-data');
        setCapsules(data);
      } catch (error) {
        console.error('Error fetching workspace data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">

      {/* Welcome Title */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white uppercase">
          Bienvenido al sistema APMUS
        </h1>
        <p className="text-sm text-slate-500 dark:text-gray-400">
          (Aplicación modular para unidades sistematizadas)
        </p>
      </div>

      {/* Info Card */}
      <div className="bg-white dark:bg-slate-800 rounded shadow-md p-6 max-w-4xl mx-auto">
        <div className="space-y-4 text-justify text-slate-600 dark:text-slate-300">
          <p>
            Acá dejamos cápsulas que abordan las tareas más comunes dentro del sistema APMUS, que serán
            necesarias para mantener el funcionamiento del sistema y los módulos que lo comprenden.
          </p>
          <div className="pl-4 border-l-4 border-emerald-500">
            <p><b>Funcionarios:</b> administrar los funcionarios de la unidad.</p>
            <p><b>Anexos:</b> administrar los anexos de la unidad.</p>
            <p className="mt-2">
              <b>Solicitudes:</b> sistema de solicitudes de trabajo al área informática. Cada unidad habilitada deberá
              realizar sus órdenes de trabajo a través de este módulo en forma de solicitud.
            </p>
          </div>
          <p className="font-medium text-center text-emerald-600 dark:text-emerald-400">
            Por favor vea estas cápsulas antes de usar los módulos.
          </p>
        </div>
      </div>

      {/* Video Capsules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto">
        {capsules.map((capsule) => (
          <div key={capsule.arch_id} className="bg-stone-100 dark:bg-slate-700 rounded-xl shadow-lg overflow-hidden flex flex-col">

            {/* Title */}
            <div className="bg-stone-200 dark:bg-slate-600 p-2 text-center font-bold text-slate-700 dark:text-slate-100 uppercase text-sm">
              {capsule.arch_nombre}
            </div>

            {/* Video */}
            <div className="w-full bg-black">
              <video
                src={capsule.doc_url}
                controls
                className="w-full max-h-[300px] object-contain"
                preload="metadata"
              >
                Tu navegador no soporta el tag de video.
              </video>
            </div>

            {/* Description */}
            <div className="p-4 space-y-2 flex-1">
              <div className="flex items-center gap-2 text-slate-700 dark:text-white font-semibold text-sm">
                <span className="material-symbols-outlined bg-emerald-500 text-white p-1 rounded text-base">
                  comment
                </span>
                Transcripción video
              </div>
              <div className="text-sm text-justify text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {capsule.arch_desc}
              </div>
            </div>
          </div>
        ))}

        {capsules.length === 0 && !loading && (
          <div className="col-span-full text-center text-slate-400 py-10">
            No se encontraron cápsulas disponibles.
          </div>
        )}
      </div>
    </div>
  );
}
