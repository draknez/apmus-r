/**
 * FileInput - Componente React para subir archivos (Soporta múltiple)
 *
 * Permite subir uno o varios archivos (hasta un límite)
 * Muestra lista de archivos seleccionados y existentes para descargar o eliminar
 *
 * @param {string} name - Nombre del input
 * @param {string} label - Etiqueta del campo
 * @param {Array} acceptedTypes - Tipos de archivo aceptados (extensiones)
 * @param {number} maxSize - Tamaño máximo por archivo en MB
 * @param {boolean} multiple - Si permite subir varios
 * @param {number} maxFiles - Límite de archivos totales (nuevos + existentes)
 * @param {Function} onChange - Callback cuando cambian los archivos NUEVOS
 * @param {Array} existingFiles - Lista de archivos ya guardados en BD
 * @param {Function} onRemoveExisting - Callback cuando se solicita eliminar uno existente
 */

import { useState, useEffect } from 'react';
import Link from '../../ui/Link.jsx';

export default function FileInput({
  name = 'file',
  label = 'Seleccionar archivo',
  acceptedTypes = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'zip', 'jpg', 'jpeg', 'png'],
  maxSize = 10, // MB por archivo
  multiple = true,
  maxFiles = 3,
  onChange = null,
  required = false,
  showError = false,
  errorMessage = 'Este campo es obligatorio',
  className = 'grid grid-cols-2 gap-2',
  existingFiles = [], // Array de objetos { id, nombre_original, nombre_guardado, extension }
  onRemoveExisting = null,
  ...props
}) {
  const [newFiles, setNewFiles] = useState([]);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Sincronizar cambios en archivos nuevos hacia el padre
  useEffect(() => {
    if (onChange) {
      onChange(multiple ? newFiles : (newFiles[0] || null));
    }
  }, [newFiles]);

  // Limpiar archivos nuevos cuando cambia el conteo de archivos existentes 
  // (esto sucede tras un guardado exitoso)
  useEffect(() => {
    if (newFiles.length > 0) {
      setNewFiles([]);
    }
  }, [existingFiles.length]);

  /**
   * Validar tipo de archivo
   */
  const isValidFileType = (file) => {
    const extension = file.name.split('.').pop().toLowerCase();
    return acceptedTypes.includes(extension);
  };

  /**
   * Validar tamaño de archivo
   */
  const isValidFileSize = (file) => {
    const sizeMB = file.size / (1024 * 1024);
    return sizeMB <= maxSize;
  };

  /**
   * Manejar selección de archivos (vía input o drop)
   */
  const processFiles = (filesList) => {
    const incomingFiles = Array.from(filesList);
    const validFiles = [];
    let lastError = '';

    // Espacio disponible
    const currentTotalCount = newFiles.length + existingFiles.length;
    const availableSlots = maxFiles - currentTotalCount;

    if (availableSlots <= 0) {
      setError(`Límite máximo de ${maxFiles} archivos alcanzado.`);
      return;
    }

    // Tomar solo los que quepan
    const filesToProcess = multiple ? incomingFiles.slice(0, availableSlots) : [incomingFiles[0]];

    filesToProcess.forEach(file => {
      if (!isValidFileType(file)) {
        lastError = `Tipo "${file.name.split('.').pop()}" no permitido.`;
        return;
      }
      if (!isValidFileSize(file)) {
        lastError = `"${file.name}" supera los ${maxSize}MB.`;
        return;
      }
      validFiles.push(file);
    });

    if (lastError) setError(lastError);
    else setError('');

    if (validFiles.length > 0) {
      if (multiple) {
        setNewFiles(prev => [...prev, ...validFiles]);
      } else {
        setNewFiles(validFiles);
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      processFiles(e.target.files);
      // Resetear para permitir seleccionar el mismo archivo si se eliminó
      e.target.value = '';
    }
  };

  /**
   * Manejar drag & drop
   */
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      processFiles(e.dataTransfer.files);
    }
  };

  /**
   * Formatear tamaño de archivo
   */
  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  /**
   * Obtener icono según extensión
   */
  const getFileIcon = (filename) => {
    const ext = filename?.split('.').pop().toLowerCase();
    const icons = {
      pdf: '📄',
      doc: '📝', docx: '📝',
      xls: '📊', xlsx: '📊',
      zip: '🗜️',
      jpg: '🖼️', jpeg: '🖼️', png: '🖼️'
    };
    return icons[ext] || '📎';
  };

  const removeNewFile = (index) => {
    setNewFiles(prev => prev.filter((_, i) => i !== index));
    if (error && error.includes('Límite')) setError('');
  };

  const removeExistingFile = (file, index) => {
    if (onRemoveExisting) {
      if (window.confirm(`¿Estás seguro de que deseas eliminar permanentemente el archivo "${file.nombre_original}"?`)) {
        onRemoveExisting(file, index);
      }
    }
  };

  const totalFiles = newFiles.length + existingFiles.length;
  const canAddMore = totalFiles < maxFiles;

  // Determinar si hay error
  const hasError = error || showError;
  const displayError = error || (showError ? errorMessage : '');

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Info de tipos y límites - Mejorada */}
      <div className="flex justify-between items-center">
        <p className="text-xs text-slate-600 dark:text-slate-400">
          <span className="font-semibold">Formatos:</span> {acceptedTypes.join(', ')} •
          <span className="font-semibold"> Máx:</span> {maxSize}MB c/u
        </p>
        <p className={`text-xs font-bold ${totalFiles >= maxFiles ? 'text-orange-500' : 'text-slate-500'}`}>
          {totalFiles} / {maxFiles} archivos
        </p>
      </div>

      {/* Area de Drop / Selección */}
      {canAddMore && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            relative rounded-xl border-2 border-dashed p-4 text-center transition-all cursor-pointer group
            ${isDragging
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900'
              : hasError
                ? 'border-red-500'
                : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
            }
          `}
        >
          <input
            type="file"
            name={name}
            onChange={handleFileChange}
            accept={acceptedTypes.map(ext => `.${ext}`).join(',')}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            multiple={multiple}
            required={required && totalFiles === 0}
            {...props}
          />
          <div className="flex flex-col items-center gap-1">
            <span className="material-symbols-outlined text-3xl text-slate-400 group-hover:text-emerald-500 transition-colors">
              cloud_upload
            </span>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {totalFiles === 0 ? 'Selecciona o arrastra archivos' : 'Añadir más archivos'}
            </p>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest">
              Haz clic o arrastra
            </p>
          </div>
        </div>
      )}

      {/* Lista de archivos (Nuevos + Existentes) */}
      {(newFiles.length > 0 || existingFiles.length > 0) && (
        <div className="space-y-2 mb-4 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
          {/* Existentes (Ya en el servidor) */}
          {existingFiles.map((file, idx) => (
            <div key={`exist-${idx}`} className="flex items-center gap-3 bg-emerald-600 dark:bg-emerald-800 p-2 rounded-lg shadow-lg">
              <span className="text-xl">{getFileIcon(file.nombre_original)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white truncate" title={file.nombre_original}>
                  {file.nombre_original}
                </p>
                <p className="text-[10px] text-emerald-100 opacity-80 uppercase font-mono">
                  Actual • {file.extension}
                </p>
              </div>
              <div className="flex gap-1">
                <Link
                  to={`/docs/af_arch/${file.nombre_guardado}`}
                  target="_blank"
                  className="p-1 hover:bg-emerald-500 rounded text-white"
                  title="Descargar"
                >
                  <span className="material-symbols-outlined text-sm">download</span>
                </Link>
                <button
                  type="button"
                  onClick={() => removeExistingFile(file, idx)}
                  className="p-1 hover:bg-red-500 rounded text-white"
                  title="Eliminar del servidor"
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                </button>
              </div>
            </div>
          ))}

          {/* Nuevos (Pendientes de subir) */}
          {newFiles.map((file, idx) => (
            <div key={`new-${idx}`} className="flex items-center gap-3 bg-blue-50 dark:bg-blue-900/40 p-2 rounded-lg shadow-lg">
              <span className="text-xl">{getFileIcon(file.name)}</span>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-xs font-bold text-slate-700 dark:text-blue-100 truncate" title={file.name}>
                  {file.name}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-blue-300 font-mono">
                  Nuevo • {formatFileSize(file.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeNewFile(idx)}
                className="p-1 hover:bg-red-500/20 text-red-500 rounded"
                title="Quitar"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
          ))}
        </div>
      )}



      {/* Mensaje de error */}
      {displayError && (
        <p className="mt-2 text-xs text-red-600 dark:text-red-400 font-semibold flex items-center justify-center gap-1 py-1 rounded">
          <span className="material-symbols-outlined text-xs">error</span>
          {displayError}
        </p>
      )}
    </div>
  );
}
