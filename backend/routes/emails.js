const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');
const { sendEmail, checkReplies } = require('../services/gmailService');
const { generateEmail } = require('../services/aiService');

// Generate AI email for a contact
router.post('/generate/:id', async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });

    const { subject, body } = await generateEmail(contact);
    res.json({ subject, body });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send email to a contact
router.post('/send/:id', async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });

    const { subject, body } = req.body;

    await sendEmail({
      to: contact.email,
      subject,
      body
    });

    contact.status = 'sent';
    contact.sentAt = new Date();
    contact.emailSubject = subject;
    contact.emailBody = body;
    await contact.save();

    res.json({ message: 'Email sent successfully', contact });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send follow-up email
router.post('/followup/:id', async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });

    const followupBody = `Dear ${contact.name},\n\nI hope you are doing well. I wanted to follow up on my previous email regarding the ${contact.role} position at ${contact.company}.\n\nI remain very interested in this opportunity and would love to connect.\n\nThank you,\nJakka Manasa\nmanasamanu1775857@gmail.com`;

    await sendEmail({
      to: contact.email,
      subject: `Follow-up: ${contact.emailSubject}`,
      body: followupBody
    });

    contact.status = 'followup';
    contact.followupSentAt = new Date();
    await contact.save();

    res.json({ message: 'Follow-up sent successfully', contact });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check Gmail for replies
router.get('/check-replies', async (req, res) => {
  try {
    const replies = await checkReplies();
    
    for (const reply of replies) {
      await Contact.findOneAndUpdate(
        { email: reply.from },
        { status: 'replied', repliedAt: new Date() }
      );
    }

    res.json({ message: `Found ${replies.length} replies`, replies });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;