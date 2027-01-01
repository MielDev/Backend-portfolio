const nodemailer = require('nodemailer');
const Setting = require('../models/Setting');

let transporter;

const isConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = () => {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // 465 = TLS direct, 587 = STARTTLS
      requireTLS: port !== 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }
  return transporter;
};

// sanitize-html encode ces caractères ; l'email est en texte brut, on les rétablit.
const decodeEntities = (value) =>
  String(value || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');

const getNotificationSettings = async () => {
  const raw = await Setting.getByKey('notifications');
  if (!raw) return {};
  try {
    return (typeof raw === 'string' ? JSON.parse(raw) : raw) || {};
  } catch (_err) {
    return {};
  }
};

/**
 * Prévient le propriétaire du site qu'un message de contact est arrivé.
 * Respecte l'option « email nouveau message » et le destinataire choisis dans l'admin.
 * Retourne true si l'email est parti, false s'il n'y avait pas lieu de l'envoyer.
 */
const notifyNewMessage = async ({ name, email, subject, content }) => {
  if (!isConfigured()) {
    console.warn('[mail] SMTP non configuré : aucune notification envoyée.');
    return false;
  }

  const settings = await getNotificationSettings();
  if (settings.emailNewMessage === false) return false;

  const sender = decodeEntities(name);
  await getTransporter().sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: settings.recipientEmail || process.env.SMTP_USER,
    replyTo: { name: sender, address: email },
    subject: `[Portfolio] ${decodeEntities(subject) || 'Nouveau message'}`,
    text: [
      `Nom : ${sender}`,
      `Email : ${email}`,
      `Sujet : ${decodeEntities(subject) || '(aucun)'}`,
      '',
      decodeEntities(content),
    ].join('\n'),
  });
  return true;
};

module.exports = { notifyNewMessage };
