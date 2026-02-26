
import { FolderArchive, Filter, Loader2, FileText } from 'lucide-react';

// Interfaz básica ilustrativa basada en lo que guarda Firestore
interface MinimalDocRecord {
    id: string;
    title: string;
    type: string;
    date: string;
    status: string;
}

const mockArchive: MinimalDocRecord[] = [
    { id: "DOC-088", title: "Acta Constitutiva 2024", type: "Acta", date: "24 Feb 2026", status: "COMPLETED" },
    { id: "DOC-089", title: "Contrato de Arrendamiento Local Sur", type: "Contrato", date: "23 Feb 2026", status: "COMPLETED" },
    { id: "DOC-090", title: "Factura F-4422 Equipos de Cómputo", type: "Factura", date: "20 Feb 2026", status: "PROCESSING" },
    { id: "DOC-091", title: "Oficio Circular No. 12 / RH", type: "Oficio", date: "15 Feb 2026", status: "PENDING" },
    { id: "DOC-092", title: "Póliza de Seguro Vehículos Anual", type: "Otro", date: "10 Feb 2026", status: "ERROR" }
];

export function ArchivePage() {
    const isLoading = false;

    // Este componente en un ambiente real se amarraría a un listener de Firestore onSnapshot
    // para listar todos los documentos cronológicamente o por carpetas físicas.

    return (
        <div className="space-y-6 sm:max-w-5xl mx-auto mb-10 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-3">
                        <FolderArchive className="w-8 h-8 text-primary-600" />
                        Mi Archivo Histórico
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Explora todos los documentos clasificados y registrados en el sistema.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                        <Filter className="w-4 h-4" /> Filtros
                    </button>
                </div>
            </div>

            {/* Listado en formato Tabla Moderna */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th scope="col" className="px-6 py-4 font-bold tracking-wider">Documento</th>
                                <th scope="col" className="px-6 py-4 font-bold tracking-wider">Tipo</th>
                                <th scope="col" className="px-6 py-4 font-bold tracking-wider">Fecha de Registro</th>
                                <th scope="col" className="px-6 py-4 text-center font-bold tracking-wider">Estado OCR</th>
                                <th scope="col" className="px-6 py-4 text-right font-bold tracking-wider">Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center">
                                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary-500 mb-4" />
                                        <p className="text-slate-500">Cargando archivo...</p>
                                    </td>
                                </tr>
                            ) : mockArchive.map((item) => (
                                <tr key={item.id} className="bg-white border-b border-slate-100 hover:bg-slate-50/80 transition-colors group">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-primary-50 text-primary-600 rounded-lg group-hover:bg-primary-100 transition-colors">
                                                <FileText className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900">{item.title}</p>
                                                <p className="text-xs text-slate-400 font-mono mt-0.5">{item.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-medium text-xs">
                                            {item.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                                        {item.date}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {item.status === 'COMPLETED' && <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Indexado</span>}
                                        {item.status === 'PROCESSING' && <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-200"><Loader2 className="w-3 h-3 animate-spin" /> Procesando</span>}
                                        {item.status === 'PENDING' && <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-600 border border-amber-200"><span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span> Pendiente</span>}
                                        {item.status === 'ERROR' && <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-200"><span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Error</span>}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-primary-600 hover:text-primary-800 font-semibold text-sm transition-colors">
                                            Ver Detalles
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Paginación simple footer */}
                <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between text-sm">
                    <span className="text-slate-500">Mostrando <strong>1</strong> a <strong>5</strong> de <strong>{mockArchive.length}</strong> documentos</span>
                    <div className="flex gap-2">
                        <button disabled className="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-400 bg-slate-50 cursor-not-allowed">Anterior</button>
                        <button disabled className="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-400 bg-slate-50 cursor-not-allowed">Siguiente</button>
                    </div>
                </div>
            </div>

        </div>
    );
}
