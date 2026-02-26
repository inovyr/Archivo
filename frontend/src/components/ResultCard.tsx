import { FileText, MapPin, Eye } from 'lucide-react';
import type { DocumentRecord } from '../types';

interface ResultCardProps {
    document: DocumentRecord;
    onClick: (doc: DocumentRecord) => void;
}

export function ResultCard({ document, onClick }: ResultCardProps) {
    return (
        <div
            onClick={() => onClick(document)}
            className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 hover:border-primary-400 hover:shadow-md transition-all cursor-pointer group flex gap-5"
        >
            {/* Icono de Tipo */}
            <div className="w-16 h-16 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <FileText className="w-8 h-8" />
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                    <h3 className="text-lg font-bold text-slate-900 truncate pr-4" title={document.title}>
                        {document.title}
                    </h3>
                    <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full lowercase first-letter:uppercase">
                        {document.documentType}
                    </span>
                </div>

                <p className="text-sm text-slate-500 mb-3 truncate">
                    Subido el {new Date(document.audit.createdAt).toLocaleDateString()} por Administrador
                </p>

                {/* Highlight de OCR (Simulado) */}
                {document.searchableText && (
                    <p className="text-sm text-slate-600 bg-amber-50 rounded-lg p-2.5 mb-3 border border-amber-100 truncate">
                        <span className="font-semibold text-amber-800">Coincidencia OCR:</span> "...{document.searchableText.substring(0, 80)}..."
                    </p>
                )}

                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mt-auto">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span>{document.physicalLocation.archive}</span>
                    <span className="text-slate-300">•</span>
                    <span>{document.physicalLocation.shelf}</span>
                    <span className="text-slate-300">•</span>
                    <span>{document.physicalLocation.folder}</span>
                </div>
            </div>

            <div className="self-center hidden sm:flex px-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-2.5 bg-primary-50 text-primary-600 rounded-full hover:bg-primary-100 transition-colors">
                    <Eye className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
