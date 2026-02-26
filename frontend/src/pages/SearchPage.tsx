import { useState } from 'react';
import { Search as SearchIcon, Loader2, AlertCircle } from 'lucide-react';
import { ResultCard } from '../components/ResultCard';
import { DocumentDetail } from '../components/DocumentDetail';
import type { DocumentRecord } from '../types';
import { algoliasearch } from 'algoliasearch';

// --- CONFIGURACIÓN DE ALGOLIA ---
// Idealmente se alimentan de .env (VITE_ALGOLIA_APP_ID y VITE_ALGOLIA_SEARCH_KEY)
// Aquí usamos defaults ilustrativos. En un entorno real, colocar claves de "Search-Only"
const searchClient = algoliasearch(
    import.meta.env.VITE_ALGOLIA_APP_ID || "app_id_mock",
    import.meta.env.VITE_ALGOLIA_SEARCH_KEY || "search_key_mock"
);

export function SearchPage() {
    const [query, setQuery] = useState('');
    const [hasSearched, setHasSearched] = useState(false);
    const [selectedDoc, setSelectedDoc] = useState<DocumentRecord | null>(null);
    const [results, setResults] = useState<DocumentRecord[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        if (query.trim().length > 0) {
            setHasSearched(true);
            setIsLoading(true);

            try {
                // Validación para evitar llamadas en blanco si no ha puesto las credenciales GCP correctas
                if (import.meta.env.VITE_ALGOLIA_APP_ID === undefined) {
                    setTimeout(() => {
                        setIsLoading(false);
                        setErrorMsg("Atención: El Buscador está corriendo en modo demostración. Configura tus llaves de Algolia en tu archivo .env para efectuar búsquedas reales.");
                    }, 1500);
                    return;
                }

                // Llamada nativa a Algolia (adaptación API v5+)
                const searchRes = await searchClient.search({
                    requests: [
                        {
                            indexName: 'institucional_documents',
                            query: query,
                            hitsPerPage: 20
                        }
                    ]
                });

                // Mapear el Hit genérico a nuestra interfaz DocumentRecord
                const searchHits = searchRes.results[0] as any;
                const hits = searchHits.hits as DocumentRecord[];
                setResults(hits);

            } catch (err: any) {
                console.error("Error al buscar en Algolia:", err);
                setErrorMsg("No se pudo contactar con el Motor de Búsqueda. " + err.message);
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleClear = () => {
        setQuery('');
        setHasSearched(false);
        setSelectedDoc(null);
        setResults([]);
        setErrorMsg('');
    };

    if (selectedDoc) {
        return <DocumentDetail document={selectedDoc} onBack={() => setSelectedDoc(null)} />;
    }

    return (
        <div className={`transition-all duration-500 flex flex-col ${hasSearched ? 'items-start py-4' : 'items-center justify-center min-h-[80vh] w-full max-w-3xl mx-auto text-center'}`}>

            {!hasSearched && (
                <div className="space-y-4 mb-8">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
                        Buscador Institucional
                    </h1>
                    <p className="text-lg text-slate-500 max-w-2xl mx-auto">
                        Encuentra cualquier documento al instante buscando por título, metadatos o por el <strong className="text-primary-600">texto real contenido dentro</strong> del archivo escaneado.
                    </p>
                </div>
            )}

            {/* Barra de Búsqueda */}
            <form onSubmit={handleSearch} className={`w-full relative group transition-all duration-300 ${hasSearched ? 'mb-8' : ''}`}>
                {!hasSearched && <div className="absolute inset-0 bg-primary-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>}
                <div className={`relative flex items-center w-full bg-white shadow-lg border border-slate-200 overflow-hidden focus-within:ring-4 focus-within:ring-primary-500/20 focus-within:border-primary-500 transition-all ${hasSearched ? 'rounded-2xl' : 'rounded-full'}`}>
                    <div className="pl-6 text-slate-400">
                        <SearchIcon className="w-6 h-6" />
                    </div>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Escribe nombres, números de oficio, o palabras clave dentro del documento..."
                        className="w-full px-4 py-5 text-lg sm:text-xl focus:outline-none text-slate-800 bg-transparent placeholder-slate-400"
                    />
                    <button type="submit" disabled={isLoading} className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-5 font-bold text-lg transition-colors flex-shrink-0 disabled:opacity-75 disabled:cursor-not-allowed flex items-center gap-2">
                        {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Buscar"}
                    </button>
                </div>
            </form>

            {/* Resultados de Búsqueda */}
            {hasSearched && (
                <div className="w-full space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-slate-800">
                            {isLoading ? "Buscando..." : `Resultados para "${query}"`}
                            {!isLoading && <span className="text-slate-400 font-normal text-base ml-2">({results.length} coincidencias)</span>}
                        </h2>
                        <button onClick={handleClear} className="text-sm font-medium text-slate-500 hover:text-primary-600 transition-colors">
                            Limpiar búsqueda
                        </button>
                    </div>

                    {errorMsg && (
                        <div className="flex items-center gap-3 p-4 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl">
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            <p className="text-sm">{errorMsg}</p>
                        </div>
                    )}

                    {!isLoading && results.length === 0 && !errorMsg && (
                        <div className="py-12 text-center text-slate-500 bg-white border border-slate-200 rounded-2xl shadow-sm">
                            No se encontraron coincidencias para la búsqueda actual en ningún título, metadato ni texto interno (OCR).
                        </div>
                    )}

                    <div className="space-y-4">
                        {results.map((doc) => (
                            <ResultCard
                                key={doc.id || doc.objectID}
                                document={doc}
                                onClick={(doc) => setSelectedDoc(doc)}
                            />
                        ))}
                    </div>
                </div>
            )}

        </div>
    );
}
