import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Lazy loading of sub-pages
const UsersList = lazy(() => import('./pages/UsersList'));
const UserForm = lazy(() => import('./pages/UserForm'));
const MassRoleEditor = lazy(() => import('./pages/MassRoleEditor'));

const UsersApp = ({ page, ...props }) => {
  return (
    <div className="users-module-container">
      <Suspense fallback={<div className="p-4 text-center">Cargando...</div>}>
        <Routes>
          <Route index element={<UsersList {...props} />} />
          <Route path="list" element={<UsersList {...props} />} />
          <Route path="create" element={<UserForm mode="create" {...props} />} />
          <Route path="edit/:id" element={<UserForm mode="edit" {...props} />} />
          <Route path="mass-edit" element={<MassRoleEditor {...props} />} />

          {/* Redirección por defecto si no coincide ninguna ruta interna */}
          <Route path="*" element={<Navigate to="." replace />} />
        </Routes>
      </Suspense>
    </div>
  );
};

export default UsersApp;
