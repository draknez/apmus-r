// Componente SearchFilters.jsx

import React from "react";
import SearchBar from "../../components/ui/SearchBar.jsx";
import SelectInput from "../../components/ui/SelectInput.jsx";
import Input from "../../components/ui/Input.jsx";
import { useArsenalFarma } from "./ArsenalFarmaApp.jsx";
import { useUserContext } from "./hooks/useUserContext.js";
import Button from "../../components/ui/Button.jsx";
import { getAppPrefix } from "../../utils/utilidades.js";

const SearchFilters = ({ estados = [] }) => {
  const {
    filtros,
    setFiltros,
    fetchSolicitudes,
    searchTerm,
    setSearchTerm,
    showHelp,
    setShowHelp,
  } = useArsenalFarma();
  const { puedeCrear } = useUserContext();

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFiltros((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSearchChange = (val) => {
    setSearchTerm(val);
  };

  // Handler para SelectInput (recibe valor directamente)
  const handleSelectChange = (name) => (value) => {
    const newFilters = {
      ...filters,
      [name]: value,
    };
    setFilters(newFilters);
    emitFiltersChange(newFilters);
  };

  const handleReset = () => {
    setFiltros({
      fecha_inicio: "",
      fecha_fin: "",
      estado_id: "",
      tipo: "",
    });
    setSearchTerm("");
  };

  const handleExportExcel = () => {
    const params = new URLSearchParams({
      excel: "1",
      search: searchTerm,
      ...filtros,
    });
    // Remove empty params
    for (const [key, value] of params.entries()) {
      if (!value) params.delete(key);
    }
    window.location.href = `/backnd/af/list-slc?${params.toString()}`;
  };

  // const [showHelp, setShowHelp] = useState(false);
  // const helpRef = useRef(null);

  // Efecto animation ayuda

  return (
    <div className="bg-white dark:bg-slate-800 rounded-md shadow-sm p-2 font-baloo">
      <div className="flex flex-col xl:flex-row gap-4">
        {/* Barra de búsqueda y filtros */}
        <div className="flex-1 flex flex-col md:flex-row gap-2">
          <SearchBar
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Buscar..."
            className="w-full md:w-64"
          />
          {/*rango fechas*/}
          <div className="flex items-center gap-2 border inset-shadow-sm border-slate-200 dark:border-slate-600 rounded-md">
            <Input
              type="date"
              name="fecha_inicio"
              value={filtros.fecha_inicio || ""}
              onChange={handleFilterChange}
              className="border-0"
            />
            <span className="text-slate-400 font-bold">-</span>
            <Input
              type="date"
              name="fecha_fin"
              value={filtros.fecha_fin || ""}
              onChange={handleFilterChange}
              className="border-0"
            />
          </div>

          <SelectInput
            name="tipo"
            value={filtros.tipo || ""}
            onChange={(e) => handleFilterChange(e)}
            placeholder="Tipo"
            options={{ 1: "Incorporación", 0: "Eliminación" }}
            className="w-32"
          />

          <SelectInput
            name="estado_id"
            value={filtros.estado_id || ""}
            onChange={(e) => handleFilterChange(e)}
            placeholder="Estado"
            options={
              Array.isArray(estados)
                ? estados.reduce((acc, e) => ({ ...acc, [e.id]: e.nombre }), {})
                : {}
            }
            className="w-40"
          />
        </div>

        {/* Botones de acción del filtro */}
        <div className="flex gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-md shadow-sm transition-colors text-sm font-medium"
            data-tippy-content="Exportar Excel"
          >
            <span className="material-symbols-outlined font-size-20">
              download
            </span>
            <span className="hidden md:inline">Excel</span>
          </button>

          {/*nuevo filtro*/}
          <Button
            onClick={handleReset}
            variant="danger"
            icon="mop"
            data-tippy-content="Limpiar filtros"
          >
            {/* <span className="hidden md:inline">Limpiar</span> */}
          </Button>

          {/*nueva solicitud: solo visible para Prescriptores*/}
          {puedeCrear && (
            <Button
              as="a"
              href={`${getAppPrefix()}/backnd/af/create`}
              variant="primary"
              icon="add_circle"
              data-tippy-content="Nueva Solicitud"
              className="inset-y-0 right-10 flex items-center"
            >
              <span className="hidden xl:inline whitespace-nowrap">
                Nueva Solicitud
              </span>
            </Button>
          )}
          {/*Nuevo Botón Ayuda */}
          <Button
            onClick={() => setShowHelp(!showHelp)}
            variant={showHelp ? "warning" : "info"}
            icon="help"
            data-tippy-content="Ayuda"
          />
        </div>
      </div>
    </div>
  );
};

export default SearchFilters;
