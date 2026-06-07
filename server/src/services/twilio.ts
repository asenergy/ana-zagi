import twilio from 'twilio';
import { config, twilioConfigured } from '../config.js';

const client = twilioConfigured
  ? twilio(config.TWILIO_ACCOUNT_SID, config.TWILIO_AUTH_TOKEN)
  : null;

const DEV_BYPASS_CODE = '123456';

function toE164(countryCode: string, national: string): string {
  const cc = countryCode.replace(/[^\d+]/g, '');
  const num = national.replace(/\D/g, '');
  const prefixed = cc.startsWith('+') ? cc : `+${cc}`;
  return `${prefixed}${num}`;
}

export async function startOtp(countryCode: string, national: string): Promise<void> {
  if (config.DEV_OTP_BYPASS || !client) {
    if (!config.DEV_OTP_BYPASS) {
      throw new Error('Twilio not configured and DEV_OTP_BYPASS is off');
    }
    return;
  }
  const to = toE164(countryCode, national);
  await client.verify.v2
    .services(config.TWILIO_VERIFY_SERVICE_SID)
    .verifications.create({ to, channel: 'sms' });
}

export async function checkOtp(
  countryCode: string,
  national: string,
  code: string,
): Promise<boolean> {
  if (config.DEV_OTP_BYPASS || !client) {
    if (!config.DEV_OTP_BYPASS) return false;
    return code === DEV_BYPASS_CODE;
  }
  const to = toE164(countryCode, national);
  const check = await client.verify.v2
    .services(config.TWILIO_VERIFY_SERVICE_SID)
    .verificationChecks.create({ to, code });
  return check.status === 'approved';
}
