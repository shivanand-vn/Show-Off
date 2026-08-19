import { apiFetch } from "./client";
import { CertificateData } from "../types";

export const exportApi = {
  getCertificateData: (username: string) =>
    apiFetch<CertificateData>(`/export/certificate/${encodeURIComponent(username)}`),

  verifySignature: (data: { payload: any; signatureBase64: string; publicKeyPem?: string }) =>
    apiFetch<{
      valid: boolean;
      error?: string;
      fingerprint: string;
      verifiedAt: string;
      algorithm: string;
    }>("/export/verify", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getPdfUrl: (username: string) => `/api/export/pdf/${encodeURIComponent(username)}`,
  getBadgeUrl: (username: string) => `/api/export/badge/${encodeURIComponent(username)}`,
};
