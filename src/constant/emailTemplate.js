// GlotSpeak "Ocean Trust" color theme
export const THEME = {
  primary: "#1565C0",
  primaryHover: "#0F4C92",
  accent: "#0D9488",
  accentSoft: "#E0F5F3",
  text: "#0F2A4A",
  muted: "#52667F",
  background: "#EEF6FC",
  surface: "#FFFFFF",
  border: "#D5E5F2",
  success: "#15803D",
  successSoft: "#E5F6EA",
  onPrimary: "#FFFFFF",
};

export const Verification_Email_Template = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8">
      <meta name="color-scheme" content="light">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Verify Your Email</title>
      <style>
          body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 0;
              background-color: ${THEME.background};
          }
          .container {
              max-width: 600px;
              margin: 30px auto;
              background: ${THEME.surface};
              border-radius: 8px;
              box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
              overflow: hidden;
              border: 1px solid ${THEME.border};
          }
          .header {
              background-color: ${THEME.primary};
              color: ${THEME.onPrimary};
              padding: 20px;
              text-align: center;
              font-size: 26px;
              font-weight: bold;
              border-bottom: 4px solid ${THEME.accent};
          }
          .content {
              padding: 25px;
              color: ${THEME.text};
              line-height: 1.8;
          }
          .verification-code {
              display: block;
              margin: 20px 0;
              font-size: 22px;
              color: ${THEME.primary};
              background: ${THEME.accentSoft};
              border: 1px dashed ${THEME.accent};
              padding: 10px;
              text-align: center;
              border-radius: 5px;
              font-weight: bold;
              letter-spacing: 2px;
              -webkit-user-select: all;
              user-select: all;
              cursor: pointer;
          }
          .hint {
              text-align: center;
              font-size: 12px;
              color: ${THEME.muted};
              margin: -10px 0 15px;
          }
          .expiry {
              background: ${THEME.accentSoft};
              border-left: 4px solid ${THEME.accent};
              border-radius: 5px;
              padding: 10px 15px;
              font-size: 14px;
          }
          .footer {
              background-color: ${THEME.background};
              padding: 15px;
              text-align: center;
              color: ${THEME.muted};
              font-size: 12px;
              border-top: 1px solid ${THEME.border};
          }
          p {
              margin: 0 0 15px;
          }
      </style>
  </head>
  <body>
      <div class="container">
          <div class="header">Verify Your Email</div>
          <div class="content">
              <p>Hello,</p>
              <p>Thank you for signing up! Please confirm your email address by entering the code below:</p>
              <span class="verification-code">{verificationCode}</span>
              <p class="hint">Tap or double-click the code to select it, then copy.</p>
              <p class="expiry">&#9201; This code will expire in <strong>10 minutes</strong>. Do not share it with anyone.</p>
              <p>If you did not create an account, no further action is required. If you have any questions, feel free to contact our support team.</p>
          </div>
          <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Your Company. All rights reserved.</p>
          </div>
      </div>
  </body>
  </html>
`;
export const Reset_Password_OTP_Template = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8">
      <meta name="color-scheme" content="light">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reset Your Password</title>
      <style>
          body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 0;
              background-color: ${THEME.background};
          }
          .container {
              max-width: 600px;
              margin: 30px auto;
              background: ${THEME.surface};
              border-radius: 8px;
              box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
              overflow: hidden;
              border: 1px solid ${THEME.border};
          }
          .header {
              background-color: ${THEME.primary};
              color: ${THEME.onPrimary};
              padding: 20px;
              text-align: center;
              font-size: 26px;
              font-weight: bold;
              border-bottom: 4px solid ${THEME.accent};
          }
          .content {
              padding: 25px;
              color: ${THEME.text};
              line-height: 1.8;
          }
          .verification-code {
              display: block;
              margin: 20px 0;
              font-size: 22px;
              color: ${THEME.primary};
              background: ${THEME.accentSoft};
              border: 1px dashed ${THEME.accent};
              padding: 10px;
              text-align: center;
              border-radius: 5px;
              font-weight: bold;
              letter-spacing: 2px;
              -webkit-user-select: all;
              user-select: all;
              cursor: pointer;
          }
          .hint {
              text-align: center;
              font-size: 12px;
              color: ${THEME.muted};
              margin: -10px 0 15px;
          }
          .expiry {
              background: ${THEME.accentSoft};
              border-left: 4px solid ${THEME.accent};
              border-radius: 5px;
              padding: 10px 15px;
              font-size: 14px;
          }
          .footer {
              background-color: ${THEME.background};
              padding: 15px;
              text-align: center;
              color: ${THEME.muted};
              font-size: 12px;
              border-top: 1px solid ${THEME.border};
          }
          p {
              margin: 0 0 15px;
          }
      </style>
  </head>
  <body>
      <div class="container">
          <div class="header">Reset Your Password</div>
          <div class="content">
              <p>Hello,</p>
              <p>We received a request to reset the password for your GlotSpeak account. Use the code below to continue:</p>
              <span class="verification-code">{verificationCode}</span>
              <p class="hint">Tap or double-click the code to select it, then copy.</p>
              <p class="expiry">&#9201; This code will expire in <strong>10 minutes</strong>. Do not share it with anyone.</p>
              <p>If you did not request a password reset, you can safely ignore this email. Your password will not change.</p>
              <p>Thank you,<br><strong>GlotSpeak</strong></p>
          </div>
          <div class="footer">
              <p>&copy; ${new Date().getFullYear()} GlotSpeak. All rights reserved.</p>
          </div>
      </div>
  </body>
  </html>
`;

export const SEND_EMAIL_LINK = (link) => `
  <!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8">
      <meta name="color-scheme" content="light">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reset Password</title>
      <style>
          body {
              font-family: Arial, sans-serif;
              background-color: ${THEME.background};
              color: ${THEME.text};
          }
          .email-container {
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: ${THEME.surface};
              border: 1px solid ${THEME.border};
              border-radius: 8px;
          }
          .email-header {
              text-align: center;
              margin-bottom: 20px;
          }
          .email-header h2 {
              color: ${THEME.primary};
              margin-bottom: 10px;
          }
          .email-body p {
              color: ${THEME.text};
          }
          .email-button {
              text-align: center;
              margin: 20px 0;
          }
          .email-button a {
              display: inline-block;
              padding: 12px 20px;
              font-size: 16px;
              color: ${THEME.onPrimary};
              background-color: ${THEME.primary};
              text-decoration: none;
              border-radius: 5px;
          }
          .email-footer {
              text-align: center;
              font-size: 12px;
              color: ${THEME.muted};
          }
          .email-footer a {
              color: ${THEME.primary};
          }
      </style>
  </head>
  <body>
      <div class="email-container">
          <div class="email-header">
              <h2>Password Reset Request</h2>
              <p>We're here to help you reset your password securely.</p>
          </div>
          <div class="email-body">
              <p>Hello,</p>
              <p>
                  We received a request to reset your password. To proceed, please click the button below. This link will expire in <strong>30 minutes</strong>.
              </p>
          </div>
          <div class="email-button">
              <a href="${link}" target="_blank">
                  Reset Your Password
              </a>
          </div>
          <div class="email-body">
              <p>If you did not request this, you can safely ignore this email.</p>
              <p>Thank you,<br><strong>Glot Speak</strong></p>
          </div>
          <hr>
          <div class="email-footer">
              <p>
                  If you are having trouble clicking the button, copy and paste the link below into your browser:<br>
                  <a href="${link}" target="_blank">${link}</a>
              </p>
          </div>
      </div>
  </body>
  </html>
`;





export const Welcome_Email_Template = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8">
      <meta name="color-scheme" content="light">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to Our Community</title>
      <style>
          body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 0;
              background-color: ${THEME.background};
              color: ${THEME.text};
          }
          .container {
              max-width: 600px;
              margin: 30px auto;
              background: ${THEME.surface};
              border-radius: 8px;
              box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
              overflow: hidden;
              border: 1px solid ${THEME.border};
          }
          .header {
              background-color: ${THEME.primary};
              color: ${THEME.onPrimary};
              padding: 20px;
              text-align: center;
              font-size: 26px;
              font-weight: bold;
              border-bottom: 4px solid ${THEME.accent};
          }
          .content {
              padding: 25px;
              line-height: 1.8;
          }
          .welcome-message {
              font-size: 18px;
              margin: 20px 0;
          }
          .success {
              background: ${THEME.successSoft};
              color: ${THEME.success};
              border-left: 4px solid ${THEME.success};
              border-radius: 5px;
              padding: 12px 15px;
          }
          .button {
              display: inline-block;
              padding: 12px 25px;
              margin: 20px 0;
              background-color: ${THEME.primary};
              color: ${THEME.onPrimary};
              text-decoration: none;
              border-radius: 5px;
              text-align: center;
              font-size: 16px;
              font-weight: bold;
              transition: background-color 0.3s;
          }
          .button:hover {
              background-color: ${THEME.primaryHover};
          }
          .footer {
              background-color: ${THEME.background};
              padding: 15px;
              text-align: center;
              color: ${THEME.muted};
              font-size: 12px;
              border-top: 1px solid ${THEME.border};
          }
          p {
              margin: 0 0 15px;
          }
      </style>
  </head>
  <body>
      <div class="container">
          <div class="header">Welcome to Our Community!</div>
          <div class="content">
              <p class="welcome-message">Hello {name},</p>
              <p class="success">Your registration was successful.</p>
              <p>We’re thrilled to have you join us, and we’re committed to providing you with the best experience possible.</p>
              <p>Here’s how you can get started:</p>
              <ul>
                  <li>Explore our features and customize your experience.</li>
                  <li>Stay informed by checking out our blog for the latest updates and tips.</li>
                  <li>Reach out to our support team if you have any questions or need assistance.</li>
              </ul>
              <a href="#" class="button">Get Started</a>
              <p>If you need any help, don’t hesitate to contact us. We’re here to support you every step of the way.</p>
          </div>
          <div class="footer">
              <p>&copy; ${new Date().getFullYear()} Your Company. All rights reserved.</p>
          </div>
      </div>
  </body>
  </html>
`;