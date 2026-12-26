const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isGoogleAuthTestMockEnabled(env = process.env) {
  return env.NODE_ENV === "test" && env.GOOGLE_AUTH_TEST_MOCK === "true";
}

export function createGoogleAuthTestIdentity(body, env = process.env) {
  if (!isGoogleAuthTestMockEnabled(env)) return null;

  const { name, email, avatar } = body || {};
  if (typeof name !== "string" || !name.trim() || name.trim().length > 80 ||
    typeof email !== "string" || !validEmail.test(email.trim()) || email.trim().length > 254 ||
    (avatar !== undefined && (typeof avatar !== "string" || avatar.length > 2048))) {
    return null;
  }

  const normalizedEmail = email.trim().toLowerCase();
  return {
    uid: `test:${normalizedEmail}`,
    name: name.trim(),
    email: normalizedEmail,
    email_verified: true,
    picture: avatar || ""
  };
}
