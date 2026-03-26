const nodemailer = require('nodemailer');

/**
 * Notification Service (Stubbed email + in-app notifications)
 */
class NotificationService {
  static transporter = null;

  static init() {
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        this.transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT) || 587,
          secure: false,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        });
        console.log('✅ Email service initialized');
      } catch (error) {
        console.warn('⚠️  Email service unavailable (stubbed):', error.message);
      }
    } else {
      console.warn('⚠️  Email service not configured (stubbed mode)');
    }
  }

  /**
   * Send email (stubbed - logs to console if SMTP not configured)
   */
  static async sendEmail(to, subject, html) {
    if (!this.transporter) {
      console.log(`📧 [STUB EMAIL] To: ${to} | Subject: ${subject}`);
      return { stubbed: true, to, subject };
    }

    try {
      const info = await this.transporter.sendMail({
        from: process.env.SMTP_FROM || 'SmartTutor AI <noreply@smarttutor.com>',
        to,
        subject,
        html
      });
      return { messageId: info.messageId };
    } catch (error) {
      console.error('Email send error:', error.message);
      return { error: error.message };
    }
  }

  /**
   * Add in-app notification to user
   */
  static async addNotification(user, message, type = 'info') {
    user.notifications.push({ message, type, read: false, createdAt: new Date() });
    if (user.notifications.length > 50) {
      user.notifications = user.notifications.slice(-50);
    }
    await user.save();
    return true;
  }

  /**
   * Send welcome email
   */
  static async sendWelcome(user) {
    const html = `
      <div style="font-family: 'Times New Roman', serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #6366f1;">Welcome to SmartTutor AI!</h1>
        <p>Hello ${user.name},</p>
        <p>Your account has been created successfully.</p>
        <p><strong>Your Unique ID:</strong> ${user.uniqueUserID}</p>
        <p>Use this ID along with your email to log in.</p>
        <p>Happy Learning! 🎓</p>
      </div>
    `;
    return this.sendEmail(user.email, 'Welcome to SmartTutor AI', html);
  }

  /**
   * Send enrollment confirmation
   */
  static async sendEnrollmentConfirmation(user, courseName) {
    const html = `
      <div style="font-family: 'Times New Roman', serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #6366f1;">Enrollment Confirmed!</h1>
        <p>Hello ${user.name},</p>
        <p>You have been successfully enrolled in <strong>${courseName}</strong>.</p>
        <p>Start learning now! 🚀</p>
      </div>
    `;
    return this.sendEmail(user.email, `Enrolled: ${courseName}`, html);
  }
}

module.exports = NotificationService;
