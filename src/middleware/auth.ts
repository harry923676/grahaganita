import type { Request, Response, NextFunction } from 'express';
import type { JWTVerifyGetKey } from 'jose';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

export interface AuthUser {
  uid: string;
  email?: string;
  name?: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

let firebaseJwksPromise: Promise<JWTVerifyGetKey> | undefined;

async function getFirebaseJwks(): Promise<JWTVerifyGetKey> {
  if (!firebaseJwksPromise) {
    firebaseJwksPromise = import('jose').then(({ createRemoteJWKSet }) =>
      createRemoteJWKSet(
        new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'),
      ),
    );
  }
  return firebaseJwksPromise;
}

async function verifyIdToken(token: string): Promise<AuthUser> {
  const { jwtVerify } = await import('jose');
  const { payload } = await jwtVerify(token, await getFirebaseJwks(), {
    algorithms: ['RS256'],
    audience: firebaseConfig.projectId,
    issuer: `https://securetoken.google.com/${firebaseConfig.projectId}`,
  });

  if (
    typeof payload.sub !== 'string'
    || payload.sub.length === 0
    || payload.sub.length > 128
    || typeof payload.auth_time !== 'number'
    || payload.auth_time > Math.floor(Date.now() / 1000)
  ) {
    throw new Error('Firebase ID token has invalid user claims.');
  }

  return {
    uid: payload.sub,
    ...(typeof payload.email === 'string' ? { email: payload.email } : {}),
    ...(typeof payload.name === 'string' ? { name: payload.name } : {}),
  };
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token' });
    return;
  }

  try {
    req.user = await verifyIdToken(token);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
  }
};
