import crypto from "crypto";
import { config } from "../config/index.js";
import { CertificatePayload, CryptographicSignature } from "../types/index.js";

export class CryptoService {
  /**
   * Generates a deterministic fingerprint of the RSA Public Key.
   */
  static getPublicKeyFingerprint(publicKeyPem: string = config.rsa.publicKey): string {
    const cleanKey = publicKeyPem
      .replace(/-----BEGIN PUBLIC KEY-----/, "")
      .replace(/-----END PUBLIC KEY-----/, "")
      .replace(/\s+/g, "");
    return crypto.createHash("sha256").update(cleanKey).digest("hex").slice(0, 32).toUpperCase();
  }

  /**
   * Cryptographically signs a certificate payload with RSA-SHA256.
   */
  static signCertificate(payload: CertificatePayload): CryptographicSignature {
    const sign = crypto.createSign("SHA256");
    const dataString = JSON.stringify(payload);
    sign.update(dataString);
    sign.end();

    const signatureBase64 = sign.sign(config.rsa.privateKey, "base64");
    const fingerprint = this.getPublicKeyFingerprint();

    return {
      algorithm: "RSA-SHA256",
      publicKeyPem: config.rsa.publicKey,
      signatureBase64,
      fingerprint,
    };
  }

  /**
   * Verifies an RSA-SHA256 signature against the certificate payload and public key.
   */
  static verifyCertificate(
    payload: CertificatePayload,
    signatureBase64: string,
    publicKeyPem: string = config.rsa.publicKey,
  ): { valid: boolean; error?: string } {
    try {
      const verify = crypto.createVerify("SHA256");
      const dataString = JSON.stringify(payload);
      verify.update(dataString);
      verify.end();

      const isValid = verify.verify(publicKeyPem, signatureBase64, "base64");
      return { valid: isValid };
    } catch (err: any) {
      return { valid: false, error: err.message };
    }
  }
}
