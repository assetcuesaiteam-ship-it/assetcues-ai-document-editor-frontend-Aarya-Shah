const API_ORIGIN = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';
export const API_BASE = `${API_ORIGIN}/api`;

/**
 * Complete REST client wired to FastAPI Milestones 2–5 endpoints.
 * No Gemini API keys ever live in the frontend; all AI calls go through /api/documents/{id}/chat.
 */
export const documentApi = {
  async health(): Promise<Response> {
    return fetch(`${API_BASE}/health`);
  },

  async uploadDocument(file: File): Promise<Response> {
    const formData = new FormData();
    formData.append('file', file);
    return fetch(`${API_BASE}/documents/upload`, { method: 'POST', body: formData });
  },

  async listDocuments(): Promise<Response> {
    return fetch(`${API_BASE}/documents`);
  },

  async getDocumentDetail(documentId: string): Promise<Response> {
    return fetch(`${API_BASE}/documents/${documentId}`);
  },

  async deleteDocument(documentId: string): Promise<Response> {
    return fetch(`${API_BASE}/documents/${documentId}`, { method: 'DELETE' });
  },

  async getPreview(documentId: string): Promise<Response> {
    return fetch(`${API_BASE}/documents/${documentId}/preview`);
  },

  async sendChatInstruction(
    documentId: string,
    instruction: string,
    provider: 'gemini' | 'grok' = 'gemini'
  ): Promise<Response> {
    return fetch(`${API_BASE}/documents/${documentId}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ instruction, provider }),
    });
  },

  async directBlockEdit(
    documentId: string,
    payload: { target_id: string; old_text?: string; new_text: string; replace_all?: boolean }
  ): Promise<Response> {
    return fetch(`${API_BASE}/documents/${documentId}/block-edit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_id: payload.target_id,
        old_text: payload.old_text ?? '',
        new_text: payload.new_text,
        replace_all: Boolean(payload.replace_all),
      }),
    });
  },

  async acceptChanges(documentId: string, proposalId?: string): Promise<Response> {
    return fetch(`${API_BASE}/documents/${documentId}/changes/accept`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ proposal_id: proposalId ?? null }),
    });
  },

  async rejectChanges(documentId: string): Promise<Response> {
    return fetch(`${API_BASE}/documents/${documentId}/changes/reject`, {
      method: 'POST',
    });
  },

  async undo(documentId: string): Promise<Response> {
    return fetch(`${API_BASE}/documents/${documentId}/undo`, { method: 'POST' });
  },

  async redo(documentId: string): Promise<Response> {
    return fetch(`${API_BASE}/documents/${documentId}/redo`, { method: 'POST' });
  },

  async listVersions(documentId: string): Promise<Response> {
    return fetch(`${API_BASE}/documents/${documentId}/versions`);
  },

  async restoreVersion(documentId: string, versionId: string): Promise<Response> {
    return fetch(`${API_BASE}/documents/${documentId}/versions/${versionId}/restore`, {
      method: 'POST',
    });
  },

  getDownloadUrl(documentId: string): string {
    return `${API_BASE}/documents/${documentId}/download`;
  },
};
