import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { readFileSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isGoogleAuthTestMockEnabled } from "../utils/googleTestAuth.js";

let firebaseAuth;
const serviceAccountValue = isGoogleAuthTestMockEnabled()
  ? ""
  : process.env.FIREBASE_SERVICE_ACCOUNT?.trim();

if (serviceAccountValue) {
  let credentials;
  try {
    credentials = JSON.parse(serviceAccountValue);
  } catch {
    const serverDirectory = fileURLToPath(new URL("../", import.meta.url));
    const credentialPaths = isAbsolute(serviceAccountValue)
      ? [serviceAccountValue]
      : [resolve(process.cwd(), serviceAccountValue), resolve(serverDirectory, serviceAccountValue)];
    for (const credentialPath of credentialPaths) {
      try {
        credentials = JSON.parse(readFileSync(credentialPath, "utf8"));
        break;
      } catch {
        // Try the next supported base directory.
      }
    }
    if (!credentials) {
      throw new Error("FIREBASE_SERVICE_ACCOUNT must contain valid JSON credentials or point to a readable service-account JSON file");
    }
  }
  initializeApp({ credential: cert(credentials) });
  firebaseAuth = getAuth();
}

export async function verifyFirebaseToken(token) {
  if (!firebaseAuth) {
    const error = new Error("Google sign-in is not configured on the server");
    error.status = 503;
    throw error;
  }
  try {
    return await firebaseAuth.verifyIdToken(token);
  } catch {
    const error = new Error("Invalid Firebase ID token");
    error.status = 401;
    throw error;
  }
}
