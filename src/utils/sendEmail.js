// src/utils/sendEmail.js
import { Resend } from 'resend';

const sendEmail = async (options) => {
  // 1. Lazy Initialization: Create the Resend instance ONLY when the function is called
  // This guarantees dotenv has already loaded the .env file!
  const resend = new Resend(process.env.RESEND_API_KEY);

  // 2. Safety check
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY is missing from .env file. Please check it.');
  }

  try {
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM,
      to: options.email,
      subject: options.subject,
      html: options.message,
    });

    if (error) {
      console.error('Resend Error:', error);
      throw new Error('Failed to send email');
    }

    console.log('✅ Email sent successfully via Resend!');
  } catch (error) {
    console.error('❌ Email Utility Error:', error.message);
    throw new Error('Email could not be sent');
  }
};

export default sendEmail;
