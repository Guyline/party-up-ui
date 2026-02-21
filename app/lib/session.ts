import 'server-only'
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { AccessTokenAttributes, CredentialsAttributes } from '../../services/clients/api';

const secretKey = process.env.SESSION_SECRET
const encodedKey = new TextEncoder().encode(secretKey);

const cookieKey = 'session';

export type SessionPayload = {
  expiresAt: Date,
  token: string,
  user?: {
    id: string,
    email: string,
  }
}

async function encrypt(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey);
}

async function decrypt(session: string | undefined = ''): Promise<SessionPayload | undefined> {
  try {
    const { payload } = await jwtVerify(
      session,
      encodedKey,
      {
        algorithms: ['HS256'],
      }
    );
    return payload as SessionPayload;
  } catch (error) {
    console.log('Failed to verify session');
  }
}

export async function create(credentials: CredentialsAttributes) {
  // Validate token and extract possible user information
  const accessToken = credentials.access_token;
  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  const { payload: { user, iat } }: { payload: AccessTokenAttributes } = await jwtVerify(accessToken, secret);

  const defaultExpirationSeconds = 24 * 60 * 60;
  const expiresAt = new Date((
    [
      iat || Math.floor((new Date()).getTime() / 1000),
      credentials.expires_in || defaultExpirationSeconds,
    ].reduce((sum, current) => sum + current, 0)) * 1000
  );
  const session = await encrypt({
    expiresAt,
    token: accessToken,
    user,
  });

  const cookieStore = await cookies()
  cookieStore.set(
    cookieKey,
    session,
    {
      httpOnly: true,
      secure: true,
      expires: expiresAt,
      sameSite: 'lax',
      path: '/',
    }
  )
}

export async function get(): Promise<SessionPayload | undefined> {
  const cookie = (await cookies()).get(cookieKey)?.value;
  if (!cookie) {
    return;
  }
  return await decrypt(cookie);
}

export async function destroy(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(cookieKey);
}