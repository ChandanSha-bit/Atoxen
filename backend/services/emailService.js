const nodemailer = require('nodemailer');
const crypto     = require('crypto');

/* ── Create transporter ── */
function createTransporter() {
  // Use SMTP config from env, or fall back to Ethereal (test) if not configured
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host:   process.env.SMTP_HOST,
      port:   parseInt(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  // No SMTP configured — log emails to console in dev
  return null;
}

/* ── Generate a secure random token ── */
function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

/* ── Base email template ── */
function baseTemplate(title, content) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Inter, system-ui, sans-serif; background: #f8f9ff; margin: 0; padding: 20px; }
    .card { max-width: 520px; margin: 0 auto; background: #fff; border-radius: 12px;
            border: 1px solid #c3c7cd; overflow: hidden; }
    .header { background: #001624; padding: 24px 32px; }
    .logo { color: #fff; font-size: 20px; font-weight: 700; letter-spacing: 0.1em; }
    .logo span { color: #006c49; }
    .body { padding: 32px; }
    h2 { color: #001624; font-size: 22px; margin: 0 0 12px; }
    p { color: #42474c; font-size: 15px; line-height: 1.6; margin: 0 0 16px; }
    .btn { display: inline-block; background: #001624; color: #fff; text-decoration: none;
           padding: 12px 28px; border-radius: 8px; font-weight: 600; font-size: 14px; }
    .footer { padding: 20px 32px; border-top: 1px solid #e5eeff; }
    .footer p { font-size: 12px; color: #73777d; margin: 0; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="logo">ATOX<span>EN</span></div>
    </div>
    <div class="body">
      <h2>${title}</h2>
      ${content}
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} Atoxen Inc. · Pure Ingredients. Smarter Choices.</p>
      <p style="margin-top:4px">If you didn't request this, you can safely ignore this email.</p>
    </div>
  </div>
</body>
</html>`;
}

/* ── Send email (or log to console if no SMTP) ── */
async function sendEmail({ to, subject, html }) {
  const transporter = createTransporter();

  if (!transporter) {
    // Dev mode — print to console
    console.log('\n📧 [Email — Dev Mode]');
    console.log(`   To:      ${to}`);
    console.log(`   Subject: ${subject}`);
    console.log(`   (Configure SMTP_HOST/SMTP_USER/SMTP_PASS in .env to send real emails)\n`);
    return { messageId: 'dev-mode', preview: null };
  }

  const info = await transporter.sendMail({
    from:    process.env.EMAIL_FROM || '"Atoxen" <noreply@atoxen.ai>',
    to,
    subject,
    html,
  });

  console.log(`[Email] Sent to ${to}: ${info.messageId}`);
  return info;
}

/* ── Verification email ── */
async function sendVerificationEmail(user, token) {
  const url = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${token}`;
  const html = baseTemplate('Verify Your Email', `
    <p>Hi ${user.fullName},</p>
    <p>Welcome to Atoxen! Please verify your email address to activate your account.</p>
    <p style="margin: 24px 0">
      <a href="${url}" class="btn">Verify Email Address</a>
    </p>
    <p style="font-size:13px;color:#73777d">This link expires in 24 hours. If the button doesn't work, copy this URL:<br>
    <span style="word-break:break-all;color:#001624">${url}</span></p>
  `);

  return sendEmail({ to: user.email, subject: 'Verify your Atoxen account', html });
}

/* ── Password reset email ── */
async function sendPasswordResetEmail(user, token) {
  const url = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
  const html = baseTemplate('Reset Your Password', `
    <p>Hi ${user.fullName},</p>
    <p>We received a request to reset your Atoxen password. Click the button below to choose a new password.</p>
    <p style="margin: 24px 0">
      <a href="${url}" class="btn">Reset Password</a>
    </p>
    <p style="font-size:13px;color:#73777d">This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.</p>
  `);

  return sendEmail({ to: user.email, subject: 'Reset your Atoxen password', html });
}

module.exports = { generateToken, sendVerificationEmail, sendPasswordResetEmail };
