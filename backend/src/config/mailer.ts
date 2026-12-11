import nodemailer from 'nodemailer';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

// Build Nodemailer Gmail transporter from .env credentials (returns null if not configured)
const createTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass || user === 'your-email@gmail.com') {
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });
};

// Send a single HTML email to a client and return status without throwing
export const sendEmail = async ({ to, subject, html }: SendEmailOptions): Promise<SendEmailResult> => {
  const transporter = createTransporter();

  if (!transporter) {
    return {
      success: false,
      error: 'Email credentials not configured. Set EMAIL_USER and EMAIL_PASS in .env file.'
    };
  }

  try {
    const info = await transporter.sendMail({
      from: `"Bahria Estate CRM" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });

    return { success: true, messageId: info.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown mailer error';
    console.error('Mailer Error:', message);
    return { success: false, error: message };
  }
};
