import { ArrowLeft, MapPin, Calendar, User, FileText, Download } from 'lucide-react';
import type { DocumentRecord } from '../types';

interface DocumentDetailProps {
    document: DocumentRecord;
    onBack: () => void;
}

export function DocumentDetail({ document, onBack }: DocumentDetailProps) {
    return (
        <div className="space-y-6 animate-in fade-in duration-300">

            {/* Cabecera */}
            <div className="flex items-center gap-4">
                <button
                    onClick={onBack}
                    className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{document.title}</h1>
                    <p className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        Procesamiento OCR Completado
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Metadatos (Izquierda) */}
                <div className="lg:col-span-1 space-y-6">

                    {/* Tarjeta de Ubicación Física */}
                    <div className="bg-primary-50 border-2 border-primary-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <MapPin className="w-24 h-24" />
                        </div>

                        <h2 className="text-lg font-bold text-primary-900 mb-4 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-primary-600" />
                            UBICACIÓN FÍSICA
                        </h2>

                        <div className="space-y-4 relative z-10">
                            <div>
                                <p className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-1">Archivo</p>
                                <p className="text-slate-800 font-medium bg-white px-3 py-2 rounded-lg border border-primary-100">{document.physicalLocation.archive}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-1">Estante</p>
                                    <p className="text-slate-800 font-medium bg-white px-3 py-2 rounded-lg border border-primary-100">{document.physicalLocation.shelf}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-1">Fila</p>
                                    <p className="text-slate-800 font-medium bg-white px-3 py-2 rounded-lg border border-primary-100">{document.physicalLocation.row}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-1">Carpeta</p>
                                <p className="text-slate-800 font-medium bg-white px-3 py-2 rounded-lg border border-primary-100">{document.physicalLocation.folder}</p>
                            </div>
                        </div>
                    </div>

                    {/* Tarjeta de Ficha Técnica */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                            <FileText className="w-5 h-5 text-slate-400" />
                            Ficha Técnica
                        </h3>

                        <ul className="space-y-4">
                            <li className="flex justify-between items-center text-sm">
                                <span className="text-slate-500">ID Único</span>
                                <span className="font-medium text-slate-800 bg-slate-100 px-2 py-1 rounded font-mono text-xs">{document.id || document.objectID}</span>
                            </li>
                            <li className="flex justify-between items-center text-sm">
                                <span className="text-slate-500">Tipo de Documento</span>
                                <span className="font-medium text-slate-800 capitalize">{document.documentType}</span>
                            </li>
                            <li className="flex justify-between items-center text-sm">
                                <span className="flex items-center gap-2 text-slate-500"><Calendar className="w-4 h-4" /> Registro</span>
                                <span className="font-medium text-slate-800">{new Date(document.audit.createdAt).toLocaleDateString()}</span>
                            </li>
                            <li className="flex justify-between items-center text-sm">
                                <span className="flex items-center gap-2 text-slate-500"><User className="w-4 h-4" /> Operador</span>
                                <span className="font-medium text-slate-800">{document.audit.createdBy}</span>
                            </li>
                        </ul>

                        <div className="mt-6 pt-4 border-t border-slate-100">
                            <button className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl flex items-center justify-center gap-2 transition-colors">
                                <Download className="w-4 h-4" /> Descargar Digital ({(document.file.sizeBytes / 1024).toFixed(1)} KB)
                            </button>
                        </div>
                    </div>

                </div>

                {/* Previsualización del Documento (Derecha) */}
                <div className="lg:col-span-2">
                    <div className="bg-slate-900 rounded-2xl shadow-lg border border-slate-800 overflow-hidden h-[600px] flex flex-col relative">

                        <div className="bg-slate-800 p-3 flex justify-between items-center text-slate-300 text-sm">
                            <span className="font-medium truncate pr-4">{document.file.storagePath || "documento_escaneado.pdf"}</span>
                            <span className="bg-slate-700 px-2 py-1 rounded capitalize text-xs">{document.file.contentType.split('/')[1]}</span>
                        </div>

                        <div className="flex-1 overflow-hidden relative bg-slate-200">
                            {document.file && document.file.downloadUrl ? (
                                <iframe
                                    src={document.file.downloadUrl}
                                    className="w-full h-full border-0 absolute inset-0"
                                    title={`Previsualizador PDF ${document.title}`}
                                ></iframe>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-slate-500 p-8 text-center bg-white border-t border-slate-300">
                                    <FileText className="w-16 h-16 mb-4 opacity-50" />
                                    <p className="text-lg font-bold">Resumen Extraído (OCR)</p>
                                    <p className="whitespace-pre-wrap max-w-2xl mt-4 text-left p-6 bg-slate-50 border border-slate-200 rounded-xl leading-relaxed font-serif text-sm">
                                        {document.searchableText || "El archivo nativo no pudo ser incrustado y no hay texto extraído disponible en la muestra."}
                                    </p>
                                    <div className="absolute bottom-8 right-8 opacity-20 border-4 border-slate-900 rounded-full w-32 h-32 flex items-center justify-center rotate-[-15deg] pointer-events-none">
                                        <span className="font-bold text-xl text-center">OFICIAL<br />2024</span>
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>
                </div>

            </div>

        </div>
    );
}
