const express = require('express');
const router = express.Router();
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const credentials = require('../credentials.json');
const { client_secret, client_id } = credentials.web;

const TOKEN_PATH = path.join(__dirname, '../token.json');
const SCOPES = [
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.readonly'
];

const oAuth2Client = new google.auth.OAuth2(
  client_id,
  client_secret,
  'http://localhost:5000/auth/callback'
);

// Get auth URL
router.get('/url', (req, res) => {
  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent'
  });
  console.log('Generated auth URL');
  res.json({ url: authUrl });
});

// Handle callback and save token
router.get('/callback', async (req, res) => {
  const { code } = req.query;
  console.log('Callback received, code exists:', !!code);
  try {
    const { tokens } = await oAuth2Client.getToken(code);
    oAuth2Client.setCredentials(tokens);
    fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens));
    console.log('Token saved at:', TOKEN_PATH);
    res.redirect('http://localhost:5000?auth=success');
  } catch (err) {
    console.error('Callback error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

// Check auth status
router.get('/status', (req, res) => {
  const tokenExists = fs.existsSync(TOKEN_PATH);
  console.log('Auth status check:', tokenExists);
  res.json({ authenticated: tokenExists });
});

module.exports = router;