import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Search, UploadCloud, FolderArchive, Settings, LogOut } from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '../contexts/AuthContext';

const navItems = [
    { path: '/', label: 'Buscador Global', icon: Search },
    { path: '/ingest', label: 'Nuevo Documento', icon: UploadCloud },
    { path: '/archive', label: 'Mi Archivo', icon: FolderArchive },
    { path: '/settings', label: 'Configuración', icon: Settings },
];

export function Sidebar() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error("Error al cerrar sesión", error);
        }
    };

    return (
        <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200 hidden md:flex flex-col">
            <div className="h-16 flex items-center px-6 border-b border-slate-200">
                <div className="flex items-center gap-2 text-primary-600">
                    <Home className="w-6 h-6" />
                    <span className="font-bold text-lg tracking-tight">SGD Institucional</span>
                </div>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            clsx(
                                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 font-medium",
                                isActive
                                    ? "bg-primary-50 text-primary-700 shadow-sm"
                                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                            )
                        }
                    >
                        <item.icon className="w-5 h-5 flex-shrink-0" />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-200">
                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors font-medium">
                    <LogOut className="w-5 h-5" />
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        </aside>
    );
}
