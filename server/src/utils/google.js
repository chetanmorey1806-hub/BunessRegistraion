import { HttpError } from './validate.js';

export const googleClientId = () => (process.env.GOOGLE_CLIENT_ID || '').trim();

// Checks a Google Sign-In ID token with Google and returns the verified profile.
export async function verifyGoogleToken(credential) {
  const clientId = googleClientId();
  if (!clientId) throw new HttpError(503, 'Google sign-in is not set up yet.');
  if (!credential || typeof credential !== 'string' || credential.length > 4096) {
    throw new HttpError(400, 'Google sign-in failed. Please try again.');
  }
  let info;
  try {
    const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new HttpError(401, 'Google sign-in failed. Please try again.');
    info = await r.json();
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(502, 'Could not reach Google. Please try again.');
  }
  const issOk = info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com';
  const fresh = Number(info.exp) * 1000 > Date.now();
  if (info.aud !== clientId || !issOk || !fresh) throw new HttpError(401, 'Google sign-in failed. Please try again.');
  if (info.email_verified !== true && info.email_verified !== 'true') throw new HttpError(401, 'Your Google email is not verified.');
  return { email: String(info.email).toLowerCase(), name: info.name || '', picture: info.picture || '' };
}
