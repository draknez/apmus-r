/**
 * ========================================================================
 * APMUS - Layout Principal
 * ========================================================================
 * Layout compartido para todas las páginas públicas
 */

// import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../shared/Header';

export default function PublicLayout() {
	return (
		<div className="min-h-screen bg-teal-50 dark:bg-gray-900 p-3">
			<Header />
			<Outlet />
		</div>
	);
}
