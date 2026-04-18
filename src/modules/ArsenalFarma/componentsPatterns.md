# 📚 Guía de Patrones de Componentes React

Esta guía documenta los patrones estándar para crear componentes React en el proyecto APMUS.

---

## 📑 Tabla de Contenidos

1. [Patrón 1: Componente Normal](#patrón-1-componente-normal)
2. [Patrón 2: Componente con forwardRef](#patrón-2-componente-con-forwardref)
3. [Cómo usar forwardRef en el Padre](#cómo-usar-forwardref-en-el-padre)
4. [Comparación de Patrones](#comparación-de-patrones)
5. [Cuándo usar cada patrón](#cuándo-usar-cada-patrón)

---

## Patrón 1: Componente Normal

### 🎯 Cuándo usar este patrón

- ✅ No necesitas que el componente padre acceda a métodos internos
- ✅ Es un componente de presentación o contenedor simple
- ✅ No necesitas exponer funciones al padre mediante ref
- ✅ Comunicación unidireccional: padre → hijo (props) o hijo → padre (callbacks)

### 💻 Código de Ejemplo

```javascript
import { useState } from 'react';

export default function NombreComponente({ prop1, prop2 }) {
  // -------------------------------------------------------------------------
  // ESTADO DEL COMPONENTE
  // -------------------------------------------------------------------------
  // Aquí defines el estado local usando useState
  const [contador, setContador] = useState(0);
  const [texto, setTexto] = useState('');

  // -------------------------------------------------------------------------
  // FUNCIONES AUXILIARES
  // -------------------------------------------------------------------------
  // Funciones que manejan la lógica del componente
  const handleClick = () => {
    setContador(contador + 1);
  };

  const handleChange = (e) => {
    setTexto(e.target.value);
  };

  // -------------------------------------------------------------------------
  // RENDERIZADO
  // -------------------------------------------------------------------------
  return (
    <div className="p-4 border rounded">
      <h2>Componente Normal</h2>
      <p>Prop 1: {prop1}</p>
      <p>Prop 2: {prop2}</p>
      <p>Contador: {contador}</p>
      <button onClick={handleClick}>Incrementar</button>
      <input type="text" value={texto} onChange={handleChange} />
    </div>
  );
}
```

### 📝 Características Clave

| Característica | Descripción |
|----------------|-------------|
| **Sintaxis** | `export default function NombreComponente() { ... }` |
| **Parámetros** | Solo recibe `props` |
| **Comunicación** | Props (padre → hijo) y Callbacks (hijo → padre) |
| **Complejidad** | Simple y directo |
| **Uso típico** | Componentes de UI, presentación, contenedores |

---

## Patrón 2: Componente con forwardRef

### 🎯 Cuándo usar este patrón

- ✅ El componente padre necesita llamar funciones del componente hijo
- ✅ Necesitas exponer métodos específicos al componente padre
- ✅ Quieres controlar el componente hijo desde el padre (ej: validación de formularios)
- ✅ Necesitas acceso imperativo a funcionalidades del hijo

### 💻 Código de Ejemplo

```javascript
import { useState, forwardRef, useImperativeHandle } from 'react';

/**
 * Componente hijo que expone métodos al padre mediante forwardRef
 * 
 * @param {Object} props - Propiedades del componente
 * @param {string} props.titulo - Título del formulario
 * @param {Function} props.onSubmit - Callback cuando se envía el formulario
 * @param {React.Ref} ref - Referencia que el padre usará para acceder a métodos
 */
const FormularioConRef = forwardRef(({
  titulo,
  onSubmit,
}, ref) => {
  // -------------------------------------------------------------------------
  // ESTADO DEL COMPONENTE
  // -------------------------------------------------------------------------
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [errores, setErrores] = useState({});

  // -------------------------------------------------------------------------
  // useImperativeHandle - EXPONER MÉTODOS AL PADRE
  // -------------------------------------------------------------------------
  // Este hook permite que el componente padre llame a funciones específicas
  // del componente hijo usando la ref
  useImperativeHandle(ref, () => ({
    // Método 1: Validar el formulario
    // El padre puede llamar: formularioRef.current.validar()
    validar: () => {
      const nuevosErrores = {};
      
      // Validar nombre
      if (!nombre.trim()) {
        nuevosErrores.nombre = 'El nombre es requerido';
      }
      
      // Validar email
      if (!email.trim()) {
        nuevosErrores.email = 'El email es requerido';
      } else if (!/\S+@\S+\.\S+/.test(email)) {
        nuevosErrores.email = 'Email inválido';
      }
      
      setErrores(nuevosErrores);
      
      // Retorna true si no hay errores
      return Object.keys(nuevosErrores).length === 0;
    },

    // Método 2: Limpiar el formulario
    // El padre puede llamar: formularioRef.current.limpiar()
    limpiar: () => {
      setNombre('');
      setEmail('');
      setErrores({});
    },

    // Método 3: Obtener los datos actuales
    // El padre puede llamar: formularioRef.current.obtenerDatos()
    obtenerDatos: () => {
      return {
        nombre,
        email,
      };
    },

    // Método 4: Establecer datos desde el padre
    // El padre puede llamar: formularioRef.current.establecerDatos({...})
    establecerDatos: (datos) => {
      if (datos.nombre !== undefined) setNombre(datos.nombre);
      if (datos.email !== undefined) setEmail(datos.email);
    },
  }));

  // -------------------------------------------------------------------------
  // FUNCIONES AUXILIARES
  // -------------------------------------------------------------------------
  const handleNombreChange = (e) => {
    setNombre(e.target.value);
    // Limpiar error cuando el usuario empieza a escribir
    if (errores.nombre) {
      setErrores({ ...errores, nombre: undefined });
    }
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    // Limpiar error cuando el usuario empieza a escribir
    if (errores.email) {
      setErrores({ ...errores, email: undefined });
    }
  };

  // -------------------------------------------------------------------------
  // RENDERIZADO
  // -------------------------------------------------------------------------
  return (
    <div className="p-4 border border-gray-300 dark:border-gray-600 rounded">
      <h2 className="text-lg font-bold mb-4">{titulo}</h2>

      {/* Campo Nombre */}
      <div className="mb-4">
        <label className="block mb-2">Nombre:</label>
        <input
          type="text"
          value={nombre}
          onChange={handleNombreChange}
          className="w-full px-3 py-2 border rounded dark:bg-gray-700"
        />
        {errores.nombre && (
          <p className="text-red-600 text-sm mt-1">{errores.nombre}</p>
        )}
      </div>

      {/* Campo Email */}
      <div className="mb-4">
        <label className="block mb-2">Email:</label>
        <input
          type="email"
          value={email}
          onChange={handleEmailChange}
          className="w-full px-3 py-2 border rounded dark:bg-gray-700"
        />
        {errores.email && (
          <p className="text-red-600 text-sm mt-1">{errores.email}</p>
        )}
      </div>
    </div>
  );
});

// -------------------------------------------------------------------------
// DISPLAY NAME - IMPORTANTE PARA DEBUGGING
// -------------------------------------------------------------------------
// React DevTools usará este nombre para identificar el componente
// Esto es especialmente importante con forwardRef
FormularioConRef.displayName = 'FormularioConRef';

// -------------------------------------------------------------------------
// EXPORT DEFAULT
// -------------------------------------------------------------------------
export default FormularioConRef;
```

### 📝 Características Clave

| Característica | Descripción |
|----------------|-------------|
| **Sintaxis** | `const Nombre = forwardRef((props, ref) => { ... })` |
| **Parámetros** | Recibe `props` y `ref` |
| **Hook especial** | `useImperativeHandle` para exponer métodos |
| **displayName** | Requerido para debugging en React DevTools |
| **Comunicación** | Props, Callbacks + Métodos imperativos (ref) |
| **Complejidad** | Más complejo pero más poderoso |
| **Uso típico** | Formularios con validación, componentes controlados |

---

## Cómo usar forwardRef en el Padre

### 💻 Ejemplo Completo del Componente Padre

```javascript
import { useRef } from 'react';
import FormularioConRef from './FormularioConRef';

export default function ComponentePadre() {
  // -------------------------------------------------------------------------
  // 1. CREAR LA REFERENCIA
  // -------------------------------------------------------------------------
  const formularioRef = useRef(null);

  // -------------------------------------------------------------------------
  // 2. USAR LOS MÉTODOS EXPUESTOS
  // -------------------------------------------------------------------------
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Llamar al método validar() del componente hijo
    const esValido = formularioRef.current.validar();
    
    if (esValido) {
      // Obtener los datos del formulario
      const datos = formularioRef.current.obtenerDatos();
      console.log('Datos válidos:', datos);
      
      // Enviar datos al servidor...
      
      // Limpiar el formulario después de enviar
      formularioRef.current.limpiar();
    } else {
      console.log('Formulario inválido');
    }
  };

  const handleLimpiar = () => {
    // Llamar al método limpiar() del componente hijo
    formularioRef.current.limpiar();
  };

  const handleCargarDatos = () => {
    // Establecer datos en el formulario hijo
    formularioRef.current.establecerDatos({
      nombre: 'Juan Pérez',
      email: 'juan@example.com'
    });
  };

  // -------------------------------------------------------------------------
  // 3. PASAR LA REF AL COMPONENTE HIJO
  // -------------------------------------------------------------------------
  return (
    <form onSubmit={handleSubmit}>
      {/* Pasar la ref al componente hijo */}
      <FormularioConRef
        ref={formularioRef}
        titulo="Formulario de Contacto"
      />
      
      <div className="flex gap-2 mt-4">
        <button type="submit">Enviar</button>
        <button type="button" onClick={handleLimpiar}>Limpiar</button>
        <button type="button" onClick={handleCargarDatos}>Cargar Datos</button>
      </div>
    </form>
  );
}
```

### 🔑 Pasos Clave

1. **Crear la ref**: `const formularioRef = useRef(null);`
2. **Pasar la ref al hijo**: `<FormularioConRef ref={formularioRef} />`
3. **Llamar métodos**: `formularioRef.current.validar()`

---

## Comparación de Patrones

### 📊 Tabla Comparativa

| Aspecto | Componente Normal | Componente con forwardRef |
|---------|-------------------|---------------------------|
| **Sintaxis** | `export default function Nombre() { ... }` | `const Nombre = forwardRef((props, ref) => { ... })` |
| **Recibe ref** | ❌ No | ✅ Sí (segundo parámetro) |
| **Expone métodos** | ❌ No | ✅ Sí (con `useImperativeHandle`) |
| **displayName** | ⚪ Opcional | ✅ Requerido |
| **Complejidad** | 🟢 Baja | 🟡 Media |
| **Comunicación padre→hijo** | Props | Props + Métodos imperativos |
| **Comunicación hijo→padre** | Callbacks | Callbacks + Ref |
| **Control del padre** | ❌ Limitado | ✅ Total |
| **Casos de uso** | UI, presentación | Formularios, validación |

### 🎨 Diagrama de Flujo

```
┌─────────────────────────────────────────────────────────────────┐
│                    ¿Qué patrón usar?                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
              ┌───────────────────────────────┐
              │ ¿El padre necesita llamar     │
              │ métodos del hijo?             │
              └───────────────────────────────┘
                      │               │
                     NO              SÍ
                      │               │
                      ▼               ▼
          ┌─────────────────┐  ┌──────────────────┐
          │ COMPONENTE      │  │ COMPONENTE CON   │
          │ NORMAL          │  │ forwardRef       │
          │                 │  │                  │
          │ • Más simple    │  │ • Más poderoso   │
          │ • Props/Callbacks│  │ • useImperative │
          │ • UI/Presentación│  │ • Formularios   │
          └─────────────────┘  └──────────────────┘
```

---

## Cuándo usar cada patrón

### ✅ Usa **Componente Normal** cuando:

- Estás creando componentes de UI simples (botones, cards, badges)
- Solo necesitas pasar datos del padre al hijo (props)
- La comunicación hijo→padre se hace con callbacks
- No necesitas control imperativo desde el padre
- Quieres mantener el código simple y directo

**Ejemplos**: `Button`, `Card`, `Badge`, `Avatar`, `Icon`, `Todo`

### ✅ Usa **Componente con forwardRef** cuando:

- Necesitas validar formularios desde el componente padre
- El padre debe poder limpiar o resetear el estado del hijo
- Necesitas obtener datos del hijo sin usar callbacks
- Quieres exponer métodos específicos al padre
- Estás creando componentes de formulario complejos

**Ejemplos**: `FormularioEliminacion`, `FormularioIncorporacion`, `CheckboxGroup`, `FileInput`

---

## 💡 Consejos y Mejores Prácticas

### Para Componentes Normales

1. ✅ Usa nombres descriptivos para las props
2. ✅ Define valores por defecto con destructuring: `{ prop1 = 'default' }`
3. ✅ Mantén la lógica simple y enfocada
4. ✅ Usa callbacks para comunicación hijo→padre

### Para Componentes con forwardRef

1. ✅ **SIEMPRE** agrega `displayName` después de definir el componente
2. ✅ Documenta los métodos expuestos con JSDoc
3. ✅ Expón solo los métodos necesarios (principio de mínima exposición)
4. ✅ Valida que `ref.current` existe antes de llamar métodos
5. ✅ Usa nombres descriptivos para los métodos (`validar`, `limpiar`, `obtenerDatos`)

### Estructura de Archivos Recomendada

```
components/
├── arsenalFarma/
│   ├── ArsenalFarmaForm.jsx          (Componente Normal)
│   ├── FormularioEliminacion.jsx     (forwardRef)
│   ├── FormularioIncorporacion.jsx   (forwardRef)
│   ├── todo.jsx                      (Componente Normal)
│   └── form/
│       ├── SelectInput.jsx           (Componente Normal)
│       ├── CheckboxGroup.jsx         (forwardRef)
│       └── FileInput.jsx             (forwardRef)
```

---

## 📚 Referencias

- [React forwardRef Documentation](https://react.dev/reference/react/forwardRef)
- [React useImperativeHandle Documentation](https://react.dev/reference/react/useImperativeHandle)
- [React useRef Documentation](https://react.dev/reference/react/useRef)

---

**Última actualización**: 2025-12-03  
**Proyecto**: APMUS - Sistema de Gestión Hospitalaria