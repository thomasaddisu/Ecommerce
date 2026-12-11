import jwt from 'jsonwebtoken';

const DEV_FALLBACK_SECRET = 'dev-only-insecure-secret-change-in-production';

export function getJwtSecret() {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production');
  }
  return DEV_FALLBACK_SECRET;
}

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, getJwtSecret());
}

