import crypto from 'node:crypto';

/**
 * Retrieves the secret key used for HMAC-SHA256 OTP hashing.
 * In production, ensure OTP_HMAC_SECRET is set in environment variables.
 */
export function getOtpHmacSecret(): string {
  const secret = process.env.OTP_HMAC_SECRET;
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('CRITICAL: OTP_HMAC_SECRET environment variable is not defined.');
  }
  return secret || 'thozhil-platform-otp-hmac-default-secret-dev-only';
}

/**
 * Retrieves the secret key used for session-related operations.
 * In production, ensure SESSION_SECRET is set in environment variables.
 */
export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('CRITICAL: SESSION_SECRET environment variable is not defined.');
  }
  return secret || 'thozhil-platform-session-default-secret-dev-only';
}

/**
 * Generates a cryptographically secure numeric One-Time Password (OTP).
 * Defaults to 6 digits (e.g. '048291').
 *
 * @param length - Number of digits (default: 6)
 * @returns 6-digit numeric string with zero-padding
 */
export function generateOtp(length: number = 6): string {
  if (length <= 0 || length > 16) {
    throw new RangeError('OTP length must be between 1 and 16 digits.');
  }

  // Use Node.js crypto.randomInt when available (most performant and cryptographically secure)
  if (typeof crypto.randomInt === 'function') {
    const max = 10 ** length;
    const num = crypto.randomInt(0, max);
    return num.toString().padStart(length, '0');
  }

  // Fallback using randomBytes
  const bytes = crypto.randomBytes(length);
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += (bytes[i] % 10).toString();
  }
  return otp;
}

/**
 * Computes an HMAC-SHA256 digest of input data using the specified secret.
 *
 * @param data - The string data to hash
 * @param secret - Optional secret key (defaults to OTP_HMAC_SECRET)
 * @returns Lowercase hex-encoded HMAC string
 */
export function createHmacSha256(data: string, secret?: string): string {
  const key = secret || getOtpHmacSecret();
  return crypto.createHmac('sha256', key).update(data).digest('hex');
}

/**
 * Generates an HMAC-SHA256 hash for an OTP.
 * Can be used standalone or with an identifier salt.
 *
 * @param otp - The plain numeric OTP string
 * @param secret - Optional custom HMAC secret
 * @returns Hex-encoded HMAC-SHA256 hash
 */
export function hashOtp(otp: string, secret?: string): string {
  return createHmacSha256(otp, secret);
}

/**
 * Generates an HMAC-SHA256 hash for an OTP bound to an identifier (email or phone).
 * Binding the identifier prevents cross-user replay or collision attacks.
 *
 * @param identifier - The user's email or phone number
 * @param otp - The plain numeric OTP string
 * @param secret - Optional custom HMAC secret
 * @returns Hex-encoded HMAC-SHA256 hash
 */
export function hashOtpWithIdentifier(
  identifier: string,
  otp: string,
  secret?: string
): string {
  const normalizedIdentifier = identifier.trim().toLowerCase();
  const payload = `${normalizedIdentifier}:${otp.trim()}`;
  return createHmacSha256(payload, secret);
}

/**
 * Performs a constant-time comparison between two hex strings to mitigate timing attacks.
 *
 * @param hexA - First hex-encoded string
 * @param hexB - Second hex-encoded string
 * @returns Boolean indicating equality
 */
export function timingSafeHexEqual(hexA: string, hexB: string): boolean {
  try {
    const bufA = Buffer.from(hexA, 'hex');
    const bufB = Buffer.from(hexB, 'hex');

    if (bufA.length === 0 || bufB.length === 0 || bufA.length !== bufB.length) {
      return false;
    }

    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

/**
 * Performs a constant-time comparison between two arbitrary UTF-8 strings.
 * Hashes both strings with SHA-256 first to normalize lengths and guarantee constant-time check.
 *
 * @param a - First string
 * @param b - Second string
 * @returns Boolean indicating equality
 */
export function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export const constantTimeEqual = timingSafeStringEqual;

/**
 * Verifies an OTP against a stored HMAC-SHA256 hash using timing-safe equality check.
 *
 * @param otp - The candidate OTP entered by the user
 * @param hashedOtp - The stored HMAC-SHA256 hash
 * @param secret - Optional secret key used during hashing
 * @returns True if the candidate OTP matches the hash
 */
export function verifyOtpHash(
  otp: string,
  hashedOtp: string,
  secret?: string
): boolean {
  if (!otp || !hashedOtp) {
    return false;
  }
  const candidateHash = hashOtp(otp.trim(), secret);
  return timingSafeHexEqual(candidateHash, hashedOtp);
}

/**
 * Verifies an identifier-bound OTP against a stored HMAC-SHA256 hash using timing-safe equality.
 *
 * @param identifier - The user's email or phone number
 * @param otp - The candidate OTP entered by the user
 * @param hashedOtp - The stored HMAC-SHA256 hash
 * @param secret - Optional secret key used during hashing
 * @returns True if the candidate OTP matches the stored hash
 */
export function verifyOtpHashWithIdentifier(
  identifier: string,
  otp: string,
  hashedOtp: string,
  secret?: string
): boolean {
  if (!identifier || !otp || !hashedOtp) {
    return false;
  }
  const candidateHash = hashOtpWithIdentifier(identifier, otp, secret);
  return timingSafeHexEqual(candidateHash, hashedOtp);
}

/**
 * Hashes raw data using SHA-256.
 *
 * @param data - The data string to hash
 * @returns Lowercase hex string
 */
export function sha256(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Generates a cryptographically strong random session token.
 * Defaults to 32 bytes (256 bits) of entropy formatted as a 64-character hex string.
 *
 * @param bytes - Byte length of entropy (default: 32)
 * @returns Hex-encoded session token string
 */
export function generateSessionToken(bytes: number = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

/**
 * Computes a SHA-256 hash of a session token for secure database storage.
 * Storing only hashes of session tokens prevents database leakage from granting account access.
 *
 * @param token - Raw session token string
 * @returns Hex-encoded SHA-256 hash of the session token
 */
export function hashSessionToken(token: string): string {
  if (!token) {
    throw new Error('Session token cannot be empty');
  }
  return sha256(token);
}

/**
 * Verifies a candidate raw session token against a stored SHA-256 session token hash in constant time.
 *
 * @param rawToken - The raw session token presented by the client
 * @param storedHash - The SHA-256 hash stored in the session database
 * @returns True if valid
 */
export function verifySessionToken(rawToken: string, storedHash: string): boolean {
  if (!rawToken || !storedHash) {
    return false;
  }
  const candidateHash = hashSessionToken(rawToken);
  return timingSafeHexEqual(candidateHash, storedHash);
}
