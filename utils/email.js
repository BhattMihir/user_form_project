const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Create transporter
  const transporter = nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // Define email options
  const mailOptions = {
    from: `User Form App <${process.env.EMAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html
  };

  // Send email
  await transporter.sendMail(mailOptions);
};

const sendOTPEmail = async (email, otp) => {
  const message = `
    <h2>Your OTP for Login</h2>
    <p>Your One-Time Password (OTP) is: <strong>${otp}</strong></p>
    <p>This OTP will expire in 10 minutes.</p>
    <p>If you didn't request this OTP, please ignore this email.</p>
  `;

  await sendEmail({
    email,
    subject: 'Your Login OTP',
    message: `Your OTP is: ${otp}`,
    html: message
  });
};

const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
  
  const message = `
    <h2>Password Reset Request</h2>
    <p>You requested a password reset. Click the link below to reset your password:</p>
    <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
    <p>This link will expire in 10 minutes.</p>
    <p>If you didn't request this password reset, please ignore this email.</p>
  `;

  await sendEmail({
    email,
    subject: 'Password Reset Request',
    message: `Reset your password: ${resetUrl}`,
    html: message
  });
};

module.exports = {
  sendEmail,
  sendOTPEmail,
  sendPasswordResetEmail
};
