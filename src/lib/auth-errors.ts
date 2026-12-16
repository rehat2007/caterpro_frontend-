/**
 * Maps Better Auth error codes / messages to friendly, human-readable text.
 */

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Incorrect email or password. Please try again.",
  USER_ALREADY_EXISTS: "An account with this email already exists. Try signing in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Try signing in instead.",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters long.",
  PASSWORD_TOO_LONG: "Password is too long. Please use at most 128 characters.",
  INVALID_EMAIL: "Please enter a valid email address.",
  EMAIL_NOT_VERIFIED: "Please verify your email address before signing in.",
  FAILED_TO_CREATE_USER: "We couldn't create your account. Please try again.",
  INVALID_EMAIL_OR_PASSWORD_RESET: "This password reset link is invalid or has expired.",
  TOO_MANY_REQUESTS: "Too many attempts. Please wait a moment and try again.",
  PROVIDER_NOT_FOUND: "Google sign-in is not configured on this server yet.",
};

export function getAuthErrorMessage(
  error: { code?: string; message?: string } | null | undefined,
  fallback = "Something went wrong. Please try again."
): string {
  if (!error) return fallback;

  if (error.code && MESSAGES[error.code]) return MESSAGES[error.code];

  const message = error.message ?? "";

  if (/invalid email or password/i.test(message)) return MESSAGES.INVALID_EMAIL_OR_PASSWORD;
  if (/already exists/i.test(message)) return MESSAGES.USER_ALREADY_EXISTS;
  if (/password/i.test(message) && /(short|8 character)/i.test(message)) {
    return MESSAGES.PASSWORD_TOO_SHORT;
  }
  if (/provider/i.test(message) && /(not found|google)/i.test(message)) {
    return "Google sign-in is not configured on this server yet. Please use email and password.";
  }
  if (/network|fetch failed/i.test(message)) {
    return "We couldn't reach the server. Please check your connection and try again.";
  }

  return message || fallback;
}
