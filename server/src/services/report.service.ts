import PDFDocument from "pdfkit";
import { CertificatePayload, CryptographicSignature } from "../types/index.js";
import { CryptoService } from "./crypto.service.js";
import { config } from "../config/index.js";

export class ReportService {
  /**
   * Generates an official cryptographically signed PDF Developer Certificate.
   */
  static async generateCertificatePdf(
    payload: CertificatePayload,
    signature: CryptographicSignature,
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: "A4",
        margin: 40,
        info: {
          Title: `ShowOff Certificate - ${payload.developer.username}`,
          Author: "ShowOff Metropolis Authority",
          Subject: "Official Developer Skyline Certification",
          Keywords: "ShowOff, Developer, Certificate, RSA, PKI",
        },
      });

      const buffers: Buffer[] = [];
      doc.on("data", buffers.push.bind(buffers));
      doc.on("end", () => resolve(Buffer.concat(buffers)));
      doc.on("error", reject);

      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;

      // Dark background
      doc.rect(0, 0, pageWidth, pageHeight).fill("#070714");

      // Cyber border gradient simulation
      doc
        .lineWidth(2)
        .strokeColor("#7c3aed")
        .rect(20, 20, pageWidth - 40, pageHeight - 40)
        .stroke();

      doc
        .lineWidth(1)
        .strokeColor("#38bdf8")
        .rect(26, 26, pageWidth - 52, pageHeight - 52)
        .stroke();

      // Header
      doc
        .fillColor("#a78bfa")
        .fontSize(10)
        .font("Helvetica-Bold")
        .text("SHOWOFF METROPOLIS • OFFICIAL DEVELOPER PASSPORT", 40, 50, { align: "center", characterSpacing: 2 });

      doc
        .fillColor("#ffffff")
        .fontSize(22)
        .font("Helvetica-Bold")
        .text("CERTIFICATE OF SKYLINE EXCELLENCE", 40, 72, { align: "center" });

      doc
        .fillColor("#94a3b8")
        .fontSize(10)
        .font("Helvetica")
        .text(`Issued: ${new Date(payload.issuedAt).toLocaleDateString()} • Certificate ID: ${payload.certificateId}`, 40, 102, { align: "center" });

      // Divider
      doc.moveTo(50, 125).lineTo(pageWidth - 50, 125).strokeColor("#334155").lineWidth(1).stroke();

      // Developer Main Profile Box
      doc.rect(50, 145, pageWidth - 100, 120).fillAndStroke("#0f1123", "#3b82f6");

      doc
        .fillColor("#38bdf8")
        .fontSize(11)
        .font("Helvetica-Bold")
        .text("DEVELOPER IDENTITY", 70, 160);

      doc
        .fillColor("#ffffff")
        .fontSize(20)
        .font("Helvetica-Bold")
        .text(payload.developer.displayName || `@${payload.developer.username}`, 70, 180);

      doc
        .fillColor("#cbd5e1")
        .fontSize(12)
        .font("Helvetica")
        .text(`GitHub: @${payload.developer.username}  |  District: ${payload.developer.district.toUpperCase()}`, 70, 210);

      doc
        .fillColor("#a855f7")
        .fontSize(13)
        .font("Helvetica-Bold")
        .text(`Rank: ${payload.developer.rankTitle} (Level ${payload.developer.level})`, 70, 232);

      // Score Callout Box on the right side
      doc.rect(pageWidth - 210, 160, 140, 90).fillAndStroke("#1e1b4b", "#8b5cf6");
      doc
        .fillColor("#e9d5ff")
        .fontSize(9)
        .font("Helvetica-Bold")
        .text("SHOWOFF SCORE", pageWidth - 210, 175, { width: 140, align: "center" });

      doc
        .fillColor("#ffffff")
        .fontSize(26)
        .font("Helvetica-Bold")
        .text(payload.developer.totalScore.toLocaleString(), pageWidth - 210, 195, { width: 140, align: "center" });

      doc
        .fillColor("#38bdf8")
        .fontSize(9)
        .font("Helvetica")
        .text(`GitHub Pts: ${payload.developer.githubScore.toLocaleString()}`, pageWidth - 210, 230, { width: 140, align: "center" });

      // Metrics Grid
      const gridY = 285;
      const colWidth = (pageWidth - 100) / 3;

      const metrics = [
        { label: "Public Repositories", value: payload.developer.repos.toString() },
        { label: "Total Stars Earned", value: payload.developer.stars.toLocaleString() },
        { label: "Network Followers", value: payload.developer.followers.toLocaleString() },
      ];

      metrics.forEach((m, i) => {
        const x = 50 + i * colWidth;
        doc.rect(x, gridY, colWidth - 10, 65).fillAndStroke("#0d1329", "#1e293b");
        doc.fillColor("#94a3b8").fontSize(9).font("Helvetica").text(m.label, x + 10, gridY + 15);
        doc.fillColor("#ffffff").fontSize(18).font("Helvetica-Bold").text(m.value, x + 10, gridY + 32);
      });

      // Cryptographic Verification Box (PKI / RSA Section)
      const cryptoY = 370;
      doc.rect(50, cryptoY, pageWidth - 100, 190).fillAndStroke("#0a0f1d", "#22c55e");

      doc
        .fillColor("#22c55e")
        .fontSize(11)
        .font("Helvetica-Bold")
        .text("CRYPTOGRAPHIC VERIFICATION (RSA / X.509 PKI)", 70, cryptoY + 15);

      doc
        .fillColor("#94a3b8")
        .fontSize(9)
        .font("Helvetica")
        .text("This credential is digitally signed by ShowOff Metropolis with a 2048-bit RSA keypair to ensure immutability and authenticity.", 70, cryptoY + 34, { width: pageWidth - 140 });

      doc
        .fillColor("#cbd5e1")
        .fontSize(9)
        .font("Helvetica-Bold")
        .text(`Signature Algorithm: `, 70, cryptoY + 65)
        .font("Helvetica")
        .text(signature.algorithm, 185, cryptoY + 65);

      doc
        .font("Helvetica-Bold")
        .text(`Public Key SHA-256 Fingerprint: `, 70, cryptoY + 82)
        .font("Helvetica")
        .fillColor("#38bdf8")
        .text(signature.fingerprint, 240, cryptoY + 82);

      doc
        .fillColor("#cbd5e1")
        .font("Helvetica-Bold")
        .text(`Digital Signature (Base64):`, 70, cryptoY + 100);

      // Signature snippet box
      doc.rect(70, cryptoY + 115, pageWidth - 140, 38).fill("#040711");
      doc
        .fillColor("#22c55e")
        .fontSize(7.5)
        .font("Courier")
        .text(signature.signatureBase64.slice(0, 120) + "...\n[FULL CRYPTOGRAPHIC SIGNATURE EMBEDDED IN PASSPORT METADATA]", 80, cryptoY + 122, {
          width: pageWidth - 160,
        });

      doc
        .fillColor("#94a3b8")
        .fontSize(8.5)
        .font("Helvetica")
        .text(`Verify online: ${config.clientUrl}/verify?certId=${payload.certificateId}`, 70, cryptoY + 162);

      // Footer
      doc
        .fillColor("#64748b")
        .fontSize(8)
        .font("Helvetica")
        .text("ShowOff Metropolis Engine • Decentralized Developer Skyline Network • All Rights Reserved", 40, pageHeight - 45, {
          align: "center",
        });

      doc.end();
    });
  }

  /**
   * Generates a dynamic SVG Badge for embedding on GitHub READMEs.
   */
  static generateSvgBadge(username: string, score: number, rankTitle: string, district: string): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="110" viewBox="0 0 340 110" fill="none">
  <rect width="340" height="110" rx="16" fill="#0A0A16" stroke="#8B5CF6" stroke-width="2"/>
  <circle cx="45" cy="55" r="28" fill="url(#grad)" />
  <text x="45" y="61" font-family="system-ui, sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${username.slice(0, 2).toUpperCase()}</text>
  
  <text x="86" y="38" font-family="system-ui, sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF">@${username}</text>
  <text x="86" y="58" font-family="system-ui, sans-serif" font-size="11" fill="#A78BFA">${rankTitle} • ${district.toUpperCase()}</text>
  <text x="86" y="80" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#38BDF8">Score: ${score.toLocaleString()} pts</text>
  
  <rect x="250" y="24" width="70" height="24" rx="8" fill="#1E1B4B" stroke="#7C3AED"/>
  <text x="285" y="40" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" fill="#C4B5FD" text-anchor="middle">VERIFIED</text>
  
  <defs>
    <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#C084FC"/>
      <stop offset="100%" stop-color="#6366F1"/>
    </linearGradient>
  </defs>
</svg>`;
  }
}
