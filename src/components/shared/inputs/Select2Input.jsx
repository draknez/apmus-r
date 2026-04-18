/**
 * Select2Input Component (React + jQuery Select2)
 *
 * Componente para listas largas con búsqueda, selección múltiple y carga AJAX
 * Mantiene la misma API que SelectInput para consistencia
 *
 * @param {Object} options - Opciones del select { key: 'Label', key2: 'Label2' }
 * @param {function} onValueChange - Callback que recibe el nuevo valor cuando cambia
 * @param {string} placeholder - Texto del placeholder
 * @param {string} label - Etiqueta opcional
 * @param {string} id - ID del elemento
 * @param {string} name - Nombre del campo
 * @param {boolean} required - Si es requerido
 * @param {boolean} multiple - Si permite selección múltiple
 * @param {Object} ajax - Configuración AJAX para carga dinámica
 * @param {number} minimumInputLength - Mínimo de caracteres para búsqueda
 * @param {boolean} allowClear - Permite limpiar la selección
 *
 * @example
 * // Uso básico con lista larga
 * <Select2Input
 *   label="Medicamento"
 *   options={medicamentos}
 *   onValueChange={(val) => setMedicamento(val)}
 *   placeholder="Buscar medicamento..."
 * />
 *
 * @example
 * // Con AJAX para listas enormes
 * <Select2Input
 *   label="Buscar medicamento"
 *   ajax={{
 *     url: `${prefix}/api/medicamentos/search`,
 *     dataType: 'json',
 *     delay: 250,
 *     data: (params) => ({ q: params.term, page: params.page || 1 }),
 *     processResults: (data) => ({
 *       results: data.items.map(m => ({ id: m.id, text: m.nombre }))
 *     })
 *   }}
 *   minimumInputLength={2}
 * />
 *
 * @example
 * // Selección múltiple
 * <Select2Input
 *   label="Medicamentos"
 *   options={medicamentos}
 *   multiple={true}
 *   onValueChange={(valores) => setMedicamentos(valores)}
 * />
 */

import { useEffect, useRef, useState } from 'react';
import $ from 'jquery';

// Importar select2 y sus estilos
import select2 from 'select2';
import 'select2/dist/css/select2.css';
import '../../../../../css/select2-custom.css'; // Estilos personalizados
select2($);

export default function Select2Input ({
  options = {},
  onValueChange = null,
  placeholder = '-Seleccione-',
  label = null,
  disabled = false,
  required = false,
  multiple = false,
  showError = false,
  errorMessage = 'Este campo es obligatorio',
  className = '',
  id = null,
  name = null,
  defaultValue = '',
  allowClear = true,
  // Opciones específicas de Select2
  ajax = null,
  minimumInputLength = 0,
  width = '100%',
  tags = false, // Permite crear nuevas opciones
  tokenSeparators = [','], // Separadores para tags
  ...props
}) {
  const selectRef = useRef(null);
  const select2Instance = useRef(null);
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));

  // Detectar cambios de tema (Dark Mode)
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          setIsDark(document.documentElement.classList.contains('dark'));
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  // Inicializar Select2
  useEffect(() => {
    if (!selectRef.current) return;

    const $select = $(selectRef.current);

    // Configurar Select2
    const select2Config = {
      width: width,
      placeholder: placeholder,
      allowClear: allowClear,
      multiple: multiple,
      minimumInputLength: minimumInputLength,
      tags: tags,
      tokenSeparators: tokenSeparators,
      language: {
        noResults: () => 'No se encontraron resultados',
        searching: () => 'Buscando...',
        inputTooShort: (args) => {
          const remaining = args.minimum - args.input.length;
          return `Ingrese ${remaining} caracter${remaining > 1 ? 'es' : ''} más`;
        },
        loadingMore: () => 'Cargando más resultados...',
        maximumSelected: (args) => `Solo puede seleccionar ${args.maximum} elemento${args.maximum > 1 ? 's' : ''}`,
        errorLoading: () => 'No se pudieron cargar los resultados'
      },
      // Configuración AJAX si se proporciona
      ...(ajax && { ajax: ajax })
    };

    // Inicializar Select2
    $select.select2(select2Config);
    select2Instance.current = $select;

    // Setear valor inicial si existe
    if (defaultValue) {
      $select.val(defaultValue).trigger('change.select2');
    }

    // Escuchar cambios y notificar al padre
    $select.on('change', (e) => {
      const value = $(e.target).val();
      if (onValueChange) {
        onValueChange(value);
      }
    });

    // Cleanup al desmontar el componente
    return () => {
      if ($select.data('select2')) {
        $select.select2('destroy');
      }
    };
  }, []); // Solo ejecutar una vez al montar

  // Sincronizar tema con el contenedor de select2
  useEffect(() => {
    if (select2Instance.current) {
      const $container = select2Instance.current.next('.select2-container');
      if (isDark) {
        $container.addClass('select2-dark').removeClass('select2-light');
      } else {
        $container.addClass('select2-light').removeClass('select2-dark');
      }
    }
  }, [isDark]);

  // Actualizar valor cuando defaultValue cambie
  useEffect(() => {
    if (select2Instance.current && defaultValue !== undefined) {
      const currentValue = select2Instance.current.val();

      // Solo actualizar si el valor es diferente
      if (JSON.stringify(currentValue) !== JSON.stringify(defaultValue)) {
        select2Instance.current.val(defaultValue).trigger('change.select2');
      }
    }
  }, [defaultValue]);

  // Actualizar estado disabled
  useEffect(() => {
    if (select2Instance.current) {
      select2Instance.current.prop('disabled', disabled);
    }
  }, [disabled]);

  // Definir el observador fuera para poder desconectarlo
  const observerRef = useRef(null);

  // Función para aplicar estilos de dark mode
  const applyDarkModeStyles = ($select) => {
    const updateTheme = () => {
      const isDark = document.documentElement.classList.contains('dark');
      const $container = $select.next('.select2-container');

      if (isDark) {
        $container.addClass('select2-dark');
      } else {
        $container.removeClass('select2-dark');
      }
    };

    // Observar cambios en el tema (dark/light)
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    observerRef.current = observer;

    // Aplicar clase inicial con un pequeño delay para asegurar que el DOM de Select2 esté listo
    setTimeout(updateTheme, 50);
  };

  return (
    <div className={className}>
      {/* Label opcional */}
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Select que será transformado por Select2 */}
      <select
        ref={selectRef}
        id={id}
        name={name}
        disabled={disabled}
        multiple={multiple}
        required={required}
        className={`
          basis-1/2 border-0 ring-2 ring-emerald-200 
          dark:ring-orange-400/50 dark:focus:ring-orange-400 
          dark:bg-slate-800 dark:text-white 
          rounded-md p-2 shadow-lg focus:ring-emerald-500
          ${showError ? 'border-red-500' : ''}
        `}
        {...props}
      >
        {/* Opciones solo si NO es AJAX */}
        {!ajax && (
          <>
            {!multiple && <option value="">{placeholder}</option>}
            {Object.entries(options).map(([key, labelText]) => (
              <option key={key} value={key}>
                {labelText}
              </option>
            ))}
          </>
        )}
      </select>

      {/* Mensaje de error */}
      {showError && errorMessage && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400 font-semibold">
          ⚠ {errorMessage}
        </p>
      )}
    </div>
  );
}
