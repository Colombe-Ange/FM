# Maria Foundation 🌍

A modern, responsive, full-stack website designed for the Maria Foundation to facilitate localized support and aid for vulnerable refugee communities. 

## 🛠 Features Included
- **Beautiful Informational Pages**: Includes Home, About Us, Programs, and Contact sections featuring modern design aesthetics.
- **Donation Processing**: An interactive form for sending funds. Donations are securely recorded into a local backend registry JSON file.
- **Email Forwarding**: Real-time Node.js + Nodemailer integration that automatically shoots the contact form's messages to the foundation email (`mariafoundation43@gmail.com`). 
- **Admin Dashboard**: Secure, hidden web-based dashboard equipped with modern user-interface design and Token-based Express backend authentication for admins to review incoming donations and messages safely.

## 🚀 Setup Instructions
1. Setup a `.env` file in your main root directory (where `server.js` exists). Add these variables:
```
GMAIL_APP_PASSWORD=your_gmail_special_app_password
ADMIN_PASSWORD=Admin@123
```
Note: Since Gmail strictly disables direct SMTP connection due to safety protocols, you *must* generate a 16-character 'App Password' from your Google account settings to use the email feature smoothly.

2. Run `npm install` inside the project to load critical modules (`express`, `nodemailer`, `dotenv`).
3. To start using the website offline/local server mode, simply run:
```bash
npm start
```
4. Access `http://localhost:3000` via your web browser to browse the foundation site.
5. To explore the protected administrative tools and review inputs, browse `http://localhost:3000/admin.html` and use the password initialized in your `.env` space!
