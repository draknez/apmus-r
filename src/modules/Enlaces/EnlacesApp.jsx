import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

const EnlacesList = lazy(() => import('./pages/EnlacesList'));
const EnlaceForm = lazy(() => import('./pages/EnlaceForm'));
const OrdenarEnlaces = lazy(() => import('./pages/OrdenarEnlaces'));

const EnlacesApp = () => {
  return (
    <div className="enlaces-module-container">
      <Suspense fallback={<div className="p-4 text-center">Cargando...</div>}>
        <Routes>
          <Route index element={<EnlacesList />} />
          <Route path="list" element={<EnlacesList />} />
          <Route path="create" element={<EnlaceForm mode="create" />} />
          <Route path="edit/:id" element={<EnlaceForm mode="edit" />} />
          <Route path="sort" element={<OrdenarEnlaces />} />
          <Route path="*" element={<Navigate to="." replace />} />
        </Routes>
      </Suspense>
    </div>
  );
};

export default EnlacesApp;
