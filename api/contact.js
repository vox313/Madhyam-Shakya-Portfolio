import nodemailer from 'nodemailer';
import { CONTACT_EMAIL, CONTACT_LIMITS, getContactService } from '../src/data/contact.ts';

const maxBodyBytes = 16000;
const responseHeaders = { 'Cache-Control': 'no-store' };

function failure(status, message, headers = {}) {
  return Response.json({ message }, { status, headers: { ...responseHeaders, ...headers } });
}

function isWebsite(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}

async function submitContact(request) {
  if (request.method !== 'POST') {
    return failure(405, 'Use the website form to submit a request.', { Allow: 'POST' });
  }
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) {
    return failure(403, 'Please submit the form from the portfolio website.');
  }
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return failure(415, 'Please submit the form from the portfolio website.');
  }
  if (Number(request.headers.get('content-length')) > maxBodyBytes) {
    return failure(413, 'Please shorten your message and try again.');
  }

  let submission;
  try {
    const body = await request.text();
    if (Buffer.byteLength(body) > maxBodyBytes) {
      return failure(413, 'Please shorten your message and try again.');
    }
    submission = JSON.parse(body);
  } catch {
    return failure(400, 'Please review the form and try again.');
  }
  if (!submission || typeof submission !== 'object' || Array.isArray(submission) || submission.nickname) {
    return failure(400, 'Please review the form and try again.');
  }

  const fields = {};
  for (const [field, limit] of Object.entries(CONTACT_LIMITS)) {
    const value = submission[field] ?? '';
    if (typeof value !== 'string' || value.length > limit) {
      return failure(400, 'One of your answers is too long or invalid. Check the form and try again.');
    }
    fields[field] = value.trim();
  }
  const { name, email, company, phone, website, message } = fields;
  if (!name || /[\r\n]/.test(name) || !message) {
    return failure(400, 'Enter your name and a message.');
  }
  if (!/^[^\s@<>,;:"\\]+@[^\s@<>,;:"\\]+\.[^\s@<>,;:"\\]+$/.test(email)) {
    return failure(400, 'Enter a valid email address so Madhyam can reply.');
  }
  const digits = phone.replace(/\D/g, '').length;
  if (phone && (!/^\+?[\d ().-]+$/.test(phone) || digits < 7 || digits > 15)) {
    return failure(400, 'Enter a valid phone number, or leave it blank.');
  }
  if (website && !isWebsite(website)) {
    return failure(400, 'Enter a website URL beginning with https:// or http://.');
  }

  const audit = submission.kind === 'audit';
  const service = audit ? getContactService('audit') : getContactService(submission.service);
  if (!service) return failure(400, 'Choose a service or select “Not sure yet”.');

  const password = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
  if (!password) {
    return failure(503, 'Online submissions are temporarily unavailable. Please try again later.');
  }

  const mailer = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: CONTACT_EMAIL, pass: password },
    connectionTimeout: 6000,
    greetingTimeout: 5000,
    socketTimeout: 9000,
  });

  try {
    const result = await mailer.sendMail({
      from: { name: 'Portfolio Contact', address: CONTACT_EMAIL },
      to: CONTACT_EMAIL,
      replyTo: { name, address: email },
      subject: audit ? 'Portfolio: Free audit request' : `Portfolio: ${service.label} enquiry`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        company && `Company: ${company}`,
        phone && `Phone: ${phone}`,
        website && `Website: ${website}`,
        `Service: ${service.label}`,
      ].filter(Boolean).join('\n') + `\n\n${message}`,
    });
    if (!result.accepted.length) {
      return failure(502, 'Your message could not be sent. Please try again.');
    }
    return Response.json({ ok: true }, { headers: responseHeaders });
  } catch (error) {
    console.error('Contact SMTP delivery failed', { code: error?.code, responseCode: error?.responseCode });
    return failure(502, 'Your message could not be sent. Please try again.');
  } finally {
    mailer.close();
  }
}

export default { fetch: submitContact };
