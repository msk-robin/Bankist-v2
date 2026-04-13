require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodeMailer = require('nodemailer');
const ejs = require('ejs');
const path = require('path');
const fs = require('fs');

// Pre-load logo path for CID attachment
const logoPath = path.join(__dirname, 'pub/img/logo.png');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('pub')); // Serve static frontend files

// In-memory authentication stores
const verificationCodes = new Map();
const rateLimits = new Map(); // Rate limits to block abuse loops

// configure email transporter
const transporter = nodeMailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    }
});

app.post('/api/request-code', async (req, res) => {
    const { email, firstName } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });

    // Simple Server-Side Rate Limiter (Max 3 reqs per hour)
    const now = Date.now();
    let rLimit = rateLimits.get(email) || { attempts: 0, lockExpiry: 0 };
    
    if (rLimit.attempts >= 3) {
        if (now < rLimit.lockExpiry) {
            return res.status(429).json({ error: 'Too many dispatches. Please wait an hour.' });
        } else {
            rLimit = { attempts: 0, lockExpiry: 0 }; // Reset constraint if hour has passed
        }
    }
    
    rLimit.attempts += 1;
    if (rLimit.attempts === 1) rLimit.lockExpiry = now + 3600000; // Lock duration 1HR
    rateLimits.set(email, rLimit);

    // Generate 6 digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    verificationCodes.set(email, {
        code,
        expiry: now + 1800000 // SECURE 30-MIN LIFESPAN
    });

    try {
        const htmlContent = await ejs.renderFile(path.join(__dirname, 'dynamic_emails', 'welcom_message.ejs'), {
            firstName: firstName || 'there',
            validationCode: code
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email, 
            subject: 'Bankist - Authentication Required',
            html: htmlContent,
            attachments: [{
                filename: 'logo.png',
                path: logoPath,
                cid: 'bankist-logo' // matches cid: in the HTML
            }]
        };

        transporter.sendMail(mailOptions, (err, info) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Failed to send email. Check credentials.' });
            }
            res.json({ success: true, message: 'Code sent!' });
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Failed to render template.' });
    }
});

app.post('/api/verify-code', (req, res) => {
    const { email, code } = req.body;
    const record = verificationCodes.get(email);

    if (!record) return res.status(400).json({ error: 'No active code requested for this email.' });
    if (Date.now() > record.expiry) {
        verificationCodes.delete(email); // Dump it from memory
        return res.status(400).json({ error: 'Code expired! Request a new one.' });
    }

    if (record.code === code) {
        verificationCodes.delete(email);
        return res.json({ success: true, message: 'Verified!' });
    } else {
        return res.status(400).json({ error: 'Invalid code provided.' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running securely on http://localhost:${PORT}`));