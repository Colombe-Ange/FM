const express = require('express');
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const nodemailer = require('nodemailer');

// Setup nodemailer transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'mariafoundation43@gmail.com',
        pass: process.env.GMAIL_APP_PASSWORD
    }
});

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (HTML, CSS, JS, images)
app.use(express.static(path.join(__dirname)));

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
}

// ===== ADMIN AUTHENTICATION =====
app.post('/api/login', (req, res) => {
    const { password } = req.body;
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

    if (password === adminPassword) {
        res.json({ success: true, token: 'admin-auth-token-xyz' });
    } else {
        res.status(401).json({ success: false, error: 'Invalid password.' });
    }
});

// Auth middleware for protected routes
const checkAuth = (req, res, next) => {
    const token = req.headers.authorization;
    if (token === 'Bearer admin-auth-token-xyz') {
        next();
    } else {
        res.status(403).json({ error: 'Unauthorized access.' });
    }
};

// ===== CONTACT FORM ENDPOINT =====
app.post('/api/contact', async (req, res) => {
    const { name, email, message } = req.body;

    // Validate required fields
    if (!name || !email || !message) {
        return res.status(400).json({
            success: false,
            error: 'All fields are required (name, email, message).'
        });
    }

    // Create contact entry
    const contactEntry = {
        id: Date.now(),
        name,
        email,
        message,
        submittedAt: new Date().toISOString()
    };

    // Read existing contacts or create new array
    const contactsFile = path.join(dataDir, 'contacts.json');
    let contacts = [];
    if (fs.existsSync(contactsFile)) {
        try {
            contacts = JSON.parse(fs.readFileSync(contactsFile, 'utf-8'));
        } catch (e) {
            contacts = [];
        }
    }

    // Add new contact and save
    contacts.push(contactEntry);
    fs.writeFileSync(contactsFile, JSON.stringify(contacts, null, 2));

    console.log(`New contact from: ${name} (${email})`);

    // Send notification email using Nodemailer
    if (process.env.GMAIL_APP_PASSWORD) {
        try {
            await transporter.sendMail({
                from: '"Maria Foundation" <mariafoundation43@gmail.com>',
                to: 'mariafoundation43@gmail.com',
                subject: `New Contact Message from ${name}`,
                text: `You have received a new message from the contact form.\n\nName: ${name}\nEmail: ${email}\nMessage:\n${message}\n\nSubmitted at: ${contactEntry.submittedAt}`,
                html: `<h3>New Contact Message</h3>
                       <p><strong>Name:</strong> ${name}</p>
                       <p><strong>Email:</strong> ${email}</p>
                       <p><strong>Message:</strong><br>${message.replace(/\n/g, '<br>')}</p>`
            });
            console.log('Notification email sent to admin.');
        } catch (error) {
            console.error('Failed to send notification email:', error);
        }
    } else {
        console.log('Skipped email notification: GMAIL_APP_PASSWORD not set in .env');
    }

    res.json({
        success: true,
        message: 'Thank you for contacting us! We will get back to you soon.'
    });
});

// ===== DONATION FORM ENDPOINT =====
app.post('/api/donate', (req, res) => {
    const { amount, frequency, paymentMethod } = req.body;

    // Validate required fields
    if (!amount || !frequency || !paymentMethod) {
        return res.status(400).json({
            success: false,
            error: 'Please select an amount, frequency, and payment method.'
        });
    }

    if (isNaN(amount) || Number(amount) <= 0) {
        return res.status(400).json({
            success: false,
            error: 'Please enter a valid donation amount.'
        });
    }

    // Create donation entry
    const donationEntry = {
        id: Date.now(),
        amount: Number(amount),
        frequency,
        paymentMethod,
        submittedAt: new Date().toISOString()
    };

    // Read existing donations or create new array
    const donationsFile = path.join(dataDir, 'donations.json');
    let donations = [];
    if (fs.existsSync(donationsFile)) {
        try {
            donations = JSON.parse(fs.readFileSync(donationsFile, 'utf-8'));
        } catch (e) {
            donations = [];
        }
    }

    // Add new donation and save
    donations.push(donationEntry);
    fs.writeFileSync(donationsFile, JSON.stringify(donations, null, 2));

    console.log(`New donation: $${amount} (${frequency}) via ${paymentMethod}`);

    res.json({
        success: true,
        message: `Thank you for your generous donation of $${amount}! Your support makes a difference.`
    });
});

// ===== VIEW SUBMISSIONS (for admin) =====
app.get('/api/contacts', checkAuth, (req, res) => {
    const contactsFile = path.join(dataDir, 'contacts.json');
    if (fs.existsSync(contactsFile)) {
        const contacts = JSON.parse(fs.readFileSync(contactsFile, 'utf-8'));
        res.json(contacts);
    } else {
        res.json([]);
    }
});

app.get('/api/donations', checkAuth, (req, res) => {
    const donationsFile = path.join(dataDir, 'donations.json');
    if (fs.existsSync(donationsFile)) {
        const donations = JSON.parse(fs.readFileSync(donationsFile, 'utf-8'));
        res.json(donations);
    } else {
        res.json([]);
    }
});

app.get('/api/readme', checkAuth, (req, res) => {
    const readmeFile = path.join(__dirname, 'README.md');
    if (fs.existsSync(readmeFile)) {
        res.type('text/plain').send(fs.readFileSync(readmeFile, 'utf-8'));
    } else {
        res.status(404).send('README not found');
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`\n  Maria Foundation Server is running!`);
    console.log(`  Open: http://localhost:${PORT}\n`);
});
