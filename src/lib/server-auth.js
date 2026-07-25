import { adminAuth, adminDb } from "./firebase-admin";

export async function verifyRequest(request) {
  const header = request.headers.get("authorization") || "";

  if (!header.startsWith("Bearer ")) {
    throw new Error("Missing authentication token");
  }

  const token = header.substring(7);
  const decoded = await adminAuth.verifyIdToken(token);

  const profileSnap = await adminDb.collection("users").doc(decoded.uid).get();

  if (!profileSnap.exists) {
    throw new Error("User profile not found");
  }

  return {
    uid: decoded.uid,
    profile: profileSnap.data(),
  };
}

export async function requireAdmin(request) {
  const user = await verifyRequest(request);

  if (user.profile.role !== "ADMIN") {
    throw new Error("Admin access required");
  }

  return user;
}
