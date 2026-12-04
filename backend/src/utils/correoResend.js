export async function enviarConResend({ apiKey, from }, { to, subject, html }) {
  if (!apiKey || !from) {
    throw new Error('Resend no configurado (RESEND_API_KEY/EMAIL_FROM)');
  }

  const respuesta = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to: [to], subject, html }),
    signal: AbortSignal.timeout(10000),
  });

  if (!respuesta.ok) {
    // El cuerpo del proveedor puede incluir datos del destinatario.
    throw new Error(`Resend rechazó el correo (HTTP ${respuesta.status})`);
  }

  const { id } = await respuesta.json();
  if (typeof id !== 'string' || !id) {
    throw new Error('Resend no devolvió el identificador del correo');
  }
  return { id };
}
