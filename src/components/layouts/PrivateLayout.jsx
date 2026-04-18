/**
 * ========================================================================
 * APMUS - Layout Privado (Backnd)
 * ========================================================================
 * Layout compartido para todas las páginas del backend
 * Incluirá: navbar, sidebar, footer, etc.
 */

import React, { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import Header from '../shared/Header';
import { useAuth } from '../../context/AuthContext';
import { MenuProvider } from '../../context/MenuContext';
import Sidebar from '../navigation/Sidebar';

export default function PrivateLayout() {
	const { isAuthenticated, loading } = useAuth();
	const [isSidebarOpen, setIsSidebarOpen] = useState(true);

	if (loading) {
		return <div className="flex justify-center items-center min-h-screen">Wait...</div>;
	}

	if (!isAuthenticated) {
		return <Navigate to="/" replace />;
	}

	return (
		<MenuProvider>
			<div className="grid grid-cols-1 grid-rows-[auto_1fr] bg-teal-50 dark:bg-gray-900 gap-3 p-3 h-screen overflow-auto scrollbar">
				{/* Header Full Width */}
				<Header />

				{/* Workspace Container (Sidebar + Content) */}
				<div className="flex flex-1">
					{/* Sidebar Navigation */}
					<Sidebar
						isOpen={isSidebarOpen}
						toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
					/>

					{/* Main Content Area */}
					<main className="flex-1 overflow-x-hidden overflow-y-auto p-3 scrollbar relative">
						<Outlet />
					</main>
				</div>
			</div>
		</MenuProvider>
	);
}
