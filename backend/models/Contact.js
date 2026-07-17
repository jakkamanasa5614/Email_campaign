const mongoose = require('mongoose');

const ContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  company: { type: String, required: true },
  email: { type: String, required: true },
  role: { type: String, default: 'Agentic AI Engineer' },
  status: {
    type: String,
    enum: ['pending', 'sent', 'replied', 'followup', 'bounced'],
    default: 'pending'
  },
  sentAt: { type: Date, default: null },
  repliedAt: { type: Date, default: null },
  followupSentAt: { type: Date, default: null },
  emailSubject: { type: String, default: '' },
  emailBody: { type: String, default: '' },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Contact', ContactSchema);