import { 
  RAGDocument, 
  RAGChunk, 
  RetrievalContext, 
  VectorStoreConfig 
} from '@builder/shared-types';

export interface VectorStore {
  initialize(config: VectorStoreConfig): Promise<void>;
  upsert(chunks: RAGChunk[]): Promise<void>;
  query(embedding: number[], topK: number, filter?: Record<string, unknown>): Promise<RAGChunk[]>;
  delete(documentId: string): Promise<void>;
}

export interface EmbeddingProvider {
  embed(text: string): Promise<number[]>;
}

export class RAGEngine {
  constructor(private store: VectorStore, private embeddingProvider: EmbeddingProvider) {}

  async ingestDocument(doc: RAGDocument, chunkSize: number = 1000, overlap: number = 200): Promise<void> {
    const chunks = this.chunkText(doc.content, chunkSize, overlap);
    const ragChunks: RAGChunk[] = [];

    for (let i = 0; i < chunks.length; i++) {
      const embedding = await this.embeddingProvider.embed(chunks[i]);
      ragChunks.push({
        id: crypto.randomUUID(),
        documentId: doc.id,
        content: chunks[i],
        embedding,
        index: i,
        metadata: { ...doc.metadata, sourceType: doc.sourceType, title: doc.title }
      });
    }

    await this.store.upsert(ragChunks);
  }

  async retrieve(params: {
    projectId: string;
    query: string;
    topK?: number;
    sourceTypes?: string[];
  }): Promise<RetrievalContext[]> {
    const embedding = await this.embeddingProvider.embed(params.query);
    const filter = { 
      projectId: params.projectId,
      ...(params.sourceTypes && { sourceType: { $in: params.sourceTypes } })
    };

    const chunks = await this.store.query(embedding, params.topK ?? 5, filter);

    return chunks.map(chunk => ({
      chunkId: chunk.id,
      content: chunk.content,
      score: 0,
      source: (chunk.metadata.title as string) || 'unknown'
    }));
  }

  private chunkText(text: string, size: number, overlap: number): string[] {
    const chunks: string[] = [];
    let start = 0;
    while (start < text.length) {
      const end = Math.min(start + size, text.length);
      chunks.push(text.slice(start, end));
      start += size - overlap;
    }
    return chunks;
  }
}

export class RAGContextPackager {
  constructor(private engine: RAGEngine) {}

  async packageContext(params: {
    projectId?: string;
    query: string;
    taskType: string;
  }): Promise<RetrievalContext[]> {
    if (!params.projectId) return [];

    const sourceTypeMap: Record<string, string[]> = {
      code_generation: ['file', 'template'],
      debugging: ['log', 'file'],
      planning: ['note', 'doc'],
      ui_design: ['file', 'template']
    };

    return this.engine.retrieve({
      projectId: params.projectId,
      query: params.query,
      topK: 8,
      sourceTypes: sourceTypeMap[params.taskType] || ['file', 'note', 'log']
    });
  }
}

export { VectorStore, EmbeddingProvider, RAGEngine, RAGContextPackager };
