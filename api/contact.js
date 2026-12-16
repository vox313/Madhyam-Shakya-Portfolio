import nodemailer from 'nodemailer';
import { CONTACT_EMAIL, CONTACT_LIMITS, getContactService } from '../src/data/contact.js';

const maxBodyBytes = 16000;
function sendJson(response, status, payload) {
  response.statusCode = status;
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(payload));
}

function isWebsite(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}

export default async function submitContact(request, response) {
  const fail = (status, message) => sendJson(response, status, { message });
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return fail(405, 'Use the website form to submit a request.');
  }
  const origin = request.headers.origin;
  if (origin && ![`https://${request.headers.host}`, `http://${request.headers.host}`].includes(origin)) {
    return fail(403, 'Please submit the form from the portfolio website.');
  }
  if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
    return fail(415, 'Please submit the form from the portfolio website.');
  }
  if (Number(request.headers['content-length']) > maxBodyBytes) {
    return fail(413, 'Please shorten your message and try again.');
  }

  let submission;
  try {
    // Vercel's Node request helper parses JSON lazily and can throw on malformed input.
    submission = request.body;
    if (Buffer.byteLength(JSON.stringify(submission ?? null)) > maxBodyBytes) {
      return fail(413, 'Please shorten your message and try again.');
    }
  } catch {
    return fail(400, 'Please review the form and try again.');
  }
  if (!submission || typeof submission !== 'object' || Array.isArray(submission) || submission.nickname) {
    return fail(400, 'Please review the form and try again.');
  }

  const fields = {};
  for (const [field, limit] of Object.entries(CONTACT_LIMITS)) {
    const value = submission[field] ?? '';
    if (typeof value !== 'string' || value.length > limit) {
      return fail(400, 'One of your answers is too long or invalid. Check the form and try again.');
    }
    fields[field] = value.trim();
  }
  const { name, email, company, phone, website, message } = fields;
  if (!name || /[\r\n]/.test(name) || !message) {
    return fail(400, 'Enter your name and a message.');
  }
  if (!/^[^\s@<>,;:"\\]+@[^\s@<>,;:"\\]+\.[^\s@<>,;:"\\]+$/.test(email)) {
    return fail(400, 'Enter a valid email address so Madhyam can reply.');
  }
  const digits = phone.replace(/\D/g, '').length;
  if (phone && (!/^\+?[\d ().-]+$/.test(phone) || digits < 7 || digits > 15)) {
    return fail(400, 'Enter a valid phone number, or leave it blank.');
  }
  if (website && !isWebsite(website)) {
    return fail(400, 'Enter a website URL beginning with https:// or http://.');
  }

  const audit = submission.kind === 'audit';
  const service = audit ? getContactService('audit') : getContactService(submission.service);
  if (!service) return fail(400, 'Choose a service or select “Not sure yet”.');

  const password = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
  if (!password) {
    return fail(503, 'Online submissions are temporarily unavailable. Please try again later.');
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
      return fail(502, 'Your message could not be sent. Please try again.');
    }
    return sendJson(response, 200, { ok: true });
  } catch (error) {
    console.error('Contact SMTP delivery failed', { code: error?.code, responseCode: error?.responseCode });
    return fail(502, 'Your message could not be sent. Please try again.');
  } finally {
    mailer.close();
  }
}
