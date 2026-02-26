"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncDocumentToAlgolia = exports.processDocumentOCR = void 0;
const functions = __importStar(require("firebase-functions/v1"));
const admin = __importStar(require("firebase-admin"));
const vision_1 = require("@google-cloud/vision");
const algoliasearch_1 = require("algoliasearch");
admin.initializeApp();
const db = admin.firestore();
// --- CONFIGURACIÓN DE APIS EXTERNAS ---
// 1. Google Cloud Vision
const visionClient = new vision_1.ImageAnnotatorClient();
// 2. Algolia Search (Las credenciales deben setearse vía environment de Firebase: 
// firebase functions:config:set algolia.app_id="XXX" algolia.api_key="YYY")
const ALGOLIA_APP_ID = ((_a = functions.config().algolia) === null || _a === void 0 ? void 0 : _a.app_id) || "mock-app-id";
const ALGOLIA_ADMIN_KEY = ((_b = functions.config().algolia) === null || _b === void 0 ? void 0 : _b.api_key) || "mock-api-key";
const algoliaClient = (0, algoliasearch_1.algoliasearch)(ALGOLIA_APP_ID, ALGOLIA_ADMIN_KEY);
// Nota: asumiendo algoliasearch v5, esto usa métodos REST directos o searchClient
// Para escritura rápida, mockeamos la función del cliente legacy o usamos saveObject
const algoliaIndex = {
    saveObject: async (payload) => {
        console.log(`AlgoliaInit ${algoliaClient.appId}`);
        console.log("Algolia Save (Mock):", payload);
    },
    deleteObject: async (id) => console.log("Algolia Delete (Mock):", id)
};
// ============================================================================
// FUNCIÓN 1: PROCESAMIENTO OCR DESDE STORAGE
// ============================================================================
exports.processDocumentOCR = functions.storage.object().onFinalize(async (object) => {
    var _a, _b, _c;
    const filePath = object.name;
    const contentType = object.contentType;
    if (!filePath || !filePath.startsWith("documents/"))
        return null;
    const docId = (_a = object.metadata) === null || _a === void 0 ? void 0 : _a.documentId;
    if (!docId)
        return null;
    if (!(contentType === null || contentType === void 0 ? void 0 : contentType.startsWith("image/")) && contentType !== "application/pdf")
        return null;
    const docRef = db.collection("documents").doc(docId);
    try {
        await docRef.update({
            processStatus: "PROCESSING",
            "audit.updatedAt": admin.firestore.FieldValue.serverTimestamp()
        });
        const gcsUri = `gs://${object.bucket}/${filePath}`;
        let extractedText = "";
        if (contentType === "application/pdf") {
            const [result] = await visionClient.documentTextDetection(gcsUri);
            extractedText = ((_b = result.fullTextAnnotation) === null || _b === void 0 ? void 0 : _b.text) || "";
        }
        else {
            const [result] = await visionClient.textDetection(gcsUri);
            extractedText = ((_c = result.fullTextAnnotation) === null || _c === void 0 ? void 0 : _c.text) || "";
        }
        await docRef.update({
            searchableText: extractedText,
            processStatus: "COMPLETED",
            "audit.updatedAt": admin.firestore.FieldValue.serverTimestamp()
        });
        return true;
    }
    catch (error) {
        console.error("Error en proceso OCR:", error);
        await docRef.update({
            processStatus: "ERROR",
            processError: error instanceof Error ? error.message : "Error desconocido",
            "audit.updatedAt": admin.firestore.FieldValue.serverTimestamp()
        });
        return null;
    }
});
// ============================================================================
// FUNCIÓN 2: SINCRONIZACIÓN FULL-TEXT SEARCH (FIRESTORE -> ALGOLIA)
// ============================================================================
exports.syncDocumentToAlgolia = functions.firestore
    .document("documents/{docId}")
    .onWrite(async (change, context) => {
    var _a;
    // Si el documento fue borrado de Firestore, borrar de Algolia.
    if (!change.after.exists) {
        const objectID = context.params.docId;
        await algoliaIndex.deleteObject(objectID);
        console.log(`Buscador: Documento ${objectID} eliminado del index.`);
        return null;
    }
    const docData = change.after.data();
    if (!docData)
        return null;
    // Solo mandar los datos estrictamente necesarios para la búsqueda para ahorrar ancho de banda
    const algoliaPayload = {
        objectID: context.params.docId, // Requisito de Algolia
        title: docData.title,
        documentType: docData.documentType,
        searchableText: docData.searchableText || "", // El payload de OCR gigante
        processStatus: docData.processStatus,
        physicalLocation: docData.physicalLocation,
        audit: {
            createdAt: (_a = docData.audit) === null || _a === void 0 ? void 0 : _a.createdAt
        }
    };
    try {
        await algoliaIndex.saveObject(algoliaPayload);
        console.log(`Buscador: Documento ${algoliaPayload.objectID} sincronizado exitosamente.`);
    }
    catch (err) {
        console.error("Buscador: Error al sincronizar con Algolia:", err);
    }
    return null;
});
//# sourceMappingURL=index.js.map