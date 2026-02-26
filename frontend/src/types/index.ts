export interface PhysicalLocation {
    archive: string;
    shelf: string;
    row: string;
    folder: string;
}

export interface DocumentRecord {
    id: string;
    objectID?: string;
    title: string;
    documentType: string;
    physicalLocation: PhysicalLocation;
    file: {
        storagePath: string;
        downloadUrl: string;
        contentType: string;
        sizeBytes: number;
    };
    searchableText?: string;
    processStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'ERROR';
    audit: {
        createdBy: string;
        createdAt: string;
        updatedAt: string;
    };
}
