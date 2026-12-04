// backend/src/utils/mailer.js
import nodemailer from 'nodemailer';
import env from '../config/env.js';
import { enviarConResend } from './correoResend.js';
import { enviarConBrevo } from './correoBrevo.js';

// Configuración SMTP con Gmail (contraseña de aplicación de 16 caracteres).
// Sin credenciales, el transporte falla al enviar; el controlador lo registra
// y responde igual para no revelar si el correo existe.
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: env.emailUser,
    pass: env.emailPass,
  },
});

// Sin credenciales SMTP no se intenta conectar: el controlador registra el
// fallo y responde igual, pero las pruebas no se quedan esperando a la red.
async function enviar(mailOptions) {
  if (env.emailProvider === 'resend') {
    return enviarConResend({ apiKey: env.resendApiKey, from: env.emailFrom }, mailOptions);
  }
  if (env.emailProvider === 'brevo') {
    return enviarConBrevo({ apiKey: env.brevoApiKey, from: env.emailFrom }, mailOptions);
  }
  if (env.emailProvider !== 'smtp') {
    throw new Error('EMAIL_PROVIDER debe ser smtp, resend o brevo');
  }
  if (!env.emailUser || !env.emailPass) {
    throw new Error('SMTP no configurado (EMAIL_USER/EMAIL_PASS)');
  }
  return transporter.sendMail({
    ...mailOptions,
    from: env.emailFrom || `"Plataforma ZENDA" <${env.emailUser}>`,
  });
}

export async function enviarCorreoVerificacion(correoDestino, token) {
  const urlVerificacion = `${env.frontendUrl}/verificar-correo?token=${token}`;

  const mailOptions = {
    to: correoDestino,
    subject: 'Verifica tu correo — ZENDA SENA',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #1e7e22; margin: 0; font-size: 24px;">ZENDA</h1>
          <p style="color: #64748b; font-size: 13px;">Sistema de Gestión de Proyectos ADSO</p>
        </div>
        <p style="color: #334155; font-size: 15px; line-height: 1.5;">Hola,</p>
        <p style="color: #334155; font-size: 15px; line-height: 1.5;">Gracias por registrarte. Para activar tu cuenta, confirma que este es tu correo institucional.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${urlVerificacion}" style="background-color: #1e7e22; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 14px;">Verificar mi correo</a>
        </div>
        <p style="color: #64748b; font-size: 13px;">El enlace vence en 24 horas. Si no creaste esta cuenta, puedes ignorar este mensaje.</p>
      </div>
    `,
  };

  return enviar(mailOptions);
}

export async function enviarCorreoRecuperacion(correoDestino, token) {
  // El origen sale de FRONTEND_URL: en producción es el dominio de Vercel,
  // en desarrollo puede ser localhost (H-03).
  const urlRestauracion = `${env.frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;

  const mailOptions = {
    to: correoDestino,
    subject: 'Restablecimiento de Contraseña — ZENDA SENA',
    html: `
      <!doctype html>
      <html lang="es">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Restablece tu contraseña de ZENDA</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #f2f5f3; font-family: Arial, sans-serif; color: #17231c;">
          <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all;">Crea una nueva contraseña para tu cuenta. El enlace vence en 15 minutos.</div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f2f5f3">
            <tr>
              <td align="center" style="padding: 32px 16px;">
                <!--[if mso]><table role="presentation" width="560" cellspacing="0" cellpadding="0"><tr><td><![endif]-->
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 560px; text-align: left;">
                  <tr>
                    <td bgcolor="#172c21" style="padding: 24px; border-radius: 14px 14px 0 0; border-top: 4px solid #86de81;">
                      <p style="margin: 0; color: #ffffff; font-size: 23px; font-weight: bold; letter-spacing: 2px;">ZENDA</p>
                      <p style="margin: 6px 0 0; color: #cfe1d5; font-size: 13px; line-height: 1.5;">Gestión de proyectos formativos · SENA</p>
                    </td>
                  </tr>
                  <tr>
                    <td bgcolor="#ffffff" style="padding: 28px 24px; border: 1px solid #dce6df; border-top: 0; border-radius: 0 0 14px 14px;">
                      <h1 style="margin: 0 0 14px; color: #17231c; font-size: 26px; line-height: 1.2;">Restablece tu contraseña</h1>
                      <p style="margin: 0 0 24px; color: #394940; font-size: 16px; line-height: 1.6;">Usa el siguiente enlace para crear una nueva contraseña para tu cuenta de ZENDA.</p>
                      <table role="presentation" cellspacing="0" cellpadding="0">
                        <tr>
                          <td bgcolor="#21633a" style="border-radius: 8px; mso-padding-alt: 14px 18px;">
                            <a href="${urlRestauracion}" style="display: inline-block; padding: 14px 18px; color: #ffffff; font-size: 16px; line-height: 1.25; font-weight: bold; text-decoration: none; mso-padding-alt: 0;">Crear nueva contraseña</a>
                          </td>
                        </tr>
                      </table>
                      <p style="margin: 24px 0 0; padding: 12px 14px; background-color: #edf6ef; border-radius: 8px; color: #204d31; font-size: 14px; line-height: 1.5;">El enlace vence en <strong>15 minutos</strong> y solo se puede usar una vez.</p>
                      <p style="margin: 18px 0 0; color: #4a5850; font-size: 14px; line-height: 1.6;">Si no solicitaste este cambio, puedes ignorar el mensaje.</p>
                    </td>
                  </tr>
                </table>
                <!--[if mso]></td></tr></table><![endif]-->
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
  };

  return enviar(mailOptions);
}
