import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, File, CheckCircle, Loader2 } from 'lucide-react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { collection, addDoc } from 'firebase/firestore';
import { db, storage } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

export function IngestPage() {
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    // Estados del formulario y archivo
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [title, setTitle] = useState('');
    const [documentType, setDocumentType] = useState('');
    const [archive, setArchive] = useState('');
    const [shelf, setShelf] = useState('');
    const [row, setRow] = useState('');
    const [folder, setFolder] = useState('');

    // Estados de carga
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [errorMSG, setErrorMSG] = useState('');

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setIsDragging(true);
        } else if (e.type === "dragleave") {
            setIsDragging(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMSG('');

        if (!file || !title || !documentType || !archive) {
            setErrorMSG('Completa los campos obligatorios del archivo y ubicación.');
            return;
        }

        if (!currentUser) {
            setErrorMSG('Debes iniciar sesión para subir documentos.');
            return;
        }

        try {
            setUploading(true);
            const dateStr = new Date().toISOString().slice(0, 7).replace('-', '/'); // YYYY/MM
            const uniqueId = crypto.randomUUID();
            const ext = file.name.split('.').pop();
            const stPath = `documents/${dateStr}/${uniqueId}.${ext}`;
            const storageRef = ref(storage, stPath);

            const metadata = {
                contentType: file.type,
                customMetadata: {
                    documentId: uniqueId // Muy importante para disparar el trigger correctamente
                }
            };

            const uploadTask = uploadBytesResumable(storageRef, file, metadata);

            uploadTask.on(
                'state_changed',
                (snapshot) => {
                    const progreso = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    setProgress(progreso);
                },
                (error) => {
                    console.error("Error Upload Storage:", error);
                    setErrorMSG('Error al subir el archivo físico: ' + error.message);
                    setUploading(false);
                },
                async () => {
                    // File uploaded info
                    const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);

                    // Escribir a Firestore con su DocumentId
                    await addDoc(collection(db, 'documents'), {
                        id: uniqueId,
                        title,
                        documentType,
                        physicalLocation: { archive, shelf, row, folder },
                        file: {
                            storagePath: stPath,
                            downloadUrl,
                            contentType: file.type,
                            sizeBytes: file.size
                        },
                        processStatus: 'PENDING',
                        audit: {
                            createdBy: currentUser.uid || currentUser.email || 'operador',
                            createdAt: new Date().toISOString(), // Fallback
                        }
                    });

                    // Redirect al final exitoso
                    setUploading(false);
                    alert("Documento indexado con éxito.");
                    navigate('/');
                }
            );
        } catch (err: any) {
            setErrorMSG('Error interno durante la inserción: ' + err.message);
            setUploading(false);
        }
    };

    return (
        <div className="space-y-6 sm:max-w-4xl mx-auto mb-10">
            <div>
                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Nuevo Documento</h1>
                <p className="text-slate-500 mt-2 text-lg">Digitaliza y archiva un documento institucional.</p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
                <form className="space-y-8" onSubmit={handleSubmit}>

                    {errorMSG && (
                        <div className="p-4 bg-red-50 text-red-600 rounded-xl font-medium text-sm">
                            {errorMSG}
                        </div>
                    )}

                    {/* Zona de Metadatos Básicos */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Título del Documento</label>
                            <input
                                type="text"
                                placeholder="Ej. Acta Constitutiva 2024"
                                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Tipo de Documento</label>
                            <select
                                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white"
                                required
                                value={documentType}
                                onChange={(e) => setDocumentType(e.target.value)}
                            >
                                <option value="">Selecciona un tipo...</option>
                                <option value="acta">Acta</option>
                                <option value="contrato">Contrato</option>
                                <option value="oficio">Oficio</option>
                                <option value="factura">Factura</option>
                                <option value="otro">Otro</option>
                            </select>
                        </div>
                    </div>

                    <hr className="border-slate-100" />

                    {/* Zona de Ubicación Física */}
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                            Ubicación Física
                            <span className="text-xs font-medium px-2 py-1 bg-amber-100 text-amber-800 rounded-lg">Importante para rastreo</span>
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Archivo</label>
                                <select
                                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 bg-slate-50 text-sm"
                                    required
                                    value={archive}
                                    onChange={(e) => setArchive(e.target.value)}
                                >
                                    <option value="">Seleccionar...</option>
                                    <option value="Archivo Central">Archivo Central</option>
                                    <option value="Bodega Norte">Bodega Norte</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Estante</label>
                                <select
                                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 bg-slate-50 text-sm"
                                    value={shelf}
                                    onChange={(e) => setShelf(e.target.value)}
                                >
                                    <option value="">Seleccionar...</option>
                                    <option value="Estante A">Estante A</option>
                                    <option value="Estante B">Estante B</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Fila</label>
                                <select
                                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 bg-slate-50 text-sm"
                                    value={row}
                                    onChange={(e) => setRow(e.target.value)}
                                >
                                    <option value="">Seleccionar...</option>
                                    <option value="Fila 1 (Superior)">1 (Superior)</option>
                                    <option value="Fila 2 (Medio)">2 (Medio)</option>
                                    <option value="Fila 3 (Inferior)">3 (Inferior)</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Carpeta</label>
                                <input
                                    type="text"
                                    placeholder="Ej. Carpeta 12"
                                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 bg-slate-50 text-sm"
                                    value={folder}
                                    onChange={(e) => setFolder(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <hr className="border-slate-100" />

                    {/* Zona de Archivo (Dropzone) */}
                    <div className="space-y-3">
                        <label className="text-sm font-semibold text-slate-700">Digitalización (Escaneo)</label>
                        <div
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 flex flex-col items-center justify-center text-center transition-all duration-200 cursor-pointer relative ${isDragging
                                ? 'border-primary-500 bg-primary-50'
                                : 'border-slate-300 hover:border-primary-400 hover:bg-slate-50'
                                }`}
                        >
                            {/* Overlay de Progreso de Subida */}
                            {uploading && (
                                <div className="absolute inset-0 bg-white/90 rounded-2xl flex flex-col items-center justify-center z-10 backdrop-blur-sm">
                                    <Loader2 className="w-12 h-12 text-primary-600 animate-spin mb-4" />
                                    <p className="text-lg font-bold text-slate-800">Cargando al Servidor...</p>
                                    <div className="w-48 h-2 bg-slate-200 rounded-full mt-4 overflow-hidden">
                                        <div className="h-full bg-primary-600 transition-all duration-300" style={{ width: `${progress}%` }}></div>
                                    </div>
                                    <p className="text-sm font-medium text-slate-500 mt-2">{Math.round(progress)}%</p>
                                </div>
                            )}

                            {file ? (
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
                                        <CheckCircle className="w-8 h-8" />
                                    </div>
                                    <p className="text-slate-800 font-semibold">{file.name}</p>
                                    <p className="text-slate-500 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                    <button type="button" onClick={() => setFile(null)} className="text-red-500 text-sm mt-2 hover:underline font-medium" disabled={uploading}>Eliminar documento</button>
                                </div>
                            ) : (
                                <>
                                    <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mb-4">
                                        <UploadCloud className="w-8 h-8" />
                                    </div>
                                    <p className="text-slate-700 font-medium text-lg">Arrastra tu PDF o Imagen aquí</p>
                                    <p className="text-slate-500 text-sm mt-1">Soporta archivos hasta 20MB. (Debe ser PDF o JPG/PNG)</p>
                                    <div className="mt-6 flex flex-wrap justify-center gap-3 relative z-0">
                                        <label className="px-5 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg font-medium transition-colors text-sm flex items-center gap-2 cursor-pointer">
                                            <File className="w-4 h-4" /> Seleccionar PDF
                                            <input type="file" className="hidden" accept="application/pdf,image/*" onChange={(e) => e.target.files && setFile(e.target.files[0])} />
                                        </label>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Botón de Acción */}
                    <div className="pt-4">
                        <button
                            type="submit"
                            className="w-full sm:w-auto px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold text-lg shadow-lg shadow-primary-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={!file || uploading}
                        >
                            {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
                            {uploading ? 'Archivando...' : 'Archivar y Procesar OCR'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
