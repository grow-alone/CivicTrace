import { config } from '../config/env.js';

/**
 * No email provider is configured in this project yet. The reset link is written
 * to the server log so the flow is testable. Replace `sendPasswordResetEmail`
 * with a real provider (SMTP / Resend / SES) before production use.
 */
export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  if (config.isTest) return { delivered: false, channel: 'log' };

  console.info(
    `[auth] Link reset password untuk ${to} (${name}): ${resetUrl} (kedaluwarsa ${config.passwordResetTtlMinutes} menit)`,
  );

  return { delivered: false, channel: 'log' };
}
