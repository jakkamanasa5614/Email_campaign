const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const credentials = require('../credentials.json');
const { client_secret, client_id } = credentials.web;

const TOKEN_PATH = path.join(__dirname, '../token.json');

function getAuthClient() {
  const oAuth2Client = new google.auth.OAuth2(
    client_id,
    client_secret,
    process.env.GMAIL_REDIRECT_URI
  );

  if (!fs.existsSync(TOKEN_PATH)) {
    throw new Error('Not authenticated. Please connect Gmail first.');
  }

  const token = JSON.parse(fs.readFileSync(TOKEN_PATH));
  oAuth2Client.setCredentials(token);
  return oAuth2Client;
}

async function sendEmail({ to, subject, body }) {
  const auth = getAuthClient();
  const gmail = google.gmail({ version: 'v1', auth });

  const message = [
    `From: Jakka Manasa <manasamanu1775857@gmail.com>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    `Content-Type: text/plain; charset=utf-8`,
    ``,
    body
  ].join('\n');

  const encodedMessage = Buffer.from(message)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  await gmail.users.messages.send({
    userId: 'me',
    requestBody: { raw: encodedMessage }
  });

  console.log(`Email sent to ${to}`);
}

async function checkReplies() {
  const auth = getAuthClient();
  const gmail = google.gmail({ version: 'v1', auth });

  const response = await gmail.users.messages.list({
    userId: 'me',
    q: 'in:inbox is:unread',
    maxResults: 20
  });

  const messages = response.data.messages || [];
  const replies = [];

  for (const msg of messages) {
    const detail = await gmail.users.messages.get({
      userId: 'me',
      id: msg.id
    });

    const headers = detail.data.payload.headers;
    const from = headers.find(h => h.name === 'From')?.value || '';
    const subject = headers.find(h => h.name === 'Subject')?.value || '';

    replies.push({ from, subject, id: msg.id });
  }

  return replies;
}

module.exports = { sendEmail, checkReplies };