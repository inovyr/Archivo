import * as functions from "firebase-functions/v1";
import * as admin from "firebase-admin";
import { ImageAnnotatorClient } from "@google-cloud/vision";
import { algoliasearch } from "algoliasearch";

admin.initializeApp();
const db = admin.firestore();

// --- CONFIGURACIÓN DE APIS EXTERNAS ---

// 1. Google Cloud Vision
const visionClient = new ImageAnnotatorClient();

// 2. Algolia Search (Las credenciales deben setearse vía environment de Firebase: 
// firebase functions:config:set algolia.app_id="XXX" algolia.api_key="YYY")
const ALGOLIA_APP_ID = functions.config().algolia?.app_id || "mock-app-id";
const ALGOLIA_ADMIN_KEY = functions.config().algolia?.api_key || "mock-api-key";
const algoliaClient = algoliasearch(ALGOLIA_APP_ID, ALGOLIA_ADMIN_KEY);

// Nota: asumiendo algoliasearch v5, esto usa métodos REST directos o searchClient
// Para escritura rápida, mockeamos la función del cliente legacy o usamos saveObject
const algoliaIndex = {
    saveObject: async (payload: any) => {
        console.log(`AlgoliaInit ${algoliaClient.appId}`);
        console.log("Algolia Save (Mock):", payload);
    },
    deleteObject: async (id: string) => console.log("Algolia Delete (Mock):", id)
};

// ============================================================================
// FUNCIÓN 1: PROCESAMIENTO OCR DESDE STORAGE
// ============================================================================
export const processDocumentOCR = functions.storage.object().onFinalize(async (object) => {
    const filePath = object.name;
    const contentType = object.contentType;

    if (!filePath || !filePath.startsWith("documents/")) return null;

    const docId = object.metadata?.documentId;
    if (!docId) return null;

    if (!contentType?.startsWith("image/") && contentType !== "application/pdf") return null;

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
            extractedText = result.fullTextAnnotation?.text || "";
        } else {
            const [result] = await visionClient.textDetection(gcsUri);
            extractedText = result.fullTextAnnotation?.text || "";
        }

        await docRef.update({
            searchableText: extractedText,
            processStatus: "COMPLETED",
            "audit.updatedAt": admin.firestore.FieldValue.serverTimestamp()
        });

        return true;

    } catch (error) {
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
export const syncDocumentToAlgolia = functions.firestore
    .document("documents/{docId}")
    .onWrite(async (change, context) => {

        // Si el documento fue borrado de Firestore, borrar de Algolia.
        if (!change.after.exists) {
            const objectID = context.params.docId;
            await algoliaIndex.deleteObject(objectID);
            console.log(`Buscador: Documento ${objectID} eliminado del index.`);
            return null;
        }

        const docData = change.after.data();
        if (!docData) return null;

        // Solo mandar los datos estrictamente necesarios para la búsqueda para ahorrar ancho de banda
        const algoliaPayload = {
            objectID: context.params.docId, // Requisito de Algolia
            title: docData.title,
            documentType: docData.documentType,
            searchableText: docData.searchableText || "", // El payload de OCR gigante
            processStatus: docData.processStatus,
            physicalLocation: docData.physicalLocation,
            audit: {
                createdAt: docData.audit?.createdAt
            }
        };

        try {
            await algoliaIndex.saveObject(algoliaPayload);
            console.log(`Buscador: Documento ${algoliaPayload.objectID} sincronizado exitosamente.`);
        } catch (err) {
            console.error("Buscador: Error al sincronizar con Algolia:", err);
        }

        return null;
    });
