import admin from "firebase-admin";

let firebaseAuth;
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;

if (serviceAccount) {
  const credentials = JSON.parse(serviceAccount);
  admin.initializeApp({ credential: admin.credential.cert(credentials) });
  firebaseAuth = admin.auth();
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
