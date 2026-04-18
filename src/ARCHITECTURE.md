# 📘 Guía de Arquitectura React - APMUS

Este documento define los estándares arquitectónicos para el desarrollo frontend en APMUS. El objetivo es mantener el código ordenado, escalable y fácil de entender.

---

## 🏗️ Estructura Principal

La aplicación se divide en dos grandes directorios dentro de `resources/js/react/`:

### 1. 🧩 `components/` (UI Compartida)
Aquí habitan las piezas de **LEGO** genéricas. Son componentes "tontos" que no saben de negocio, solo de interfaz.

*   **¿Regla de Oro?**: Si el componente se puede reutilizar en *ArsenalFarma* Y en *CMA* sin cambiar nada, va aquí.
*   **Subcarpetas**:
    *   `ui/`: Elementos base (Botones, Tablas, Inputs, Badges).
    *   `layouts/`: Estructuras de página (Header, Sidebar, PrivateLayout).
    *   `shared/`: Componentes complejos pero genéricos (UserMenu, A11yMenu).

### 2. 📦 `modules/` (Dominios de Negocio)
Aquí habitan las **CASAS** construidas con esos LEGOs. Cada carpeta representa una funcionalidad completa del sistema o un "Dominio".

*   **¿Regla de Oro?**: Si el componente tiene lógica de negocio específica (ej: sabe qué es un "medicamento" o un "paciente"), va aquí.

---

## 剖 Anatomía de un Módulo

Un módulo bien estructurado (ej: `modules/ArsenalFarma/`) debe seguir este patrón:

```text
modules/ArsenalFarma/
├── components/          # Componentes privados (SOLO para este módulo)
│   ├── MedicamentoCard.jsx
│   └── ResumenSolicitud.jsx
├── pages/               # Pantallas completas (Rutas)
│   ├── CrearSolicitud.jsx
│   └── ListadoSolicitudes.jsx
├── hooks/               # Lógica de negocio (Custom Hooks)
│   └── useSolicitud.js
├── context/             # Estado local del módulo
│   └── ArsenalContext.jsx
└── ArsenalFarmaApp.jsx  # Punto de entrada / Orquestador
```

---

## ☯️ Patrón: Widget (Público) vs Gestor (Privado)

En APMUS, un mismo módulo puede tener presencia tanto en la parte pública (Home) como en la privada (Workspace). **Ambos conviven en la misma carpeta del módulo**.

### Ejemplo: Módulo "Enlaces"

El módulo `modules/Enlaces/` contendría:

1.  **El Widget (Para `/`)**:
    *   `components/EnlacesWidget.jsx`
    *   *Propósito*: Consumo rápido. Muestra lista y buscador. Se importa en `ReactHome.jsx`.

2.  **El Gestor (Para `/workspace`)**:
    *   `pages/EnlacesManager.jsx`
    *   *Propósito*: Administración completa (CRUD). Se rutea en `App.jsx` hacia `/backnd/enlaces`.

---

## 🚀 Flujo de Trabajo para Nuevos Desarrollos

1.  **¿Es una nueva funcionalidad grande?** -> Crea una carpeta en `modules/` (ej: `modules/Pabellon`).
2.  **¿Necesitas un botón especial?**
    *   Si es un botón genérico (ej: "Botón Peligro") -> Revisa/Crea en `components/ui/`.
    *   Si es un botón con lógica de negocio (ej: "Botón Reservar Pabellón") -> Crea en `modules/Pabellon/components/`.
3.  **¿Necesitas mostrar datos?**
    *   Usa `hooks/` dentro de tu módulo para llamar a la API.
    *   Usa componentes de `components/ui/` (como `Table` o `Card`) para mostrar esos datos.

---

## 📌 Checklist de Calidad
- [ ] Mi componente en `components/` no tiene lógica de negocio (no llama a APIs de "pacientes").
- [ ] Mi módulo en `modules/` es autónomo (tiene todo lo necesario para funcionar).
- [ ] Estoy reutilizando `components/ui` en lugar de crear estilos CSS ad-hoc.
- [ ] Si mi módulo tiene Widget y Gestor, ambos comparten la lógica (`hooks`).
