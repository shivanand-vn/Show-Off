import { Request, Response } from "express";
import crypto from "crypto";
import { GithubService } from "../services/github.service.js";
import { CryptoService } from "../services/crypto.service.js";
import { ReportService } from "../services/report.service.js";
import { CertificatePayload } from "../types/index.js";
import { config } from "../config/index.js";

export class ExportController {
  /**
   * Generates and downloads the official cryptographically signed PDF Certificate.
   */
  static async downloadPdf(req: Request, res: Response): Promise<void> {
    const username = Array.isArray(req.params.username) ? req.params.username[0] : req.params.username;
    if (!username) {
      res.status(400).json({ error: "Username required" });
      return;
    }

    try {
      const snap = await GithubService.getOrFetchSnapshot(username);
      const certId = `SHOWOFF-${crypto.createHash("md5").update(`${username}-${snap.score}`).digest("hex").slice(0, 8).toUpperCase()}`;

      const payload: CertificatePayload = {
        certificateId: certId,
        issuer: "ShowOff Metropolis Certification Authority",
        issuedAt: new Date().toISOString(),
        developer: {
          username: snap.user.login,
          displayName: snap.user.name || snap.user.login,
          avatarUrl: snap.user.avatar_url,
          district: snap.district,
          level: snap.rank.level,
          rankTitle: snap.rank.title,
          totalScore: snap.score,
          githubScore: snap.score,
          stars: snap.stars,
          repos: snap.reposCount,
          followers: snap.user.followers,
        },
      };

      const signature = CryptoService.signCertificate(payload);
      const pdfBuffer = await ReportService.generateCertificatePdf(payload, signature);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="ShowOff-Passport-${snap.user.login}.pdf"`,
      );
      res.setHeader("X-ShowOff-Signature-Fingerprint", signature.fingerprint);
      res.send(pdfBuffer);
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to generate PDF certificate" });
    }
  }

  /**
   * Generates dynamic SVG profile badge.
   */
  static async downloadBadge(req: Request, res: Response): Promise<void> {
    const username = Array.isArray(req.params.username) ? req.params.username[0] : req.params.username;
    if (!username) {
      res.status(400).json({ error: "Username required" });
      return;
    }

    try {
      const snap = await GithubService.getOrFetchSnapshot(username);
      const svg = ReportService.generateSvgBadge(
        snap.user.login,
        snap.score,
        snap.rank.title,
        snap.district,
      );

      res.setHeader("Content-Type", "image/svg+xml");
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.send(svg);
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to generate SVG badge" });
    }
  }

  /**
   * Gets certificate payload and cryptographic signature as JSON.
   */
  static async getCertificateData(req: Request, res: Response): Promise<void> {
    const username = Array.isArray(req.params.username) ? req.params.username[0] : req.params.username;
    if (!username) {
      res.status(400).json({ error: "Username required" });
      return;
    }

    try {
      const snap = await GithubService.getOrFetchSnapshot(username);
      const certId = `SHOWOFF-${crypto.createHash("md5").update(`${username}-${snap.score}`).digest("hex").slice(0, 8).toUpperCase()}`;

      const payload: CertificatePayload = {
        certificateId: certId,
        issuer: "ShowOff Metropolis Certification Authority",
        issuedAt: new Date().toISOString(),
        developer: {
          username: snap.user.login,
          displayName: snap.user.name || snap.user.login,
          avatarUrl: snap.user.avatar_url,
          district: snap.district,
          level: snap.rank.level,
          rankTitle: snap.rank.title,
          totalScore: snap.score,
          githubScore: snap.score,
          stars: snap.stars,
          repos: snap.reposCount,
          followers: snap.user.followers,
        },
      };

      const signature = CryptoService.signCertificate(payload);

      res.json({
        payload,
        signature,
        verificationUrl: `${config.clientUrl}/verify?certId=${certId}`,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to fetch certificate metadata" });
    }
  }

  /**
   * Verifies an RSA-SHA256 signature against a certificate payload.
   */
  static async verifySignature(req: Request, res: Response): Promise<void> {
    const { payload, signatureBase64, publicKeyPem } = req.body;
    if (!payload || !signatureBase64) {
      res.status(400).json({ error: "Payload and signatureBase64 required" });
      return;
    }

    const key = publicKeyPem || config.rsa.publicKey;
    const result = CryptoService.verifyCertificate(payload, signatureBase64, key);
    const fingerprint = CryptoService.getPublicKeyFingerprint(key);

    res.json({
      valid: result.valid,
      error: result.error,
      fingerprint,
      verifiedAt: new Date().toISOString(),
      algorithm: "RSA-SHA256 (PKI Standard)",
    });
  }

  /**
   * Returns the server's public RSA key.
   */
  static async getPublicKey(req: Request, res: Response): Promise<void> {
    res.json({
      algorithm: "RSA-SHA256",
      publicKeyPem: config.rsa.publicKey,
      fingerprint: CryptoService.getPublicKeyFingerprint(),
    });
  }
}
