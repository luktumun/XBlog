import test from "node:test";
import assert from "node:assert/strict";
import { createGoogleAuthTestIdentity, isGoogleAuthTestMockEnabled } from "../utils/googleTestAuth.js";

const enabledEnv = { NODE_ENV: "test", GOOGLE_AUTH_TEST_MOCK: "true" };
const testProfile = {
  name: "Test User",
  email: "Test-User_123@gmail.com",
  avatar: "https://picsum.photos/seed/picsum/200/300",
  role: "admin"
};

test("Google auth mock is enabled only with explicit test configuration", () => {
  assert.equal(isGoogleAuthTestMockEnabled(enabledEnv), true);
  assert.equal(isGoogleAuthTestMockEnabled({ ...enabledEnv, NODE_ENV: "production" }), false);
  assert.equal(isGoogleAuthTestMockEnabled({ NODE_ENV: "test" }), false);
});

test("Google auth mock creates a verified user identity and ignores the submitted role", () => {
  assert.deepEqual(createGoogleAuthTestIdentity(testProfile, enabledEnv), {
    uid: "test:test-user_123@gmail.com",
    name: "Test User",
    email: "test-user_123@gmail.com",
    email_verified: true,
    picture: testProfile.avatar
  });
});

test("Google auth mock rejects invalid profiles and stays disabled outside test mode", () => {
  assert.equal(createGoogleAuthTestIdentity({ ...testProfile, email: "not-an-email" }, enabledEnv), null);
  assert.equal(createGoogleAuthTestIdentity(testProfile, { NODE_ENV: "production", GOOGLE_AUTH_TEST_MOCK: "true" }), null);
});
