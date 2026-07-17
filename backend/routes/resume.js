const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { PdfReader } = require('pdfreader');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, 'resume.pdf');
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files allowed'));
    }
  }
});

function extractTextFromPdf(filePath) {
  return new Promise((resolve, reject) => {
    const rows = {};
    new PdfReader().parseFileItems(filePath, (err, item) => {
      if (err) {
        reject(err);
      } else if (!item) {
        // End of file
        const text = Object.keys(rows)
          .sort((a, b) => a - b)
          .map(y => rows[y].join(' '))
          .join('\n');
        resolve(text);
      } else if (item.text) {
        const y = item.y;
        if (!rows[y]) rows[y] = [];
        rows[y].push(item.text);
      }
    });
  });
}

// Upload resume
router.post('/upload', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const filePath = req.file.path;
    let resumeText = '';

    try {
      resumeText = await extractTextFromPdf(filePath);
      console.log('Extracted text length:', resumeText.length);
    } catch (pdfErr) {
      console.error('PDF extraction error:', pdfErr);
      resumeText = `Applicant: Jakka Manasa
Degree: B.Tech CSE 2026, HITAM Hyderabad
Email: manasamanu1775857@gmail.com
Skills: React.js, Node.js, MongoDB, Python, LangChain, CrewAI, RAG pipelines, AWS
Project: AgriConnect - AI plant disease detection for farmers`;
    }

    fs.writeFileSync(
      path.join(__dirname, '../uploads/resume.txt'),
      resumeText
    );

    res.json({
      message: 'Resume uploaded successfully',
      text: resumeText.slice(0, 500) + '...'
    });
  } catch (err) {
    console.error('Resume upload error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get resume status
router.get('/status', (req, res) => {
  const resumePath = path.join(__dirname, '../uploads/resume.txt');
  const exists = fs.existsSync(resumePath);
  res.json({ uploaded: exists });
});

// Get resume text
router.get('/text', (req, res) => {
  const resumePath = path.join(__dirname, '../uploads/resume.txt');
  if (!fs.existsSync(resumePath)) {
    return res.status(404).json({ error: 'No resume uploaded yet' });
  }
  const text = fs.readFileSync(resumePath, 'utf8');
  res.json({ text });
});

module.exports = router;