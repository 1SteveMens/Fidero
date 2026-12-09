import { toProblem, type MobileApi, type Problem } from './api';

/**
 * Face ID or a fingerprint for approvals in a browser (FR-ACC-014, spec 01 v0.31): a passkey (WebAuthn) on this
 * device, platform authenticator only, user verification required. Tenmina keeps only its public key. At each
 * approval the browser signs the server's one-time challenge after Face ID, a fingerprint or the device passcode, and
 * that is the step-up: no code to type.
 */

export type WebLabel = 'Face ID' | 'Touch ID' | 'fingerprint' | 'Windows Hello';

interface PKC {
  isUserVerifyingPlatformAuthenticatorAvailable?: () => Promise<boolean>;
}

const enc = (text: string) => new TextEncoder().encode(text);

export function b64url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(text: string): Uint8Array<ArrayBuffer> {
  const s = atob(text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (text.length % 4)) % 4));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

function ua(): string {
  return typeof navigator === 'undefined' ? '' : navigator.userAgent || '';
}

/** What this device calls it, from the browser's own description of itself. */
export function webLabel(): WebLabel {
  const u = ua();
  if (/iPhone|iPad|iPod/.test(u)) return 'Face ID';
  if (/Macintosh/.test(u)) return 'Touch ID';
  if (/Android/.test(u)) return 'fingerprint';
  if (/Windows/.test(u)) return 'Windows Hello';
  return 'fingerprint';
}

/** A name for this device in "Phones that can approve", with no personal detail. */
export function webDeviceName(): string {
  const u = ua();
  const browser = /CriOS|Chrome/.test(u) && !/Edg/.test(u) ? 'Chrome' : /Edg/.test(u) ? 'Edge' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Safari/.test(u) ? 'Safari' : 'browser';
  const device = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android phone' : /Macintosh/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows computer' : 'Device';
  return `${device} (${browser})`;
}

/** Can this browser make a passkey that needs Face ID, a fingerprint or the device passcode? */
export async function passkeySupported(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || !navigator.credentials) return false;
  const P = (window as unknown as { PublicKeyCredential?: PKC }).PublicKeyCredential;
  if (!P?.isUserVerifyingPlatformAuthenticatorAvailable) return false;
  try {
    return await P.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

/** The browser's error names for "the person closed the prompt" or "it timed out". */
function wasCancelled(e: unknown): boolean {
  const name = (e as { name?: string })?.name;
  return name === 'NotAllowedError' || name === 'AbortError';
}

function plain(title: string, detail: string): Problem {
  return { type: 'about:blank', title, status: 0, detail, code: 'biometric' } as Problem;
}

type Out = { ok: true; value: Record<string, unknown> } | { ok: false; cancelled?: boolean; problem?: Problem };

/** navigator.credentials.create() for a new approval passkey over the server's challenge. */
export async function createPasskey(personId: string, challenge: string, label: WebLabel): Promise<Out> {
  try {
    const cred = (await navigator.credentials.create({
      publicKey: {
        rp: { name: 'Tenmina' },
        // The person's id only, so the passkey names nobody: the keychain shows "Tenmina approvals".
        user: { id: enc(personId), name: 'Tenmina approvals', displayName: 'Tenmina approvals' },
        challenge: enc(challenge),
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -8 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged', requireResidentKey: false },
        attestation: 'none',
        timeout: 60000,
      },
    })) as PublicKeyCredential | null;
    if (!cred) return { ok: false, cancelled: true };
    const r = cred.response as AuthenticatorAttestationResponse;
    return {
      ok: true,
      value: {
        id: cred.id,
        rawId: b64url(cred.rawId),
        type: cred.type,
        authenticatorAttachment: (cred as { authenticatorAttachment?: string | null }).authenticatorAttachment ?? 'platform',
        response: { clientDataJSON: b64url(r.clientDataJSON), attestationObject: b64url(r.attestationObject) },
        clientExtensionResults: {},
      },
    };
  } catch (e) {
    if (wasCancelled(e)) return { ok: false, cancelled: true };
    return { ok: false, problem: plain('Not turned on', `${label} did not work in this browser: ${String((e as Error)?.message ?? e)}`) };
  }
}

/** navigator.credentials.get() with this device's approval passkey, over the server's challenge. */
export async function signWithPasskey(credentialId: string, challenge: string, label: WebLabel): Promise<Out> {
  try {
    const cred = (await navigator.credentials.get({
      publicKey: {
        challenge: enc(challenge),
        allowCredentials: [{ type: 'public-key', id: fromB64url(credentialId), transports: ['internal', 'hybrid'] }],
        userVerification: 'required',
        timeout: 60000,
      },
    })) as PublicKeyCredential | null;
    if (!cred) return { ok: false, cancelled: true };
    const r = cred.response as AuthenticatorAssertionResponse;
    return {
      ok: true,
      value: {
        id: cred.id,
        rawId: b64url(cred.rawId),
        type: cred.type,
        authenticatorAttachment: (cred as { authenticatorAttachment?: string | null }).authenticatorAttachment ?? 'platform',
        response: {
          clientDataJSON: b64url(r.clientDataJSON),
          authenticatorData: b64url(r.authenticatorData),
          signature: b64url(r.signature),
          userHandle: r.userHandle ? b64url(r.userHandle) : null,
        },
        clientExtensionResults: {},
      },
    };
  } catch (e) {
    if (wasCancelled(e)) return { ok: false, cancelled: true };
    return { ok: false, problem: plain(`${label} is not available`, `${label} did not work in this browser. Use the code instead.`) };
  }
}

/** A one-time challenge from POST /v1/auth/mfa/challenge, for a passkey to sign. */
export async function passkeyChallenge(api: MobileApi): Promise<{ ok: true; challenge: string } | { ok: false; problem: Problem }> {
  try {
    const r = await api.post<{ challenge: string }>('/v1/auth/mfa/challenge');
    return { ok: true, challenge: r.challenge };
  } catch (e) {
    return { ok: false, problem: toProblem(e) };
  }
}
