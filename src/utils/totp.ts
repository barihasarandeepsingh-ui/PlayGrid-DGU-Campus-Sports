import * as OTPAuth from 'otpauth';

export interface TotpSetupData {
  secretBase32: string;
  otpauthUri: string;
}

export function generateTotpSetup(accountLabel: string): TotpSetupData {
  const secret = new OTPAuth.Secret({ size: 20 });
  const cleanLabel = accountLabel.trim() || 'player@playgrid.app';

  const totp = new OTPAuth.TOTP({
    issuer: 'PlayGrid',
    label: cleanLabel,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret,
  });

  const secretBase32 = secret.base32;
  const otpauthUri = `otpauth://totp/PlayGrid:${encodeURIComponent(
    cleanLabel
  )}?secret=${secretBase32}&issuer=PlayGrid`;

  return {
    secretBase32,
    otpauthUri,
  };
}

export function verifyTotpCode(secretBase32: string, rawCode: string): boolean {
  const cleanCode = rawCode.replace(/\D/g, '');
  if (cleanCode.length !== 6 || !secretBase32) {
    return false;
  }

  try {
    const totp = new OTPAuth.TOTP({
      issuer: 'PlayGrid',
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: OTPAuth.Secret.fromBase32(secretBase32),
    });

    const delta = totp.validate({ token: cleanCode, window: 1 });
    return delta !== null;
  } catch {
    return false;
  }
}
