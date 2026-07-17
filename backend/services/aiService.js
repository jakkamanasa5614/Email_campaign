const Groq = require('groq-sdk');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

function getResumeText() {
  const resumePath = path.join(__dirname, '../uploads/resume.txt');
  if (fs.existsSync(resumePath)) {
    return fs.readFileSync(resumePath, 'utf8');
  }
  return null;
}

async function generateEmail(contact) {
  try {
    console.log('Generating email for:', contact.company);

    const resumeText = getResumeText();

    const defaultInfo = `
- Applicant Name: Jakka Manasa
- Applicant Email: manasamanu1775857@gmail.com
- LinkedIn: https://www.linkedin.com/in/jakka-manasa-385403281/
- Degree: B.Tech CSE 2026, HITAM Hyderabad
- Skills: React.js, Node.js, MongoDB, Python, LangChain, CrewAI, RAG pipelines, Multi-agent frameworks, AWS
- Key Project: AgriConnect (Flutter, Firebase, TFLite, IoT - AI plant disease detection for farmers)`;

    const applicantInfo = resumeText
      ? `Here is the applicant's resume:\n${resumeText.slice(0, 2000)}`
      : `Here are the applicant's details:\n${defaultInfo}`;

    const prompt = `You are a professional job application email writer.

${applicantInfo}

Target HR Details:
- HR Name: ${contact.name}
- Company: ${contact.company}
- Role: ${contact.role}

Write a short, professional cold email with this EXACT structure:
- Greeting: Dear ${contact.name},
- Empty line
- Para 1: One sentence intro about who you are and your degree
- Empty line
- Para 2: One sentence about your key skills relevant to the role
- Empty line
- Para 3: One sentence about your best project
- Empty line
- Para 4: One sentence expressing interest in ${contact.company}
- Empty line
- Call to action: One sentence asking for a meeting or call
- Empty line
- Regards,
- Jakka Manasa
- manasamanu1775857@gmail.com
- LinkedIn: https://www.linkedin.com/in/jakka-manasa-385403281/

Return ONLY a JSON object in this exact format with no extra text:
{
  "subject": "email subject here",
  "body": "email body here with \\n for new lines between paragraphs"
}`;

    const completion = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }]
    });

    const responseText = completion.choices[0].message.content;
    console.log('AI Response:', responseText);

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('AI did not return valid JSON');

    const { subject, body } = JSON.parse(jsonMatch[0]);
    console.log('Subject:', subject);
    return { subject, body };

  } catch (err) {
    console.error('AI Service Error:', err.message);
    throw err;
  }
}

module.exports = { generateEmail };