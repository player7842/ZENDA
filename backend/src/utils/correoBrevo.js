export async function enviarConBrevo({ apiKey, from }, { to, subject, html }) {
  if (!apiKey || !from) {
    throw new Error('Brevo no configurado (BREVO_API_KEY/EMAIL_FROM)');
  }

  const respuesta = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Plataforma ZENDA', email: from },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!respuesta.ok) throw new Error(`Brevo rechazó el correo (HTTP ${respuesta.status})`);
  const { messageId } = await respuesta.json();
  if (typeof messageId !== 'string' || !messageId) {
    throw new Error('Brevo no devolvió el identificador del correo');
  }
  return { id: messageId };
}
