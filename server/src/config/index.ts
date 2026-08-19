import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

let rsaPrivate = process.env.RSA_PRIVATE_KEY?.replace(/\\n/g, "\n");
let rsaPublic = process.env.RSA_PUBLIC_KEY?.replace(/\\n/g, "\n");

if (!rsaPrivate || !rsaPublic) {
  // Generate transient in-memory 2048-bit RSA keypair for cryptographic signing
  const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: "spki",
      format: "pem",
    },
    privateKeyEncoding: {
      type: "pkcs8",
      format: "pem",
    },
  });
  rsaPrivate = privateKey;
  rsaPublic = publicKey;
}

export const config = {
  port: parseInt(process.env.PORT || "5000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  mongoUri: process.env.MONGODB_URI || "mongodb://localhost:27017/showoff",
  jwtSecret: process.env.JWT_SECRET || "showoff_super_jwt_secret_dev_key_change_in_prod",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  githubToken: process.env.GITHUB_TOKEN || "",
  rsa: {
    privateKey: rsaPrivate,
    publicKey: rsaPublic,
  },
};
