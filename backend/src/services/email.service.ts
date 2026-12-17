import nodemailer from "nodemailer";
import { config } from "../config/index";
import { escapeHtml } from "../utils/htmlHelpers";
import {
  getBrandConfig,
  getTeamSignature,
  getContactEmail,
} from "../utils/brandConfig";
import logger from "../config/logger";
import User from "../models/User";

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  attachments?: Array<{
    filename: string;
    content?: Buffer | string;
    path?: string;
    contentType?: string;
  }>;
  notificationType?: 'marketing' | 'security' | 'bookingReminders' | 'eventUpdates' | 'essential';
}

export interface VerificationEmailOptions {
  to: string;
  firstName: string;
  otp: string;
}

export interface PasswordResetEmailOptions {
  to: string;
  firstName: string;
  resetOTP: string;
}

export interface OrderConfirmationEmailOptions {
  to: string;
  firstName: string;
  orderNumber: string;
  orderTotal: number;
  currency: string;
  isFreeEvent?: boolean;
  attachments?: EmailOptions["attachments"];
  items: Array<{
    eventTitle: string;
    quantity: number;
    price: number;
    date: Date;
    venueType?: string;
    eventType?: string;
    meetingLink?: string;
    meetingPassword?: string;
  }>;
}

export interface TicketEmailOptions {
  to: string;
  firstName: string;
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType?: string;
  }>;
  tickets: Array<{
    eventTitle: string;
    qrCode: string;
    ticketNumber: string;
    eventDate: Date;
    venue: string;
    venueType?: string;
    eventType?: string;
    meetingLink?: string;
    meetingPassword?: string;
  }>;
}

export interface VendorBookingNotificationOptions {
  to: string;
  vendorName: string;
  orderNumber: string;
  eventTitle: string;
  eventDate: Date;
  participantCount: number;
  orderTotal: number;
  currency: string;
  isFreeEvent?: boolean;
  participants: Array<{
    name: string;
    email?: string;
    phone?: string;
    age?: number;
    gender?: string;
    registrationData?: Array<{
      fieldLabel: string;
      fieldType: string;
      value: any;
    }>;
  }>;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  venueType?: string;
  eventType?: string;
  meetingLink?: string;
  meetingPassword?: string;
  role?: string; // e.g., 'Vendor' or 'Instructor'
}

export interface EmployeeWelcomeEmailOptions {
  to: string;
  firstName: string;
  lastName: string;
  employeeId: string;
  email: string;
  temporaryPassword: string;
  vendorName: string;
  role: string;
}

export interface ContactNotificationOptions {
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: Date;
}

export interface PartnershipNotificationOptions {
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  partnershipType: string;
  website?: string;
  message: string;
  submittedAt: Date;
  // Summer 2026 optional fields
  campaignType?: string;
  selectedPackage?: string;
  emirate?: string;
}

export interface PartnershipConfirmationOptions {
  name: string;
  email: string;
  partnershipType: string;
  // Summer 2026 optional fields
  campaignType?: string;
  selectedPackage?: string;
}

// Cancellation email interfaces
export interface CancellationConfirmationEmailOptions {
  to: string;
  firstName: string;
  orderNumber: string;
  refundAmount: number;
  nonRefundableAmount: number;
  // @deprecated legacy â€” only set on orders that predate service-fee removal;
  // the render path shows this row only when it is a positive number.
  serviceFee?: number;
  vat: number;
  currency: string;
  reason: string;
}

export interface EventCancellationEmailOptions {
  to: string;
  firstName: string;
  eventTitle: string;
  eventDate: Date;
  orderNumber: string;
  reason: string;
  refundAmount: number;
  nonRefundableAmount: number;
  currency: string;
  // @deprecated legacy â€” only set on orders that predate service-fee removal;
  // the render path shows this row only when it is a positive number.
  serviceFee?: number;
  vat: number;
}

export interface RefundProcessedEmailOptions {
  to: string;
  firstName: string;
  orderNumber: string;
  refundAmount: number;
  currency: string;
  refundTransactionId: string;
}

export interface RefundFailedEmailOptions {
  to: string;
  firstName: string;
  orderNumber: string;
  refundAmount: number;
  currency: string;
}

export interface RegistrationConfirmationEmailOptions {
  to: string;
  firstName: string;
  confirmationNumber: string;
  eventTitle: string;
  eventDate: Date;
  status: string; // "pending", "approved", "under_review"
  requiresPayment: boolean;
  amount?: number;
  currency?: string;
  requiresApproval: boolean;
  meetingLink?: string;
  meetingPassword?: string;
  venueType?: string;
  /** Booking attachments (e.g. PDF brochures) to forward to the registrant */
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType?: string;
  }>;
}

export interface RegistrationApprovalEmailOptions {
  to: string;
  firstName: string;
  confirmationNumber: string;
  eventTitle: string;
  eventDate: Date;
  status: "approved" | "rejected";
  remarks?: string;
  meetingLink?: string;
  meetingPassword?: string;
  venueType?: string;
}

export interface CompetitionSubmissionEmailOptions {
  to: string;
  studentName: string;
  parentName: string;
  refNo: string;
  artworkTitle: string;
  competitionName?: string;
  competitionBadge?: string;
}

export interface ReelRegistrationEmailOptions {
  to: string;
  studentName: string;
  parentName: string;
  refNo: string;
  grade: string;
  category: string;
  country: string;
  reelTitle?: string;
  submissionUrl?: string;
  competitionName?: string;
  competitionBadge?: string;
  attachments?: Array<{
    filename: string;
    content?: Buffer | string;
    path?: string;
    contentType?: string;
  }>;
}

export interface GCCRegistrationEmailOptions {
  to: string;
  studentName: string;
  parentName: string;
  refNo: string;
  grade: string;
  category: string;
  country: string;
  storyTitle?: string;
  submissionUrl?: string;
  competitionName?: string;
  competitionBadge?: string;
  attachments?: Array<{
    filename: string;
    content?: Buffer | string;
    path?: string;
    contentType?: string;
  }>;
}

export interface NationalDayRegistrationEmailOptions {
  to: string;
  studentName: string;
  parentName: string;
  refNo: string;
  grade: string;
  category: string;
  isLittleArtist: boolean;
  templateDownloadUrl?: string;
  submissionUrl?: string;
  competitionName?: string;
  competitionBadge?: string;
  attachments?: Array<{
    filename: string;
    content?: Buffer | string;
    path?: string;
    contentType?: string;
  }>;
}

export interface CompetitionSubmissionReminderOptions {
  to: string;
  studentName: string;
  parentName: string;
  refNo: string;
  grade?: string;
  category?: string;
  competitionType: "national-day" | "young-voices-gcc" | "gcc-reel-challenge";
  competitionName?: string;
  competitionBadge?: string;
  submissionDeadline?: string;
  submissionUrl?: string;
  templateDownloadUrl?: string;
  isLittleArtist?: boolean;
}

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = this.buildTransporter({
      host: config.email.host,
      port: config.email.port,
      username: config.email.username,
      password: config.email.password,
    });
  }

  private buildTransporter(cfg: {
    host: string;
    port: number;
    username: string;
    password: string;
  }): nodemailer.Transporter {
    return nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      auth: {
        user: cfg.username,
        pass: cfg.password,
      },
      // Hostinger SMTP sometimes needs this
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  /**
   * Reload transporter using saved DB settings.
   * Called by admin after updating email settings.
   */
  reloadTransporter(smtpSettings: {
    smtpHost: string;
    smtpPort: number;
    smtpUser: string;
    smtpPassword: string;
  }) {
    // Only reload if password is actually set (not masked)
    if (smtpSettings.smtpPassword && !smtpSettings.smtpPassword.includes("*")) {
      this.transporter = this.buildTransporter({
        host: smtpSettings.smtpHost,
        port: smtpSettings.smtpPort,
        username: smtpSettings.smtpUser,
        password: smtpSettings.smtpPassword,
      });
      logger.info("[EmailService] Transporter reloaded from DB settings");
    }
  }

  /**
   * Get brand configuration
   */
  private getBrand() {
    return getBrandConfig();
  }

  /**
   * Send a generic email
   */
  async sendEmail(options: EmailOptions): Promise<string> {
    try {
      // Check notification preferences for non-essential emails
      if (options.notificationType && options.notificationType !== 'essential') {
        const toList = Array.isArray(options.to) ? options.to : [options.to];
        for (const email of toList) {
          const user = await User.findOne({ email });
          if (user && user.preferences?.notifications) {
            // Check global email setting first
            if (user.preferences.notifications.email === false) {
              logger.info(`[EmailService] User ${email} opted out of all non-essential emails.`);
              return "opted-out";
            }
            // Check specific notification type
            const prefKey = options.notificationType;
            if ((user.preferences.notifications as any)[prefKey] === false) {
               logger.info(`[EmailService] User ${email} opted out of ${prefKey} emails.`);
               return "opted-out";
            }
          }
        }
      }

      const fromAddress = `"${config.email.fromName}" <${config.email.from}>`;
      const mailOptions = {
        from: fromAddress,
        to: Array.isArray(options.to) ? options.to.join(", ") : options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
        attachments: options.attachments,
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(
        `[EmailService] Sent to ${mailOptions.to} | messageId: ${info.messageId}`,
      );
      const etherealUrl = nodemailer.getTestMessageUrl(info);
      if (etherealUrl) {
        logger.info(`[EmailService] âœ‰ï¸ View Ethereal email preview: ${etherealUrl}`);
      }
      return info.messageId || "";
    } catch (error: any) {
      // Inline the message: winston spreads a string meta arg into {"0":"M",...}
      logger.error(
        `[EmailService] Failed to send email: ${error?.message || error}`,
      );

      // Dev only: retry through an Ethereal test inbox when one is configured
      const etherealUser = process.env.ETHEREAL_USERNAME;
      const etherealPass = process.env.ETHEREAL_PASSWORD;
      if (config.nodeEnv !== "production") {
        if (etherealUser && etherealPass) try {
          const etherealTransporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            auth: { user: etherealUser, pass: etherealPass },
          });
          const info = await etherealTransporter.sendMail({
            from: `"Kidrove" <${etherealUser}>`,
            to: Array.isArray(options.to) ? options.to.join(", ") : options.to,
            subject: options.subject,
            html: options.html,
            text: options.text,
            attachments: options.attachments,
          });
          const testUrl = nodemailer.getTestMessageUrl(info);
          logger.info(`[EmailService] âœ… Email delivered via dev fallback (Ethereal). Preview URL: ${testUrl}`);
          return info.messageId;
        } catch (etherealErr) {
          logger.warn(`[EmailService] Dev fallback transport also failed: ${(etherealErr as Error)?.message || etherealErr}`);
        }

        const devMessageId = `dev-email-${Date.now()}`;
        logger.warn(
          `[EmailService] DEV fallback active. Email not delivered, returning mock messageId: ${devMessageId}`,
        );
        return devMessageId;
      }

      throw new Error(
        `Failed to send email: ${error?.message || "unknown error"}`,
      );
    }
  }

  /**
   * Send email verification OTP
   */
  async sendVerificationEmail(
    options: VerificationEmailOptions,
  ): Promise<void> {
    const brand = this.getBrand();
    logger.info(brand);

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Email - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .otp-code { display: inline-block; background: #007bff; color: white; padding: 20px 30px; font-size: 36px; font-weight: bold; letter-spacing: 12px; border-radius: 8px; margin: 20px 0; font-family: 'Courier New', monospace; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to ${brand.appName}!</h1>
          </div>
          <div class="content">
            <h2>Hi ${options.firstName}!</h2>
            <p>Thank you for registering with ${brand.appNameFull}, your premier event management platform.</p>
            <p>To complete your registration and start discovering amazing events, please verify your email address using the OTP code below:</p>
            <div style="text-align: center;">
              <div class="otp-code">${options.otp}</div>
            </div>
            <div class="warning">
              <strong>âš ï¸ Important:</strong>
              <ul>
                <li>This OTP will expire in 10 minutes</li>
                <li>Do not share this code with anyone</li>
                <li>Enter this code exactly as shown above</li>
              </ul>
            </div>
            <p>If you didn't create an account with ${brand.appName}, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>Best regards,<br>${getTeamSignature()}</p>
            <p><small>This is an automated email. Please do not reply to this message.</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      Hi ${options.firstName}!

      Thank you for registering with ${brand.appNameFull}. To complete your registration, please verify your email address using the OTP code below:

      OTP Code: ${options.otp}

      This OTP will expire in 10 minutes. Do not share this code with anyone.

      If you didn't create an account with ${brand.appName}, please ignore this email.

      Best regards,
      ${getTeamSignature()}
    `;

    await this.sendEmail({
      to: options.to,
      subject: `Email Verification OTP - ${brand.appName}`,
      html,
      text,
    });
  }

  /**
   * Send password reset email with OTP
   */
  async sendPasswordResetEmail(
    options: PasswordResetEmailOptions,
  ): Promise<void> {
    const brand = this.getBrand();

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .otp-box { background: white; border: 2px dashed #667eea; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0; }
          .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 8px; font-family: 'Courier New', monospace; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="content">
            <h2>Hi ${options.firstName}!</h2>
            <p>We received a request to reset the password for your ${brand.appName} account.</p>
            <p>If you made this request, use the following verification code to reset your password:</p>
            <div class="otp-box">
              <p style="margin: 0; color: #666; font-size: 14px;">Your verification code is:</p>
              <div class="otp-code">${options.resetOTP}</div>
              <p style="margin: 10px 0 0 0; color: #666; font-size: 12px;">This code will expire in 10 minutes</p>
            </div>
            <div class="warning">
              <strong>âš ï¸ Important:</strong>
              <ul>
                <li>This verification code will expire in 10 minutes</li>
                <li>For security reasons, this code can only be used once</li>
                <li>Never share this code with anyone</li>
                <li>If you didn't request this password reset, please ignore this email</li>
              </ul>
            </div>
            <p>If you continue to have problems or didn't request this reset, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>Best regards,<br>${getTeamSignature()}</p>
            <p><small>This is an automated email. Please do not reply to this message.</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      Hi ${options.firstName}!

      We received a request to reset the password for your ${brand.appName} account.

      If you made this request, use the following verification code to reset your password:

      ${options.resetOTP}

      This verification code will expire in 10 minutes and can only be used once.
      Never share this code with anyone.

      If you didn't request this password reset, please ignore this email.

      Best regards,
      ${getTeamSignature()}
    `;

    await this.sendEmail({
      to: options.to,
      subject: `Reset Your Password - ${brand.appName}`,
      html,
      text,
    });
  }

  /**
   * Send order confirmation email
   */
  async sendOrderConfirmationEmail(
    options: OrderConfirmationEmailOptions,
  ): Promise<void> {
    const brand = this.getBrand();

    const itemsHtml = options.items
      .map(
        (item) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #eee;">${item.eventTitle}
          ${item.eventType ? `<br><span style="font-size:11px;color:#888;">${item.eventType}</span>` : ""}
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;">
          ${options.isFreeEvent ? '<span style="color:#10b981;font-weight:bold;">FREE</span>' : `${options.currency} ${item.price.toFixed(2)}`}
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;">${new Date(item.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
      </tr>
    `,
      )
      .join("");

    const onlineItems = options.items.filter(
      (i) => i.venueType === "Online" && i.meetingLink,
    );
    const onlineSectionHtml =
      onlineItems.length > 0
        ? `
      <div style="margin:24px 0;padding:20px;background:#eff6ff;border-radius:10px;border-left:4px solid #3b82f6;">
        <h3 style="margin:0 0 14px;color:#1d4ed8;font-size:16px;">ðŸŽ¥ Online Meeting Details</h3>
        ${onlineItems
          .map(
            (item) => `
          <div style="background:white;border-radius:8px;padding:16px;margin-bottom:12px;">
            <p style="margin:0 0 8px;font-weight:600;color:#1e293b;">${item.eventTitle}</p>
            <table style="width:100%;font-size:14px;">
              <tr><td style="padding:4px 0;color:#64748b;width:120px;">Meeting Link:</td>
                  <td><a href="${item.meetingLink}" style="color:#3b82f6;word-break:break-all;">${item.meetingLink}</a></td></tr>
              ${
                item.meetingPassword
                  ? `<tr><td style="padding:4px 0;color:#64748b;">Password:</td>
                  <td><code style="background:#f1f5f9;padding:2px 8px;border-radius:4px;font-size:15px;font-weight:bold;color:#1e293b;">${item.meetingPassword}</code></td></tr>`
                  : ""
              }
            </table>
            <div style="margin-top:14px;">
              <a href="${item.meetingLink}" style="display:inline-block;padding:10px 22px;background:#3b82f6;color:white;text-decoration:none;border-radius:6px;font-weight:600;font-size:14px;">
                Join Meeting
              </a>
            </div>
          </div>
        `,
          )
          .join("")}
        <p style="margin:12px 0 0;font-size:13px;color:#475569;">ðŸ’¡ Join 5â€“10 minutes early to test your connection.</p>
      </div>
    `
        : "";

    const html = `
      <!DOCTYPE html>
      <html><head>
        <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
        <title>${options.isFreeEvent ? "Registration Confirmed" : "Order Confirmed"} â€” ${brand.appName}</title>
      </head>
      <body style="font-family:Arial,sans-serif;line-height:1.6;color:#1e293b;background:#f8fafc;margin:0;padding:0;">
        <div style="max-width:600px;margin:0 auto;padding:24px;">

          <div style="background:linear-gradient(135deg,#10b981 0%,#059669 100%);color:white;padding:28px 24px;text-align:center;border-radius:12px 12px 0 0;">
            <h1 style="margin:0;font-size:26px;">ðŸŽ‰ ${options.isFreeEvent ? "Registration Confirmed!" : "Booking Confirmed!"}</h1>
            <p style="margin:8px 0 0;opacity:0.9;font-size:15px;">${brand.appName}</p>
          </div>

          <div style="background:white;padding:28px 24px;border-radius:0 0 12px 12px;box-shadow:0 2px 8px rgba(0,0,0,0.06);">
            <p style="font-size:17px;">Hi <strong>${options.firstName}</strong>!</p>
            <p>${
              options.isFreeEvent
                ? "Your free registration has been confirmed. See you at the event!"
                : "Thank you for your booking! Your registration has been successfully processed."
            }</p>

            <div style="background:#f8fafc;border-radius:8px;padding:20px;margin:20px 0;border:1px solid #e2e8f0;">
              <p style="margin:0 0 8px;font-weight:700;font-size:15px;color:#10b981;">Order #${options.orderNumber}</p>
              <table style="width:100%;border-collapse:collapse;">
                <thead>
                  <tr style="background:#f1f5f9;">
                    <th style="padding:10px;text-align:left;font-size:13px;color:#64748b;">Event</th>
                    <th style="padding:10px;text-align:center;font-size:13px;color:#64748b;">Qty</th>
                    <th style="padding:10px;text-align:right;font-size:13px;color:#64748b;">Price</th>
                    <th style="padding:10px;text-align:center;font-size:13px;color:#64748b;">Date</th>
                  </tr>
                </thead>
                <tbody>${itemsHtml}</tbody>
              </table>
              <div style="margin-top:16px;padding:14px;background:${options.isFreeEvent ? "#ecfdf5" : "#10b981"};color:${options.isFreeEvent ? "#059669" : "white"};text-align:center;border-radius:6px;font-size:18px;font-weight:bold;">
                ${options.isFreeEvent ? "Free Registration" : `Total: ${options.currency} ${options.orderTotal.toFixed(2)}`}
              </div>
            </div>

            ${onlineSectionHtml}

            <div style="background:#f0fdf4;border-radius:8px;padding:16px;margin:20px 0;">
              <p style="margin:0 0 8px;font-weight:600;color:#166534;">ðŸ“Œ What's Next</p>
              <ul style="margin:0;padding-left:20px;color:#15803d;">
                ${options.isFreeEvent ? "" : "<li>Your e-tickets will arrive in a separate email shortly</li>"}
                <li>Each ticket has a unique QR code â€” keep it ready at entry</li>
                ${onlineItems.length === 0 ? "<li>Arrive 15 minutes early with a valid ID</li>" : "<li>Test your device / internet connection before joining</li>"}
                <li>Questions? Reply to this email or contact our support team</li>
              </ul>
            </div>
          </div>

          <div style="text-align:center;margin-top:20px;color:#94a3b8;font-size:13px;">
            <p>${getTeamSignature()} | ${brand.appName}</p>
            <p>Order #${options.orderNumber}</p>
          </div>
        </div>
      </body></html>
    `;

    await this.sendEmail({
      to: options.to,
      subject: `${options.isFreeEvent ? "Registration" : "Booking"} Confirmed â€” ${options.orderNumber}`,
      html,
      attachments: options.attachments,
    });
  }

  /**
   * Send tickets email with event-type-specific content and meeting details
   */
  async sendTicketsEmail(options: TicketEmailOptions): Promise<void> {
    const brand = this.getBrand();

    const getEventTypeLabel = (type?: string): string => {
      const labels: Record<string, string> = {
        workshop: "Workshop",
        course: "Course",
        seminar: "Seminar",
        conference: "Conference",
        concert: "Concert",
        sports: "Sports Event",
        exhibition: "Exhibition",
        networking: "Networking Event",
        festival: "Festival",
        webinar: "Webinar",
        bootcamp: "Camp",
        retreat: "Retreat",
      };
      return type ? labels[type.toLowerCase()] || type : "Event";
    };

    const ticketsHtml = options.tickets
      .map((ticket) => {
        const isOnline = ticket.venueType === "Online";
        const meetingSection =
          isOnline && ticket.meetingLink
            ? `
        <div style="margin:16px 0;padding:16px;background:#eff6ff;border-radius:8px;border-left:4px solid #3b82f6;">
          <p style="margin:0 0 10px;font-weight:700;color:#1d4ed8;font-size:14px;">ðŸŽ¥ Online Meeting Details</p>
          <table style="width:100%;font-size:13px;border-collapse:collapse;">
            <tr>
              <td style="padding:4px 0;color:#64748b;width:110px;vertical-align:top;">Meeting Link:</td>
              <td><a href="${ticket.meetingLink}" style="color:#3b82f6;word-break:break-all;">${ticket.meetingLink}</a></td>
            </tr>
            ${
              ticket.meetingPassword
                ? `<tr>
              <td style="padding:4px 0;color:#64748b;vertical-align:top;">Password:</td>
              <td><code style="background:#f1f5f9;padding:2px 8px;border-radius:4px;font-size:14px;font-weight:bold;color:#1e293b;">${ticket.meetingPassword}</code></td>
            </tr>`
                : ""
            }
          </table>
          <div style="margin-top:12px;">
            <a href="${ticket.meetingLink}" style="display:inline-block;padding:9px 20px;background:#3b82f6;color:white;text-decoration:none;border-radius:6px;font-weight:600;font-size:13px;">Join Meeting</a>
          </div>
        </div>
      `
            : "";

        return `
        <div style="border:2px solid #e2e8f0;border-radius:10px;padding:20px;margin:16px 0;background:white;box-shadow:0 1px 4px rgba(0,0,0,0.06);">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;">
            <div>
              <h3 style="margin:0 0 4px;color:#1e293b;font-size:16px;">${ticket.eventTitle}</h3>
              ${ticket.eventType ? `<span style="display:inline-block;background:#f1f5f9;color:#475569;font-size:11px;font-weight:600;padding:2px 8px;border-radius:12px;text-transform:uppercase;letter-spacing:0.5px;">${getEventTypeLabel(ticket.eventType)}</span>` : ""}
            </div>
            <span style="background:${isOnline ? "#dbeafe" : "#dcfce7"};color:${isOnline ? "#1d4ed8" : "#166534"};font-size:11px;font-weight:600;padding:3px 10px;border-radius:12px;">${isOnline ? "Online" : "In-Person"}</span>
          </div>

          <table style="width:100%;font-size:13px;color:#475569;margin-bottom:12px;">
            <tr>
              <td style="padding:5px 0;width:120px;font-weight:600;color:#1e293b;">Ticket #:</td>
              <td style="font-family:monospace;font-size:12px;">${ticket.ticketNumber}</td>
            </tr>
            <tr>
              <td style="padding:5px 0;font-weight:600;color:#1e293b;">Date:</td>
              <td>${new Date(ticket.eventDate).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</td>
            </tr>
            <tr>
              <td style="padding:5px 0;font-weight:600;color:#1e293b;">${isOnline ? "Platform:" : "Venue:"}</td>
              <td>${isOnline ? "Online (see meeting details below)" : ticket.venue}</td>
            </tr>
          </table>

          ${meetingSection}

          <div style="text-align:center;margin-top:16px;padding-top:16px;border-top:1px dashed #e2e8f0;">
            <img src="${ticket.qrCode}" alt="QR Code" style="max-width:160px;height:auto;border-radius:8px;">
            <p style="margin:8px 0 0;font-size:12px;color:#94a3b8;">${isOnline ? "Show QR code if requested for verification" : "Show this QR code at the venue entrance"}</p>
          </div>
        </div>
      `;
      })
      .join("");

    const hasOnlineTickets = options.tickets.some(
      (t) => t.venueType === "Online",
    );
    const hasOfflineTickets = options.tickets.some(
      (t) => t.venueType !== "Online",
    );

    const html = `
      <!DOCTYPE html>
      <html><head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width,initial-scale=1.0">
        <title>${hasOnlineTickets && !hasOfflineTickets ? `Booking Confirmed â€” ${brand.appName}` : `Your Tickets â€” ${brand.appName}`}</title>
      </head>
      <body style="font-family:Arial,sans-serif;line-height:1.6;color:#1e293b;background:#f8fafc;margin:0;padding:0;">
        <div style="max-width:600px;margin:0 auto;padding:24px;">

          <div style="background:linear-gradient(135deg,#0284c7 0%,#4f46e5 100%);color:white;padding:28px 24px;text-align:center;border-radius:12px 12px 0 0;">
            <h1 style="margin:0;font-size:26px;">${hasOnlineTickets && !hasOfflineTickets ? "âœ… Booking Confirmed!" : "ðŸŽ« Your Tickets Are Ready!"}</h1>
            <p style="margin:8px 0 0;opacity:0.9;font-size:15px;">${brand.appName}</p>
          </div>

          <div style="background:white;padding:32px 26px;border-radius:0 0 14px 14px;box-shadow:0 4px 16px rgba(15,23,42,0.06);">
            <p style="font-size:18px;margin:0 0 12px 0;color:#0f172a;">Hi <strong>${options.firstName}</strong>!</p>
            <p style="font-size:16px;line-height:1.65;color:#334155;margin:0 0 22px 0;">${hasOnlineTickets && !hasOfflineTickets ? "Your online session booking is confirmed! Our team will contact you shortly with your joining details and session link." : "Your tickets are confirmed and ready to use. Find all your ticket details below."}</p>

            ${ticketsHtml}

            <div style="background:#f0fdf4;border-radius:8px;padding:18px;margin:20px 0;">
              <p style="margin:0 0 10px;font-weight:700;color:#166534;font-size:15px;">ðŸ“‹ Important Information</p>
              <ul style="margin:0;padding-left:20px;color:#15803d;font-size:14px;">
                ${hasOnlineTickets && !hasOfflineTickets
                  ? `<li>Our team will contact you shortly with your session link and joining details</li>
                     <li>Test your device and internet connection before joining</li>
                     <li>Contact support if you need to reschedule or have any questions</li>`
                  : `<li>Save this email â€” it contains your entry tickets</li>
                     ${hasOfflineTickets ? "<li>Arrive 15 minutes early with valid ID</li>" : ""}
                     ${hasOnlineTickets ? "<li>Test your device and internet connection before joining</li>" : ""}
                     <li>Each QR code is unique â€” do not share or duplicate</li>
                     <li>Contact support if you need to transfer or cancel</li>`}
              </ul>
            </div>
          </div>

          <div style="text-align:center;margin-top:20px;color:#94a3b8;font-size:13px;">
            <p>${getTeamSignature()} | ${brand.appName}</p>
          </div>
        </div>
      </body></html>
    `;

    await this.sendEmail({
      to: options.to,
      subject: hasOnlineTickets && !hasOfflineTickets
        ? `Booking Confirmed â€” ${brand.appName}`
        : `Your Tickets â€” ${brand.appName}`,
      html,
      attachments: options.attachments,
    });
  }

  /**
   * Send vendor booking notification email
   */
  async sendVendorBookingNotificationEmail(
    options: VendorBookingNotificationOptions,
  ): Promise<void> {
    const brand = this.getBrand();
    // Format participant information
    const participantsHtml = options.participants
      .map((participant, index) => {
        // Build registration data section if available
        let registrationDataHtml = "";
        if (
          participant.registrationData &&
          participant.registrationData.length > 0
        ) {
          const fieldRows = participant.registrationData
            .map((field) => {
              // Format value based on type
              let displayValue = field.value;
              if (Array.isArray(field.value)) {
                displayValue = field.value.join(", ");
              } else if (field.fieldType === "checkbox") {
                displayValue = field.value ? "Yes" : "No";
              } else if (field.fieldType === "date" && field.value) {
                displayValue = new Date(field.value).toLocaleDateString();
              }

              return `
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 500;">${field.fieldLabel}</td>
              <td style="padding: 8px; border-bottom: 1px solid #eee;">${displayValue || "N/A"}</td>
            </tr>
          `;
            })
            .join("");

          registrationDataHtml = `
          <div style="margin-top: 15px; background: #f8f9fa; padding: 15px; border-radius: 5px;">
            <h4 style="margin-top: 0; color: #495057; font-size: 14px;">Additional Registration Details</h4>
            <table style="width: 100%; font-size: 13px;">
              ${fieldRows}
            </table>
          </div>
        `;
        }

        return `
        <div style="border: 2px solid #e9ecef; border-radius: 8px; padding: 20px; margin: 15px 0; background: white;">
          <h3 style="margin-top: 0; color: #007bff; font-size: 16px;">Participant ${index + 1}: ${participant.name}</h3>
          <table style="width: 100%; margin-top: 10px; font-size: 14px;">
            ${
              participant.email
                ? `
              <tr>
                <td style="padding: 8px; font-weight: 500; width: 30%;">Email:</td>
                <td style="padding: 8px;">${participant.email}</td>
              </tr>
            `
                : ""
            }
            ${
              participant.phone
                ? `
              <tr>
                <td style="padding: 8px; font-weight: 500;">Phone:</td>
                <td style="padding: 8px;">${participant.phone}</td>
              </tr>
            `
                : ""
            }
            ${
              participant.age
                ? `
              <tr>
                <td style="padding: 8px; font-weight: 500;">Age:</td>
                <td style="padding: 8px;">${participant.age}</td>
              </tr>
            `
                : ""
            }
            ${
              participant.gender
                ? `
              <tr>
                <td style="padding: 8px; font-weight: 500;">Gender:</td>
                <td style="padding: 8px; text-transform: capitalize;">${participant.gender}</td>
              </tr>
            `
                : ""
            }
          </table>
          ${registrationDataHtml}
        </div>
      `;
      })
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Booking Received - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 700px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; padding: 25px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .booking-summary { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #6366f1; }
          .customer-info { background: #e0e7ff; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
          .btn { display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>ðŸŽ‰ New Booking Received!</h1>
          </div>
          <div class="content">
            <h2>Hi ${options.vendorName}!</h2>
            <p>Great news! You've received a new booking for your event.</p>

            <div class="booking-summary">
              <h3 style="margin-top: 0; color: #6366f1;">Booking Summary</h3>
              <table style="width: 100%; font-size: 14px;">
                <tr>
                  <td style="padding: 8px; font-weight: 500; width: 30%;">Order Number:</td>
                  <td style="padding: 8px;"><strong>${options.orderNumber}</strong></td>
                </tr>
                <tr>
                  <td style="padding: 8px; font-weight: 500;">Event:</td>
                  <td style="padding: 8px;">${options.eventTitle}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; font-weight: 500;">Event Date:</td>
                  <td style="padding: 8px;">${options.eventDate.toLocaleDateString()} at ${options.eventDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; font-weight: 500;">Participants:</td>
                  <td style="padding: 8px;"><strong>${options.participantCount}</strong></td>
                </tr>
                ${
                  options.eventType
                    ? `<tr>
                  <td style="padding: 8px; font-weight: 500; width: 30%;">Event Type:</td>
                  <td style="padding: 8px; text-transform: capitalize;">${options.eventType}</td>
                </tr>`
                    : ""
                }
                <tr>
                  <td style="padding: 8px; font-weight: 500;">Total Amount:</td>
                  <td style="padding: 8px;">
                    ${
                      options.isFreeEvent
                        ? '<strong style="color: #10b981; font-size: 16px;">Free Registration</strong>'
                        : `<strong style="color: #10b981; font-size: 18px;">${options.currency} ${options.orderTotal.toFixed(2)}</strong>`
                    }
                  </td>
                </tr>
              </table>
            </div>

            ${
              options.venueType === "Online" && options.meetingLink
                ? `
              <div style="margin: 20px 0; padding: 16px; background: #eff6ff; border-radius: 8px; border-left: 4px solid #3b82f6;">
                <h4 style="margin: 0 0 12px 0; color: #1d4ed8; font-size: 15px;">ðŸŽ¥ Online Event Details</h4>
                <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 5px 0; color: #64748b; width: 130px; vertical-align: top;">Meeting Link:</td>
                    <td><a href="${options.meetingLink}" style="color: #3b82f6; word-break: break-all;">${options.meetingLink}</a></td>
                  </tr>
                  ${
                    options.meetingPassword
                      ? `<tr>
                    <td style="padding: 5px 0; color: #64748b; vertical-align: top;">Password:</td>
                    <td><code style="background: #f1f5f9; padding: 2px 8px; border-radius: 4px; font-weight: bold; color: #1e293b;">${options.meetingPassword}</code></td>
                  </tr>`
                      : ""
                  }
                </table>
                <p style="margin: 10px 0 0; font-size: 12px; color: #64748b;">
                  This meeting info has been shared with participants in their confirmation emails.
                </p>
              </div>
            `
                : ""
            }

            <div class="customer-info">
              <h3 style="margin-top: 0; color: #4338ca; font-size: 16px;">Customer Information</h3>
              <p style="margin: 5px 0;"><strong>Name:</strong> ${options.customerName}</p>
              <p style="margin: 5px 0;"><strong>Email:</strong> ${options.customerEmail}</p>
              ${options.customerPhone ? `<p style="margin: 5px 0;"><strong>Phone:</strong> ${options.customerPhone}</p>` : ""}
            </div>

            <h3 style="color: #374151;">Participant Details</h3>
            ${participantsHtml}

            <div style="background: #dbeafe; border: 1px solid #93c5fd; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <p style="margin: 0; font-size: 14px; color: #1e40af;">
                <strong>ðŸ“‹ Next Steps:</strong>
              </p>
              <ul style="margin: 10px 0; padding-left: 20px; color: #1e40af;">
                <li>The customer has received their tickets with QR codes</li>
                <li>Review participant information and prepare for the event</li>
                <li>Contact participants if you need additional information</li>
                <li>Use QR code scanner at check-in for quick verification</li>
              </ul>
            </div>

            <div style="text-align: center; margin: 25px 0;">
              <p style="color: #6b7280;">Manage this booking in your ${options.role === "Instructor" ? "instructor" : "vendor"} dashboard</p>
            </div>
          </div>
          <div class="footer">
            <p>Best regards,<br>${getTeamSignature()}</p>
            <p><small>Booking notification #${options.orderNumber}</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({
      to: options.to,
      subject: `New Booking Received - ${options.eventTitle} (${options.orderNumber})`,
      html,
      notificationType: 'bookingReminders'
    });
  }

  /**
   * Send admin notification email
   */
  async sendAdminNotification(
    subject: string,
    message: string,
    data?: any,
  ): Promise<void> {
    const brand = this.getBrand();
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Admin Notification - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc3545; color: white; padding: 20px; text-align: center; }
          .content { background: #f8f9fa; padding: 20px; }
          .data { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #dc3545; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>âš ï¸ Admin Notification</h1>
          </div>
          <div class="content">
            <h2>${subject}</h2>
            <p>${message}</p>
            ${
              data
                ? `
              <div class="data">
                <h3>Additional Data:</h3>
                <pre>${JSON.stringify(data, null, 2)}</pre>
              </div>
            `
                : ""
            }
            <p><small>Timestamp: ${new Date().toISOString()}</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    const adminEmail = getContactEmail();

    await this.sendEmail({
      to: adminEmail,
      subject: `[ADMIN] ${subject}`,
      html,
    });
  }

  /**
   * Send employee welcome email with login credentials
   */
  async sendEmployeeWelcomeEmail(
    options: EmployeeWelcomeEmailOptions,
  ): Promise<void> {
    const brand = this.getBrand();
    const loginUrl = `${config.frontendUrl}/login`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to the Team - {brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .credentials-box { background: white; border: 2px solid #007bff; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .credential-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e0e0e0; }
          .credential-row:last-child { border-bottom: none; }
          .credential-label { font-weight: bold; color: #666; }
          .credential-value { font-family: 'Courier New', monospace; color: #007bff; font-weight: bold; }
          .button { display: inline-block; background: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .button:hover { background: #0056b3; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .info-box { background: #d1ecf1; border: 1px solid #bee5eb; padding: 15px; border-radius: 5px; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>ðŸŽ‰ Welcome to the Team!</h1>
          </div>
          <div class="content">
            <h2>Hi ${options.firstName} ${options.lastName}!</h2>
            <p>Welcome to <strong>${options.vendorName}</strong>! Your employer has created an employee account for you on ${brand.appName}.</p>

            <p>You have been assigned the role of <strong>${options.role.charAt(0).toUpperCase() + options.role.slice(1)}</strong>.</p>

            <div class="credentials-box">
              <h3 style="margin-top: 0; color: #007bff;">ðŸ“ Your Login Credentials</h3>
              <div class="credential-row">
                <span class="credential-label">Employee ID:</span>
                <span class="credential-value">${options.employeeId}</span>
              </div>
              <div class="credential-row">
                <span class="credential-label">Email (Username):</span>
                <span class="credential-value">${options.email}</span>
              </div>
              <div class="credential-row">
                <span class="credential-label">Temporary Password:</span>
                <span class="credential-value">${options.temporaryPassword}</span>
              </div>
            </div>

            <div style="text-align: center;">
              <a href="${loginUrl}" class="button">ðŸ” Login to Your Dashboard</a>
            </div>

            <div class="warning">
              <strong>âš ï¸ Important Security Instructions:</strong>
              <ul>
                <li><strong>Change your password immediately</strong> after your first login</li>
                <li>Do not share your password with anyone, including your employer</li>
                <li>Keep this email secure or delete it after changing your password</li>
                <li>If you didn't expect this email, please contact your employer immediately</li>
              </ul>
            </div>

            <div class="info-box">
              <strong>ðŸ“Œ Next Steps:</strong>
              <ol style="margin: 10px 0;">
                <li>Click the login button above or visit: <a href="${loginUrl}">${loginUrl}</a></li>
                <li>Enter your email and temporary password</li>
                <li>You'll be prompted to change your password</li>
                <li>Complete your profile and start working!</li>
              </ol>
            </div>

            <p>If you have any questions or need assistance, please contact your supervisor or the ${brand.appName} support team.</p>
          </div>
          <div class="footer">
            <p>Best regards,<br><strong>${getTeamSignature()}</strong></p>
            <p><small>This is an automated email. Please do not reply to this message.</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      Welcome to the Team, ${options.firstName} ${options.lastName}!

      Welcome to ${options.vendorName}! Your employer has created an employee account for you on ${brand.appName}.

      Role: ${options.role.charAt(0).toUpperCase() + options.role.slice(1)}

      YOUR LOGIN CREDENTIALS:
      =======================
      Employee ID: ${options.employeeId}
      Email (Username): ${options.email}
      Temporary Password: ${options.temporaryPassword}

      Login URL: ${loginUrl}

      IMPORTANT SECURITY INSTRUCTIONS:
      - Change your password immediately after your first login
      - Do not share your password with anyone
      - Keep this email secure or delete it after changing your password

      NEXT STEPS:
      1. Visit ${loginUrl}
      2. Enter your email and temporary password
      3. You'll be prompted to change your password
      4. Complete your profile and start working!

      If you have any questions, please contact your supervisor.

      Best regards,
      ${getTeamSignature()}
    `;

    await this.sendEmail({
      to: options.to,
      subject: `Welcome to ${options.vendorName} - Your ${brand.appName} Employee Account`,
      html,
      text,
    });
  }

  /**
   * Send contact form notification to support team
   */
  async sendContactNotification(
    options: ContactNotificationOptions,
  ): Promise<void> {
    const brand = this.getBrand();
    const supportEmail = getContactEmail();

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Contact Form Submission - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .info-box { background: white; border: 2px solid #667eea; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .info-row { display: flex; padding: 10px 0; border-bottom: 1px solid #e0e0e0; }
          .info-row:last-child { border-bottom: none; }
          .info-label { font-weight: bold; color: #666; width: 120px; flex-shrink: 0; }
          .info-value { color: #333; flex: 1; word-break: break-word; }
          .message-box { background: #e3f2fd; border-left: 4px solid #2196f3; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>ðŸ“§ New Contact Form Submission</h1>
          </div>
          <div class="content">
            <p>A new contact form has been submitted on the ${brand.appNameFull} website.</p>

            <div class="info-box">
              <h3 style="margin-top: 0; color: #667eea;">Contact Information</h3>
              <div class="info-row">
                <span class="info-label">Name:</span>
                <span class="info-value">${options.name}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Email:</span>
                <span class="info-value"><a href="mailto:${options.email}">${options.email}</a></span>
              </div>
              <div class="info-row">
                <span class="info-label">Subject:</span>
                <span class="info-value">${options.subject}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Submitted:</span>
                <span class="info-value">${options.submittedAt.toLocaleString()}</span>
              </div>
            </div>

            <div class="message-box">
              <h4 style="margin-top: 0; color: #1976d2;">Message:</h4>
              <p style="white-space: pre-wrap; margin: 0;">${options.message}</p>
            </div>

            <p style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <strong>âš ï¸ Action Required:</strong> Please respond to this inquiry within 24 hours.
            </p>
          </div>
          <div class="footer">
            <p>This is an automated notification from ${brand.appNameFull} Contact Form</p>
            <p><small>Submitted on ${options.submittedAt.toLocaleDateString()}</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      NEW CONTACT FORM SUBMISSION

      Contact Information:
      --------------------
      Name: ${options.name}
      Email: ${options.email}
      Subject: ${options.subject}
      Submitted: ${options.submittedAt.toLocaleString()}

      Message:
      --------------------
      ${options.message}

      ACTION REQUIRED: Please respond to this inquiry within 24 hours.

      This is an automated notification from ${brand.appNameFull} Contact Form.
    `;

    await this.sendEmail({
      to: supportEmail,
      subject: `New Contact Form: ${options.subject} - ${options.name}`,
      html,
      text,
    });
  }

  /**
   * Send partnership inquiry notification to support team
   */
  async sendPartnershipNotification(
    options: PartnershipNotificationOptions,
  ): Promise<void> {
    const brand = this.getBrand();
    const supportEmail = getContactEmail();

    const partnershipTypeLabels: Record<string, string> = {
      vendor: "Vendor Partnership",
      influencer: "Influencer Partnership",
      school: "School Partnership",
      affiliate: "Affiliate Partnership",
      other: "Other Partnership",
    };

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Partnership Inquiry - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .info-box { background: white; border: 2px solid #28a745; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .info-row { display: flex; padding: 10px 0; border-bottom: 1px solid #e0e0e0; }
          .info-row:last-child { border-bottom: none; }
          .info-label { font-weight: bold; color: #666; width: 140px; flex-shrink: 0; }
          .info-value { color: #333; flex: 1; word-break: break-word; }
          .message-box { background: #d1ecf1; border-left: 4px solid #0c5460; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .badge { display: inline-block; background: #28a745; color: white; padding: 5px 15px; border-radius: 20px; font-size: 14px; font-weight: bold; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>ðŸ¤ New Partnership Inquiry</h1>
          </div>
          <div class="content">
            <p>A new partnership inquiry has been submitted on the ${brand.appNameFull} website.</p>

            <div style="margin: 20px 0;">
              <span class="badge">${partnershipTypeLabels[options.partnershipType] || options.partnershipType}</span>
            </div>

            <div class="info-box">
              <h3 style="margin-top: 0; color: #28a745;">Contact Information</h3>
              <div class="info-row">
                <span class="info-label">Name:</span>
                <span class="info-value">${options.name}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Email:</span>
                <span class="info-value"><a href="mailto:${options.email}">${options.email}</a></span>
              </div>
              ${
                options.phone
                  ? `
              <div class="info-row">
                <span class="info-label">Phone:</span>
                <span class="info-value">${options.phone}</span>
              </div>
              `
                  : ""
              }
              ${
                options.organization
                  ? `
              <div class="info-row">
                <span class="info-label">Organization:</span>
                <span class="info-value">${options.organization}</span>
              </div>
              `
                  : ""
              }
              ${
                options.website
                  ? `
              <div class="info-row">
                <span class="info-label">Website:</span>
                <span class="info-value"><a href="${options.website}" target="_blank">${options.website}</a></span>
              </div>
              `
                  : ""
              }
              <div class="info-row">
                <span class="info-label">Partnership Type:</span>
                <span class="info-value">${partnershipTypeLabels[options.partnershipType] || options.partnershipType}</span>
              </div>
              ${
                options.campaignType === "summer_2026"
                  ? `
              <div class="info-row" style="background:#fff7ed;">
                <span class="info-label">ðŸŒž Campaign:</span>
                <span class="info-value" style="color:#ea580c;font-weight:bold;">KIDROVE SUMMER 2026</span>
              </div>
              <div class="info-row">
                <span class="info-label">Package:</span>
                <span class="info-value">${options.selectedPackage ? options.selectedPackage.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) : 'Not specified'}</span>
              </div>
              ${options.emirate ? `<div class="info-row"><span class="info-label">Emirate:</span><span class="info-value">${options.emirate}</span></div>` : ""}
              `
                  : ""
              }
              <div class="info-row">
                <span class="info-label">Submitted:</span>
                <span class="info-value">${options.submittedAt.toLocaleString()}</span>
              </div>
            </div>

            <div class="message-box">
              <h4 style="margin-top: 0; color: #0c5460;">Message:</h4>
              <p style="white-space: pre-wrap; margin: 0;">${options.message}</p>
            </div>

            <p style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <strong>âš ï¸ Action Required:</strong> Please review this partnership inquiry and respond within 48 hours.
            </p>
          </div>
          <div class="footer">
            <p>This is an automated notification from ${brand.appNameFull} Partnership Form</p>
            <p><small>Submitted on ${options.submittedAt.toLocaleDateString()}</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      NEW PARTNERSHIP INQUIRY${options.campaignType === "summer_2026" ? " â€” KIDROVE SUMMER 2026" : ""}

      Partnership Type: ${partnershipTypeLabels[options.partnershipType] || options.partnershipType}
      ${options.campaignType === "summer_2026" ? `Campaign: KIDROVE SUMMER 2026\n      Package: ${options.selectedPackage || "Not specified"}\n      ${options.emirate ? `Emirate: ${options.emirate}` : ""}` : ""}

      Contact Information:
      --------------------
      Name: ${options.name}
      Email: ${options.email}
      ${options.phone ? `Phone: ${options.phone}` : ""}
      ${options.organization ? `Organization: ${options.organization}` : ""}
      ${options.website ? `Website: ${options.website}` : ""}
      Submitted: ${options.submittedAt.toLocaleString()}

      Message:
      --------------------
      ${options.message}

      ACTION REQUIRED: Please review this partnership inquiry and respond within 48 hours.

      This is an automated notification from ${brand.appNameFull} Partnership Form.
    `;

    await this.sendEmail({
      to: supportEmail,
      subject: `${options.campaignType === "summer_2026" ? "[SUMMER 2026] " : ""}New Partnership Inquiry: ${partnershipTypeLabels[options.partnershipType]} - ${options.name}`,
      html,
      text,
    });
  }

  /**
   * Send partnership confirmation email to the applicant
   */
  async sendPartnershipConfirmation(
    options: PartnershipConfirmationOptions,
  ): Promise<void> {
    const brand = this.getBrand();
    const partnershipTypeLabels: Record<string, string> = {
      vendor: "Vendor Partnership",
      influencer: "Influencer Partnership",
      school: "School Partnership",
      affiliate: "Affiliate Partnership",
      other: "Other Partnership",
    };

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Partnership Inquiry Received - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .success-icon { font-size: 64px; margin-bottom: 10px; }
          .info-box { background: white; border-left: 4px solid #28a745; padding: 20px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="success-icon">âœ…</div>
            <h1>Partnership Inquiry Received!</h1>
          </div>
          <div class="content">
            <p>Dear ${options.name},</p>

            <p>Thank you for your interest in partnering with ${brand.appNameFull}! We have successfully received your ${partnershipTypeLabels[options.partnershipType].toLowerCase()} inquiry.</p>

            <div class="info-box">
              <h3 style="margin-top: 0; color: #28a745;">What Happens Next?</h3>
              <ul style="margin: 10px 0; padding-left: 20px;">
                <li>Our partnership team will review your submission within 48 hours</li>
                <li>We'll evaluate how we can collaborate to create amazing experiences</li>
                <li>You'll receive a personalized response to discuss next steps</li>
              </ul>
            </div>

            <p>We're excited about the possibility of working together and will be in touch soon!</p>

            <p style="background: #e3f2fd; border: 1px solid #90caf9; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <strong>ðŸ“§ Keep an eye on your inbox:</strong> Our team will reach out to you at <strong>${options.email}</strong>
            </p>

            <p>In the meantime, feel free to explore more about ${brand.appNameFull}.</p>

            <p>Best regards,<br>
            <strong>The ${brand.appName} Partnership Team</strong></p>
          </div>
          <div class="footer">
            <p>${brand.appNameFull} - Creating Unforgettable Experiences</p>
            <p><small>This is an automated confirmation email</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
      PARTNERSHIP INQUIRY RECEIVED!

      Dear ${options.name},

      Thank you for your interest in partnering with ${brand.appNameFull}! We have successfully received your ${partnershipTypeLabels[options.partnershipType].toLowerCase()} inquiry.

      WHAT HAPPENS NEXT?

      - Our partnership team will review your submission within 48 hours
      - We'll evaluate how we can collaborate to create amazing experiences
      - You'll receive a personalized response to discuss next steps

      We're excited about the possibility of working together and will be in touch soon!

      Keep an eye on your inbox - our team will reach out to you at ${options.email}

      In the meantime, feel free to explore more about ${brand.appNameFull}

      Best regards,
      The ${brand.appName} Partnership Team

      ---
      ${brand.appNameFull} - Creating Unforgettable Experiences
      This is an automated confirmation email
    `;

    await this.sendEmail({
      to: options.email,
      subject: `Partnership Inquiry Received - ${brand.appNameFull}`,
      html,
      text,
    });
  }

  /**
   * Send order cancellation confirmation email (customer-initiated)
   */
  async sendCancellationConfirmationEmail(
    options: CancellationConfirmationEmailOptions,
  ): Promise<void> {
    const brand = this.getBrand();
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Order Cancellation Confirmation - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .refund-box { background: white; border: 2px solid #10b981; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .warning-box { background: #fef3c7; border: 1px solid #fbbf24; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Order Cancellation Confirmed</h1>
          </div>
          <div class="content">
            <h2>Hi ${options.firstName}!</h2>
            <p>Your order has been successfully cancelled as requested.</p>

            <div class="refund-box">
              <h3 style="margin-top: 0; color: #10b981;">ðŸ’° Refund Details</h3>
              <table style="width: 100%; font-size: 14px;">
                <tr>
                  <td style="padding: 8px; font-weight: 500;">Order Number:</td>
                  <td style="padding: 8px;"><strong>${options.orderNumber}</strong></td>
                </tr>
                <tr>
                  <td style="padding: 8px; font-weight: 500;">Ticket Price + VAT (Refundable):</td>
                  <td style="padding: 8px;"><strong style="color: #10b981; font-size: 18px;">${options.currency} ${options.refundAmount.toFixed(2)}</strong></td>
                </tr>
                ${
                  (options.serviceFee ?? 0) > 0
                    ? `
                <tr>
                  <td style="padding: 8px; font-weight: 500;">Service Fee:</td>
                  <td style="padding: 8px;">${options.currency} ${(options.serviceFee ?? 0).toFixed(2)}</td>
                </tr>
                `
                    : ""
                }
                <tr style="border-top: 1px solid #e5e7eb;">
                  <td style="padding: 8px; font-weight: 600; color: #dc2626;">Non-refundable Total:</td>
                  <td style="padding: 8px; color: #dc2626; font-weight: 600;">${options.currency} ${options.nonRefundableAmount.toFixed(2)}</td>
                </tr>
              </table>
            </div>

            <div class="warning-box">
              <strong>â±ï¸ Refund Timeline:</strong>
              <p style="margin: 10px 0 0 0;">Your refund will be processed within <strong>5-10 business days</strong> and credited back to your original payment method.</p>
            </div>

            <p><strong>Cancellation Reason:</strong> ${options.reason}</p>

            <p>If you have any questions about your refund, please don't hesitate to contact our support team.</p>
          </div>
          <div class="footer">
            <p>Best regards,<br>${getTeamSignature()}</p>
            <p><small>Order cancellation #${options.orderNumber}</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({
      to: options.to,
      subject: `Order Cancelled - ${options.orderNumber}`,
      html,
    });
  }

  /**
   * Send event cancellation notification email (vendor/admin cancelled event)
   */
  async sendEventCancellationEmail(
    options: EventCancellationEmailOptions,
  ): Promise<void> {
    const brand = this.getBrand();
    const eventDateStr = options.eventDate
      ? new Date(options.eventDate).toLocaleDateString()
      : "N/A";

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Event Cancellation Notice - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .event-box { background: white; border-left: 4px solid #ef4444; padding: 20px; margin: 20px 0; }
          .refund-box { background: #ecfdf5; border: 2px solid #10b981; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .info-box { background: #dbeafe; border: 1px solid #3b82f6; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>âš ï¸ Event Cancellation Notice</h1>
          </div>
          <div class="content">
            <h2>Hi ${options.firstName}!</h2>
            <p>We regret to inform you that the following event has been cancelled:</p>

            <div class="event-box">
              <h3 style="margin-top: 0; color: #ef4444;">${options.eventTitle}</h3>
              <p><strong>Original Date:</strong> ${eventDateStr}</p>
              <p><strong>Order Number:</strong> ${options.orderNumber}</p>
            </div>

            <p><strong>Reason for Cancellation:</strong> ${options.reason}</p>

            <div class="refund-box">
              <h3 style="margin-top: 0; color: #10b981;">ðŸ’° Your Refund</h3>
              <p>We're automatically processing a refund for your booking:</p>
              <table style="width: 100%; font-size: 14px;">
                <tr>
                  <td style="padding: 8px; font-weight: 500;">Ticket Price + VAT (Refundable):</td>
                  <td style="padding: 8px;"><strong style="color: #10b981; font-size: 20px;">${options.currency} ${options.refundAmount.toFixed(2)}</strong></td>
                </tr>
                ${
                  (options.serviceFee ?? 0) > 0
                    ? `
                <tr>
                  <td style="padding: 8px; font-weight: 500;">Service Fee:</td>
                  <td style="padding: 8px;">${options.currency} ${(options.serviceFee ?? 0).toFixed(2)}</td>
                </tr>
                `
                    : ""
                }
                <tr style="border-top: 1px solid #e5e7eb;">
                  <td style="padding: 8px; font-weight: 600; color: #dc2626;">Non-refundable Total:</td>
                  <td style="padding: 8px; color: #dc2626; font-weight: 600;">${options.currency} ${options.nonRefundableAmount.toFixed(2)}</td>
                </tr>
              </table>
            </div>

            <div class="info-box">
              <strong>ðŸ“‹ What Happens Next:</strong>
              <ul style="margin: 10px 0; padding-left: 20px;">
                <li>Your refund will be processed within <strong>5-10 business days</strong></li>
                <li>The refund will be credited to your original payment method</li>
                <li>You'll receive a confirmation email once the refund is complete</li>
              </ul>
            </div>

            <p>We sincerely apologize for any inconvenience this may cause. If you have any questions, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>Best regards,<br>${getTeamSignature()}</p>
            <p><small>Order #${options.orderNumber}</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({
      to: options.to,
      subject: `Event Cancelled: ${options.eventTitle} - Refund Processing`,
      html,
    });
  }

  /**
   * Send refund processed confirmation email
   */
  async sendRefundProcessedEmail(
    options: RefundProcessedEmailOptions,
  ): Promise<void> {
    const brand = this.getBrand();
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Refund Processed - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .success-box { background: #ecfdf5; border: 2px solid #10b981; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>âœ… Refund Completed!</h1>
          </div>
          <div class="content">
            <h2>Hi ${options.firstName}!</h2>
            <p>Great news! Your refund has been successfully processed.</p>

            <div class="success-box">
              <h3 style="margin-top: 0; color: #10b981;">Refund Amount</h3>
              <p style="font-size: 32px; font-weight: bold; color: #10b981; margin: 10px 0;">
                ${options.currency} ${options.refundAmount.toFixed(2)}
              </p>
              <p style="margin: 0;">Order: ${options.orderNumber}</p>
              <p style="margin: 5px 0; font-size: 12px; color: #666;">Transaction ID: ${options.refundTransactionId}</p>
            </div>

            <p>The refund has been sent to your original payment method. Please allow 3-5 business days for the funds to appear in your account, depending on your bank.</p>

            <p>Thank you for your patience. We hope to see you at future events!</p>
          </div>
          <div class="footer">
            <p>Best regards,<br>${getTeamSignature()}</p>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({
      to: options.to,
      subject: `Refund Completed - ${options.orderNumber}`,
      html,
    });
  }

  /**
   * Send refund failed notification email
   */
  async sendRefundFailedEmail(
    options: RefundFailedEmailOptions,
  ): Promise<void> {
    const brand = this.getBrand();
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Refund Issue - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .warning-box { background: #fef3c7; border: 2px solid #f59e0b; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>âš ï¸ Refund Processing Issue</h1>
          </div>
          <div class="content">
            <h2>Hi ${options.firstName}!</h2>
            <p>We encountered an issue while processing your refund for order <strong>${options.orderNumber}</strong>.</p>

            <div class="warning-box">
              <h3 style="margin-top: 0; color: #d97706;">Refund Amount: ${options.currency} ${options.refundAmount.toFixed(2)}</h3>
              <p>Don't worry - our team is actively working to resolve this issue. We will automatically retry the refund, and you don't need to take any action.</p>
            </div>

            <p>If you don't receive your refund within 7 business days, please contact our support team with your order number.</p>

            <p>We apologize for any inconvenience and appreciate your patience.</p>
          </div>
          <div class="footer">
            <p>Best regards,<br>${getTeamSignature()}</p>
            <p><small>Order #${options.orderNumber}</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({
      to: options.to,
      subject: `Refund Processing Issue - ${options.orderNumber}`,
      html,
    });
  }

  /**
   * Send event registration confirmation email
   */
  async sendRegistrationConfirmationEmail(
    options: RegistrationConfirmationEmailOptions,
  ): Promise<void> {
    const brand = this.getBrand();

    const statusLabel = options.status === "pending" ? "Pending" : 
                        options.status === "approved" ? "Approved" :
                        "Under Review";
    
    const statusColor = options.status === "pending" ? "#f59e0b" : 
                        options.status === "approved" ? "#10b981" :
                        "#3b82f6";

    const nextStepsHtml = options.status === "pending" 
      ? `<div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 5px; margin: 15px 0;">
           <p style="margin: 0; color: #92400e; font-weight: 600;">ðŸ“‹ Next Steps:</p>
           <ul style="margin: 8px 0; padding-left: 20px; color: #92400e;">
             <li>Payment link will be sent once registration is processed</li>
             <li>Your registration will be reviewed by the event organizer</li>
           </ul>
         </div>`
      : options.status === "approved"
      ? `<div style="background: #dcfce7; border-left: 4px solid #10b981; padding: 15px; border-radius: 5px; margin: 15px 0;">
           <p style="margin: 0; color: #166534; font-weight: 600;">âœ… You're All Set!</p>
           <ul style="margin: 8px 0; padding-left: 20px; color: #166534;">
             <li>Your registration has been approved</li>
             <li>Check your email for event details and meeting links</li>
             <li>Add the event date to your calendar</li>
           </ul>
         </div>`
      : `<div style="background: #dbeafe; border-left: 4px solid #3b82f6; padding: 15px; border-radius: 5px; margin: 15px 0;">
           <p style="margin: 0; color: #1e40af; font-weight: 600;">â³ Under Review</p>
           <ul style="margin: 8px 0; padding-left: 20px; color: #1e40af;">
             <li>Your registration is being reviewed by the event organizer</li>
             <li>You'll receive an email once it's approved or needs more information</li>
           </ul>
         </div>`;

    const onlineDetailsHtml = options.venueType === "Online" && options.meetingLink
      ? `<div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 15px; border-radius: 5px; margin: 15px 0;">
           <h4 style="margin: 0 0 10px; color: #1d4ed8; font-size: 14px;">ðŸŽ¥ Online Event Details</h4>
           <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
             <tr>
               <td style="padding: 5px 0; color: #1e40af; font-weight: 500; width: 100px;">Meeting Link:</td>
               <td><a href="${options.meetingLink}" style="color: #3b82f6; word-break: break-all;">${options.meetingLink}</a></td>
             </tr>
             ${options.meetingPassword 
               ? `<tr>
                   <td style="padding: 5px 0; color: #1e40af; font-weight: 500;">Password:</td>
                   <td><code style="background: #dbeafe; padding: 2px 6px; border-radius: 3px; font-weight: bold;">${options.meetingPassword}</code></td>
                 </tr>`
               : ''}
           </table>
         </div>`
      : '';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Registration Confirmation - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 25px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .status-box { background: white; border-left: 4px solid ${statusColor}; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .status-badge { display: inline-block; background: ${statusColor}; color: white; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; }
          .info-box { background: white; border: 1px solid #e5e7eb; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>âœ… Registration Confirmed!</h1>
          </div>
          <div class="content">
            <h2>Hi ${options.firstName}!</h2>
            <p>Thank you for registering for <strong>${options.eventTitle}</strong>. Your registration has been received.</p>

            <div class="status-box">
              <p style="margin: 0 0 10px;"><strong>Registration Status:</strong></p>
              <p style="margin: 0;"><span class="status-badge">${statusLabel}</span></p>
              <p style="margin: 10px 0 0; font-size: 13px; color: #666;">Confirmation #${options.confirmationNumber}</p>
            </div>

            <div class="info-box">
              <h4 style="margin: 0 0 10px; color: #374151;">Event Details</h4>
              <table style="width: 100%; font-size: 13px;">
                <tr>
                  <td style="padding: 5px 0; color: #6b7280; font-weight: 500; width: 100px;">Event:</td>
                  <td style="color: #1f2937;">${options.eventTitle}</td>
                </tr>
                <tr>
                  <td style="padding: 5px 0; color: #6b7280; font-weight: 500;">Date:</td>
                  <td style="color: #1f2937;">${options.eventDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} at ${options.eventDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                </tr>
                ${options.requiresPayment ? `<tr>
                  <td style="padding: 5px 0; color: #6b7280; font-weight: 500;">Amount:</td>
                  <td style="color: #1f2937; font-weight: bold;">${options.currency} ${options.amount?.toFixed(2)}</td>
                </tr>` : ''}
              </table>
            </div>

            ${onlineDetailsHtml}

            ${nextStepsHtml}

            <p style="font-size: 13px; color: #6b7280; margin-top: 20px;">
              If you have any questions or need to modify your registration, please contact the event organizer.
            </p>
          </div>
          <div class="footer">
            <p>Best regards,<br>${getTeamSignature()}</p>
            <p><small>Registration #${options.confirmationNumber}</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({
      to: options.to,
      subject: `Registration Confirmed - ${options.eventTitle}`,
      html,
      attachments: options.attachments,
    });
  }

  /**
   * Send event registration approval/rejection email
   */
  async sendRegistrationApprovalEmail(
    options: RegistrationApprovalEmailOptions,
  ): Promise<void> {
    const brand = this.getBrand();

    const isApproved = options.status === "approved";
    const headerColor = isApproved ? "#10b981" : "#ef4444";
    const headerGradient = isApproved 
      ? "linear-gradient(135deg, #10b981 0%, #059669 100%)"
      : "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)";
    const headerIcon = isApproved ? "âœ…" : "âŒ";

    const onlineDetailsHtml = isApproved && options.venueType === "Online" && options.meetingLink
      ? `<div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 15px; border-radius: 5px; margin: 15px 0;">
           <h4 style="margin: 0 0 10px; color: #1d4ed8; font-size: 14px;">ðŸŽ¥ Online Event Details</h4>
           <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
             <tr>
               <td style="padding: 5px 0; color: #1e40af; font-weight: 500; width: 100px;">Meeting Link:</td>
               <td><a href="${options.meetingLink}" style="color: #3b82f6; word-break: break-all;">${options.meetingLink}</a></td>
             </tr>
             ${options.meetingPassword 
               ? `<tr>
                   <td style="padding: 5px 0; color: #1e40af; font-weight: 500;">Password:</td>
                   <td><code style="background: #dbeafe; padding: 2px 6px; border-radius: 3px; font-weight: bold;">${options.meetingPassword}</code></td>
                 </tr>`
               : ''}
           </table>
         </div>`
      : '';

    const messageHtml = isApproved
      ? `<p style="color: #059669; margin: 0; font-weight: 600; font-size: 16px;">Your registration has been approved!</p>
         <p style="color: #666; margin: 8px 0 0;">You're all set to attend the event. See you there!</p>`
      : `<p style="color: #dc2626; margin: 0; font-weight: 600; font-size: 16px;">Your registration has been rejected</p>
         ${options.remarks 
           ? `<p style="color: #666; margin: 8px 0 0;"><strong>Reason:</strong> ${options.remarks}</p>`
           : ''}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Registration ${isApproved ? "Approved" : "Rejected"} - ${brand.appName}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: ${headerGradient}; color: white; padding: 25px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
          .status-message { background: white; border-left: 4px solid ${headerColor}; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .info-box { background: white; border: 1px solid #e5e7eb; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${headerIcon} Registration ${isApproved ? "Approved" : "Rejected"}</h1>
          </div>
          <div class="content">
            <h2>Hi ${options.firstName}!</h2>

            <div class="status-message">
              ${messageHtml}
            </div>

            <div class="info-box">
              <h4 style="margin: 0 0 10px; color: #374151;">Event Details</h4>
              <table style="width: 100%; font-size: 13px;">
                <tr>
                  <td style="padding: 5px 0; color: #6b7280; font-weight: 500; width: 100px;">Event:</td>
                  <td style="color: #1f2937;">${options.eventTitle}</td>
                </tr>
                <tr>
                  <td style="padding: 5px 0; color: #6b7280; font-weight: 500;">Date:</td>
                  <td style="color: #1f2937;">${options.eventDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} at ${options.eventDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                </tr>
                <tr>
                  <td style="padding: 5px 0; color: #6b7280; font-weight: 500;">Ref #:</td>
                  <td style="color: #1f2937;">${options.confirmationNumber}</td>
                </tr>
              </table>
            </div>

            ${onlineDetailsHtml}

            ${isApproved
              ? `<div style="background: #dcfce7; border-left: 4px solid #10b981; padding: 15px; border-radius: 5px; margin: 15px 0;">
                   <p style="margin: 0; color: #166534;"><strong>ðŸ“… Add to Calendar:</strong> Save the event date to ensure you don't miss it!</p>
                 </div>`
              : `<p style="font-size: 13px; color: #6b7280; margin: 15px 0;">If you have questions about this decision, please contact the event organizer.</p>`
            }

            <p style="font-size: 13px; color: #6b7280; margin-top: 20px;">
              Thank you for your interest in our events!
            </p>
          </div>
          <div class="footer">
            <p>Best regards,<br>${getTeamSignature()}</p>
            <p><small>${isApproved ? "See you at the event!" : "Better luck next time!"}</small></p>
          </div>
        </div>
      </body>
      </html>
    `;

    await this.sendEmail({
      to: options.to,
      subject: `Registration ${isApproved ? "Approved" : "Rejected"} - ${options.eventTitle}`,
      html,
    });
  }

  async sendCompetitionSubmissionEmail(
    options: CompetitionSubmissionEmailOptions,
  ): Promise<void> {
    const badgeText = options.competitionBadge || "âœ¨ Kidrove AI Art 2026";
    const compName = options.competitionName || "Kidrove AI Art Competition";

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; margin: 0; padding: 40px 20px; background-color: #f8fafc; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); color: white; padding: 40px 30px; text-align: center; position: relative; }
          .header-badge { display: inline-block; background: rgba(0,0,0,0.2); padding: 8px 16px; border-radius: 30px; font-size: 12px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 15px; border: 1px solid rgba(255,255,255,0.2); }
          .header h1 { margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -0.5px; }
          .content { padding: 40px; background: #ffffff; }
          .greeting { font-size: 24px; font-weight: 800; color: #0f172a; margin-top: 0; }
          .lead { font-size: 16px; color: #475569; margin-bottom: 30px; }
          .info-box { background: #f8fafc; border-radius: 16px; padding: 25px; margin: 30px 0; border: 1px solid #e2e8f0; position: relative; }
          .info-box::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: linear-gradient(to bottom, #f59e0b, #ea580c); border-radius: 16px 0 0 16px; }
          .info-title { font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; color: #64748b; font-weight: 800; margin-bottom: 15px; display: block; }
          .info-table { width: 100%; border-collapse: collapse; }
          .info-table td { padding: 12px 0; border-bottom: 1px dashed #cbd5e1; }
          .info-table tr:last-child td { border-bottom: none; padding-bottom: 0; }
          .info-label { color: #64748b; font-weight: 600; font-size: 14px; width: 40%; }
          .info-value { color: #0f172a; font-weight: 800; font-size: 14px; text-align: right; }
          .ref-code { background: #0f172a; color: #f59e0b; padding: 4px 10px; border-radius: 6px; font-family: monospace; letter-spacing: 1px; }
          .next-steps { margin-top: 40px; }
          .next-steps h3 { font-size: 18px; color: #0f172a; font-weight: 800; margin-bottom: 20px; }
          .step-item { margin-bottom: 20px; padding: 20px; background: #f8fafc; border-radius: 12px; }
          .step-content h4 { margin: 0 0 5px 0; color: #0f172a; font-weight: 700; font-size: 15px; }
          .step-content p { margin: 0; color: #64748b; font-size: 14px; line-height: 1.5; }
          .footer { background: #0f172a; padding: 30px; text-align: center; color: #94a3b8; font-size: 12px; border-top: 1px solid #1e293b; }
          .footer p { margin: 5px 0; }
          .brand-logo { font-weight: 800; font-size: 18px; color: white; letter-spacing: 1px; margin-bottom: 15px; display: block; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="header-badge">${badgeText}</div>
            <h1>Entry Submitted!</h1>
          </div>
          <div class="content">
            <h2 class="greeting">Hi ${escapeHtml(options.parentName)}!</h2>
            <p class="lead">Your competition entry for <strong style="color: #ea580c;">${escapeHtml(options.studentName)}</strong> has been received successfully. Our judges are excited to see their creative artwork.</p>
            
            <div class="info-box">
              <span class="info-title">Submission Receipt</span>
              <table class="info-table">
                <tr>
                  <td class="info-label">Competition</td>
                  <td class="info-value">${compName}</td>
                </tr>
                <tr>
                  <td class="info-label">Reference ID</td>
                  <td class="info-value"><span class="ref-code">${options.refNo}</span></td>
                </tr>
                <tr>
                  <td class="info-label">Artwork Title</td>
                  <td class="info-value">${options.artworkTitle}</td>
                </tr>
              </table>
            </div>

            <div class="next-steps">
              <h3>ðŸ“Œ What happens next?</h3>
              
              <div class="step-item">
                <div class="step-content">
                  <h4>ðŸ“œ Participation Certificate</h4>
                  <p>Every eligible student receives an official Kidrove certificate honoring their effort.</p>
                </div>
              </div>

              <div class="step-item">
                <div class="step-content">
                  <h4>ðŸ† Winners Announced</h4>
                  <p>The judging panel will evaluate entries and award Gold, Silver, and Bronze medals to top performers.</p>
                </div>
              </div>

              <div class="step-item">
                <div class="step-content">
                  <h4>ðŸŽ¨ Exhibition</h4>
                  <p>Outstanding creations will be showcased in the exclusive Kidrove Gallery.</p>
                </div>
              </div>
            </div>

          </div>
          <div class="footer">
            <span class="brand-logo">KIDROVE</span>
            <p>Inspiring the creators of tomorrow.</p>
            <p>&copy; ${new Date().getFullYear()} Kidrove. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Hi ${options.parentName}!

Your competition entry for ${options.studentName} has been received successfully for ${compName}.

Submission Receipt:
- Competition: ${compName}
- Reference ID: ${options.refNo}
- Artwork Title: ${options.artworkTitle}

What happens next?
- Participation Certificate: Every eligible student receives an official Kidrove certificate honoring their effort.
- Winners Announced: The judging panel will evaluate entries and award Gold, Silver, and Bronze medals to top performers.
- Exhibition: Outstanding creations will be showcased in the exclusive Kidrove Gallery.

Kidrove - Inspiring the creators of tomorrow.
Â© ${new Date().getFullYear()} Kidrove. All rights reserved.
    `.trim();

    await this.sendEmail({
      to: options.to,
      subject: `${compName} â€” Entry Received!`,
      html,
      text,
      notificationType: "essential"
    });
  }

  async sendReelRegistrationEmail(
    options: ReelRegistrationEmailOptions,
  ): Promise<void> {
    const badgeText = options.competitionBadge || "ðŸŒ™ GCC Reel Challenge 2027";
    const compName = options.competitionName || "Ramadan & Eid Through My Lens â€” Mobile Reel Competition";
    const frontendUrl = config.frontendUrl || "http://localhost:5173";
    const submitUrl = options.submissionUrl || `${frontendUrl}/competitions/gcc-reel-challenge/submit?ref=${encodeURIComponent(options.refNo)}&email=${encodeURIComponent(String(options.to))}`;

    const getDurationByCategory = (cat: string) => {
      const normalized = (cat || "").toLowerCase();
      if (normalized.includes("little reel creators") || normalized.includes("kg") || normalized.includes("kindergarten")) {
        return "Up to 30 seconds (Vertical mobile video 9:16)";
      }
      if (normalized.includes("young reel makers")) {
        return "30 â€“ 45 seconds (Vertical mobile video 9:16)";
      }
      return "30 â€“ 60 seconds (Vertical mobile video 9:16)";
    };

    const durationGuide = getDurationByCategory(options.category);

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; margin: 0; padding: 40px 20px; background-color: #f5f3ff; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.3); }
          .header { background: linear-gradient(135deg, #4c1d95 0%, #6d28d9 50%, #7c3aed 100%); color: white; padding: 40px 30px; text-align: center; border-bottom: 3px solid #c084fc; }
          .header-badge { display: inline-block; background: rgba(255,255,255,0.2); padding: 8px 18px; border-radius: 30px; font-size: 12px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 15px; border: 1px solid rgba(255,255,255,0.4); color: #f5f3ff; }
          .header h1 { margin: 0; font-size: 27px; font-weight: 800; }
          .content { padding: 35px 30px; background: #ffffff; }
          .greeting { font-size: 22px; font-weight: 800; color: #0f172a; margin-top: 0; }
          .lead { font-size: 15px; color: #475569; margin-bottom: 25px; line-height: 1.7; }
          .ref-card { background: #faf5ff; border: 2px dashed #7c3aed; border-radius: 16px; padding: 22px; text-align: center; margin: 25px 0; }
          .ref-title { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #6d28d9; font-weight: 800; margin-bottom: 6px; display: block; }
          .ref-number { font-size: 26px; font-family: monospace; font-weight: 900; color: #5b21b6; letter-spacing: 2px; }
          .btn { display: inline-block; padding: 14px 28px; border-radius: 30px; font-size: 15px; font-weight: 800; text-decoration: none; text-align: center; margin: 10px 6px; }
          .btn-primary { background: linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%); color: white !important; }
          .instructions-box { background: #faf5ff; border: 1px solid #e9d5ff; border-radius: 14px; padding: 22px; margin: 25px 0; }
          .instructions-box h3 { margin-top: 0; color: #4338ca; font-size: 16px; font-weight: 800; }
          .instructions-box ol { margin: 0; padding-left: 20px; color: #374151; font-size: 14px; }
          .instructions-box li { margin-bottom: 10px; }
          .footer { background: #0f172a; padding: 25px; text-align: center; color: #94a3b8; font-size: 12px; }
          .footer p { margin: 4px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="header-badge">${badgeText}</div>
            <h1>Registration Confirmed!</h1>
          </div>
          <div class="content">
            <h2 class="greeting">Marhaban, ${options.parentName}!</h2>
            <p class="lead">
              Your registration for <strong>${options.studentName}</strong> (${options.grade} Â· ${options.category}) from <strong>${options.country}</strong> in <strong>${compName}</strong> has been confirmed!
            </p>

            <div class="ref-card">
              <span class="ref-title">Your Official Mobile Reel Challenge Reference No.</span>
              <div class="ref-number">${options.refNo}</div>
              <p style="font-size: 12px; color: #b45309; margin: 8px 0 0 0;">Keep this Reference Number safe for video submissions and status updates.</p>
            </div>

            <div class="instructions-box">
              <h3>ðŸ“± Reel Recording & Submission Guidelines:</h3>
              <p style="margin: 0 0 12px 0; color: #312e81; font-weight: 700; font-size: 14px;">
                Theme: <em>&ldquo;The Moments That Make Eid Special&rdquo;</em> (Capture the Spirit. Share the Moment.)
              </p>
              <ol>
                <li><strong>Assigned Category:</strong> <strong>${options.category}</strong> (${options.grade})</li>
                <li><strong>Video Duration Limit:</strong> ${durationGuide}</li>
                <li><strong>Format:</strong> Vertical mobile video (9:16 ratio) captured by the student using a smartphone camera.</li>
                <li><strong>Content Ideas:</strong> Ramadan lantern glow, preparing Eid gifts, picking an Eid outfit, family sweets preparation, or neighbourhood traditions.</li>
                <li><strong>Rules:</strong> No AI-generated visuals or footage. Obtain consent before filming identifiable people. Respect privacy during prayer or private family moments.</li>
              </ol>
              <div style="text-align: center; margin-top: 22px;">
                <a href="${submitUrl}" class="btn btn-primary" target="_blank" style="background:#4338ca;color:white !important;font-weight:800;">ðŸŽ¥ Submit Reel Online</a>
              </div>
            </div>

            <p style="font-size: 13px; color: #64748b; line-height: 1.6;">
              Every eligible creator receives an official verifiable Kidrove Certificate of Participation. Outstanding videos will be recognized with Gold, Silver, and Bronze awards and featured across Kidrove regional channels.
            </p>
          </div>
          <div class="footer">
            <p><strong>KIDROVE Â· GCC Through My Lens - Reel Challenge 2027</strong></p>
            <p>Ramadan & Eid Through My Mobile Camera Â· Discover. Create. Celebrate.</p>
            <p>&copy; ${new Date().getFullYear()} Kidrove. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Marhaban, ${options.parentName}!

Your registration for ${options.studentName} (${options.grade} Â· ${options.category}) from ${options.country} in ${compName} has been confirmed.

Your Reference Number: ${options.refNo}
Theme: "The Moments That Make Eid Special"
Reel Duration Limit: ${durationGuide}

Guidelines:
1. Video must be captured on a mobile phone by the student (vertical format 9:16).
2. No AI-generated footage.
3. Every participant receives an official Kidrove Certificate of Participation.

Submit your mobile reel: ${submitUrl}
    `.trim();

    await this.sendEmail({
      to: options.to,
      subject: `Registration Confirmed: ${options.refNo} â€” ${compName}`,
      html,
      text,
      attachments: options.attachments,
      notificationType: "essential",
    });
  }

  async sendGCCRegistrationEmail(
    options: GCCRegistrationEmailOptions,
  ): Promise<void> {
    const badgeText = options.competitionBadge || "âœ¨ Young Voices of the GCC 2027";
    const compName = options.competitionName || "Young Voices of the GCC Short Story Competition 2027";
    const frontendUrl = config.frontendUrl || "http://localhost:5173";
    const submitUrl = options.submissionUrl || `${frontendUrl}/competitions/young-voices-of-the-gcc/submit?ref=${encodeURIComponent(options.refNo)}&email=${encodeURIComponent(String(options.to))}`;

    const getWordLimitByCategory = (cat: string) => {
      const normalized = (cat || "").toLowerCase();
      if (normalized.includes("young authors")) {
        return "200 â€“ 400 words";
      }
      if (normalized.includes("creative voices")) {
        return "400 â€“ 700 words";
      }
      return "700 â€“ 1,000 words";
    };

    const wordGuide = getWordLimitByCategory(options.category);

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; margin: 0; padding: 40px 20px; background-color: #f8fafc; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #0f766e 0%, #047857 100%); color: white; padding: 40px 30px; text-align: center; }
          .header-badge { display: inline-block; background: rgba(0,0,0,0.25); padding: 8px 18px; border-radius: 30px; font-size: 12px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 15px; border: 1px solid rgba(255,255,255,0.25); color: #9DF4F3; }
          .header h1 { margin: 0; font-size: 28px; font-weight: 800; }
          .content { padding: 35px 30px; background: #ffffff; }
          .greeting { font-size: 22px; font-weight: 800; color: #0f172a; margin-top: 0; }
          .lead { font-size: 15px; color: #475569; margin-bottom: 25px; line-height: 1.7; }
          .ref-card { background: #f0fdfa; border: 2px dashed #0d9488; border-radius: 16px; padding: 22px; text-align: center; margin: 25px 0; }
          .ref-title { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #0f766e; font-weight: 800; margin-bottom: 6px; display: block; }
          .ref-number { font-size: 26px; font-family: monospace; font-weight: 900; color: #047857; letter-spacing: 2px; }
          .btn { display: inline-block; padding: 14px 28px; border-radius: 30px; font-size: 15px; font-weight: 800; text-decoration: none; text-align: center; margin: 10px 6px; }
          .btn-primary { background: #0f766e; color: white !important; }
          .instructions-box { background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 14px; padding: 22px; margin: 25px 0; }
          .instructions-box h3 { margin-top: 0; color: #0f766e; font-size: 16px; font-weight: 800; }
          .instructions-box ol { margin: 0; padding-left: 20px; color: #374151; font-size: 14px; }
          .instructions-box li { margin-bottom: 10px; }
          .footer { background: #0f172a; padding: 25px; text-align: center; color: #94a3b8; font-size: 12px; }
          .footer p { margin: 4px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="header-badge">${badgeText}</div>
            <h1>Registration Confirmed!</h1>
          </div>
          <div class="content">
            <h2 class="greeting">Hi ${options.parentName}!</h2>
            <p class="lead">
              Your registration for <strong>${options.studentName}</strong> (${options.grade} Â· ${options.category}) from <strong>${options.country}</strong> in <strong>${compName}</strong> has been successfully received and recorded!
            </p>

            <div class="ref-card">
              <span class="ref-title">Your Official GCC Competition Reference Number</span>
              <div class="ref-number">${options.refNo}</div>
              <p style="font-size: 12px; color: #0f766e; margin: 8px 0 0 0;">Please keep this Reference Number safe for your story submission and competition queries.</p>
            </div>

            <div class="instructions-box">
              <h3>âœï¸ Story Writing Guidelines & Next Steps:</h3>
              <p style="margin: 0 0 12px 0; color: #115e59; font-weight: 700; font-size: 14px;">
                Theme: <em>&ldquo;Our Heritage, Our Story&rdquo;</em> (Six Countries. Many Cultures. One Shared Story.)
              </p>
              <ol>
                <li><strong>Assigned Category:</strong> <strong>${options.category}</strong> (${options.grade})</li>
                <li><strong>Word Count Target:</strong> ${wordGuide}</li>
                <li><strong>Original Work Only:</strong> The story must be 100% original, written by the student. Generative AI tools are strictly prohibited.</li>
                <li><strong>Languages:</strong> Submissions in English or Arabic are welcome.</li>
                <li><strong>Submission:</strong> If you did not provide the full story manuscript during registration, you can finalize and submit your manuscript using your Reference Number.</li>
              </ol>
              <div style="text-align: center; margin-top: 22px;">
                <a href="${submitUrl}" class="btn btn-primary" target="_blank" style="background:#0f766e;color:white !important;font-weight:800;">ðŸ“– Submit Story Online</a>
              </div>
            </div>

            <p style="font-size: 13px; color: #64748b; line-height: 1.6;">
              Every participant receives an official verifiable Kidrove Certificate of Participation. Category winners and outstanding stories will be recognized with Gold, Silver, and Bronze honours and featured in our Young Voices anthology.
            </p>
          </div>
          <div class="footer">
            <p><strong>KIDROVE Â· Young Voices of the GCC 2027</strong></p>
            <p>Theme: &ldquo;Our Heritage, Our Story&rdquo; Â· Empowering young voices across the Gulf.</p>
            <p>&copy; ${new Date().getFullYear()} Kidrove. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Hi ${options.parentName}!

Your registration for ${options.studentName} (${options.grade} Â· ${options.category}) from ${options.country} in ${compName} has been confirmed.

Your Reference Number: ${options.refNo}
Theme: "Our Heritage, Our Story"
Word Count Target: ${wordGuide}

Guidelines:
1. Stories must be 100% original and written by the student.
2. English or Arabic stories accepted.
3. Every participant receives an official Kidrove Certificate of Participation.

Submit your story manuscript: ${submitUrl}
    `.trim();

    await this.sendEmail({
      to: options.to,
      subject: `Registration Confirmed: ${options.refNo} â€” ${compName}`,
      html,
      text,
      attachments: options.attachments,
      notificationType: "essential",
    });
  }

  async sendNationalDayRegistrationEmail(
    options: NationalDayRegistrationEmailOptions,
  ): Promise<void> {
    const badgeText = options.competitionBadge || "ðŸ‡¦ðŸ‡ª Eid Al Etihad 2026";
    const compName = options.competitionName || "Eid Al Etihad Children's Art Competition 2026";
    const frontendUrl = config.frontendUrl || "http://localhost:5173";
    const submitUrl = options.submissionUrl || `${frontendUrl}/competitions/national-day-art-competition/submit?ref=${encodeURIComponent(options.refNo)}&email=${encodeURIComponent(String(options.to))}`;
    const downloadUrl = options.templateDownloadUrl || `${frontendUrl}/assets/eid-al-etihad-colouring-template.pdf`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; margin: 0; padding: 40px 20px; background-color: #f8fafc; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #059669 0%, #047857 100%); color: white; padding: 40px 30px; text-align: center; }
          .header-badge { display: inline-block; background: rgba(0,0,0,0.25); padding: 8px 16px; border-radius: 30px; font-size: 12px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 15px; border: 1px solid rgba(255,255,255,0.25); }
          .header h1 { margin: 0; font-size: 28px; font-weight: 800; }
          .content { padding: 35px 30px; background: #ffffff; }
          .greeting { font-size: 22px; font-weight: 800; color: #0f172a; margin-top: 0; }
          .lead { font-size: 15px; color: #475569; margin-bottom: 25px; }
          .ref-card { background: #FAF8F5; border: 2px dashed #d97706; border-radius: 16px; padding: 20px; text-align: center; margin: 25px 0; }
          .ref-title { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #78350f; font-weight: 800; margin-bottom: 6px; display: block; }
          .ref-number { font-size: 24px; font-family: monospace; font-weight: 900; color: #b45309; letter-spacing: 2px; }
          .btn { display: inline-block; padding: 14px 28px; border-radius: 30px; font-size: 15px; font-weight: 800; text-decoration: none; text-align: center; margin: 10px 6px; }
          .btn-primary { background: #059669; color: white !important; }
          .btn-secondary { background: #d97706; color: white !important; }
          .btn-warning { background: #f59e0b; color: #78350f !important; border: 1px solid #d97706; }
          .instructions-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 14px; padding: 20px; margin: 25px 0; }
          .instructions-box h3 { margin-top: 0; color: #166534; font-size: 16px; font-weight: 800; }
          .instructions-box ol { margin: 0; padding-left: 20px; color: #374151; font-size: 14px; }
          .instructions-box li { margin-bottom: 8px; }
          .footer { background: #0f172a; padding: 25px; text-align: center; color: #94a3b8; font-size: 12px; }
          .footer p { margin: 4px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="header-badge">${badgeText}</div>
            <h1>Registration Confirmed!</h1>
          </div>
          <div class="content">
            <h2 class="greeting">Hi ${escapeHtml(options.parentName)}!</h2>
            <p class="lead">
              Your registration for <strong>${escapeHtml(options.studentName)}</strong> (${escapeHtml(options.grade)} Â· ${escapeHtml(options.category)}) in the <strong>${compName}</strong> has been successfully received and entry fee paid.
            </p>

            <div class="ref-card">
              <span class="ref-title">Your Official Reference Number</span>
              <div class="ref-number">${options.refNo}</div>
              <p style="font-size: 12px; color: #64748b; margin: 8px 0 0 0;">Save this number! You will need it to upload the artwork before December 15, 2026.</p>
            </div>

            ${
              options.isLittleArtist
                ? `
            <div class="instructions-box">
              <h3>ðŸŽ¨ Phase 2 Instructions (Kindergarten to Grade 2):</h3>
              <p style="background: #fef3c7; border: 1px solid #f59e0b; padding: 10px 14px; border-radius: 8px; color: #92400e; font-size: 13px; font-weight: 700; margin: 10px 0 15px 0;">
                âš ï¸ <strong>Important Note:</strong> The colouring template PDF contains 3 design options. Please <u>choose and colour any ONE template only</u> of your choice (you do NOT need to colour all 3).
              </p>
              <ol>
                <li><strong>Download the Colouring Template:</strong> Print it on standard A4 paper.</li>
                <li><strong>Choose Any ONE Template:</strong> Pick 1 of the 3 templates in the PDF that your child likes best.</li>
                <li><strong>Colour Offline:</strong> Student colours the selected template using crayons, oil pastels, pencils, or paints.</li>
                <li><strong>Take a Photo or Scan:</strong> Take a clear top-down photo or flatbed scan (&lt;1 MB, JPG/PNG/PDF).</li>
                <li><strong>Submit Before 15 Dec 2026:</strong> Visit our submission portal, enter your Ref No, and upload your single completed template.</li>
              </ol>
              <div style="text-align: center; margin-top: 20px;">
                <a href="${downloadUrl}" class="btn btn-primary" target="_blank">ðŸ“¥ Download Colouring Template PDF</a>
                <a href="${submitUrl}" class="btn btn-warning" target="_blank" style="background:#f59e0b;color:#78350f !important;font-weight:800;">ðŸŽ¨ Submit Artwork Online</a>
              </div>
            </div>
            `
                : `
            <div class="instructions-box" style="background: #eff6ff; border-color: #bfdbfe;">
              <h3 style="color: #1e40af;">ðŸŽ¨ Phase 2 Instructions (Grades 3 to 12):</h3>
              <ol>
                <li><strong>Create Original Artwork:</strong> Draw or paint traditional artwork on the theme <em>"My UAE, My Pride"</em>.</li>
                <li><strong>Strict Traditional Art:</strong> AI generation, digital drawing, or traced internet photos are not allowed.</li>
                <li><strong>Photograph or Scan:</strong> Capture a clear photo or scan (&lt;1 MB, JPG/PNG/PDF).</li>
                <li><strong>Submit Before 15 Dec 2026:</strong> Click below to upload your artwork whenever ready.</li>
              </ol>
              <div style="text-align: center; margin-top: 20px;">
                <a href="${submitUrl}" class="btn btn-secondary" target="_blank">ðŸŽ¨ Submit Artwork Online</a>
              </div>
            </div>
            `
            }
          </div>
          <div class="footer">
            <p><strong>KIDROVE Â· Eid Al Etihad Children's Art Competition 2026</strong></p>
            <p>Theme: "My UAE, My Pride" Â· Inspiring the young creators of the UAE.</p>
            <p>&copy; ${new Date().getFullYear()} Kidrove. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Hi ${options.parentName}!

Your registration for ${options.studentName} (${options.grade} Â· ${options.category}) in ${compName} has been confirmed.

Your Reference Number: ${options.refNo}
Save this reference number to upload artwork.

${options.isLittleArtist ? `Kindergarten to Grade 2 Instructions:
PLEASE NOTE: The downloaded PDF contains 3 design options. Choose ANY ONE template only to colour (you do NOT need to colour all 3).
1. Download the Colouring Template: ${downloadUrl}
2. Pick any 1 of the 3 templates and colour offline using traditional crayons, oil pastels, or pencils.
3. Photograph or scan (<1 MB).
4. Upload at: ${submitUrl} before 15 December 2026.` : `Grades 3 to 12 Instructions:
1. Create original traditional artwork on "My UAE, My Pride".
2. Photograph or scan (<1 MB).
3. Upload at: ${submitUrl} before 15 December 2026.`}

Deadline for artwork submission: 15 December 2026.
    `.trim();

    await this.sendEmail({
      to: options.to,
      subject: `Registration Confirmed: ${options.refNo} â€” ${compName}`,
      html,
      text,
      attachments: options.attachments,
      notificationType: "essential",
    });
  }

  /**
   * Send reminder email to participants who have not submitted their artwork / story / reel yet
   */
  async sendCompetitionSubmissionReminder(
    options: CompetitionSubmissionReminderOptions,
  ): Promise<void> {
    const frontendUrl = config.frontendUrl || "http://localhost:5173";

    let defaultBadge = "ðŸ‡¦ðŸ‡ª Eid Al Etihad 2026";
    let defaultCompName = "Eid Al Etihad Children's Art Competition 2026";
    let defaultDeadline = "15 December 2026";
    let defaultSubmitUrl = `${frontendUrl}/competitions/national-day-art-competition/submit?ref=${encodeURIComponent(options.refNo)}&email=${encodeURIComponent(String(options.to))}`;
    let itemNoun = "artwork";

    if (options.competitionType === "young-voices-gcc") {
      defaultBadge = "âœ¨ Young Voices of the GCC 2027";
      defaultCompName = "Young Voices of the GCC Short Story Competition 2027";
      defaultDeadline = "31 January 2027";
      defaultSubmitUrl = `${frontendUrl}/competitions/young-voices-of-the-gcc/submit?ref=${encodeURIComponent(options.refNo)}&email=${encodeURIComponent(String(options.to))}`;
      itemNoun = "story manuscript";
    } else if (options.competitionType === "gcc-reel-challenge") {
      defaultBadge = "ðŸŒ™ GCC Reel Challenge 2027";
      defaultCompName = "Ramadan & Eid Through My Lens â€” Mobile Reel Competition";
      defaultDeadline = "28 February 2027";
      defaultSubmitUrl = `${frontendUrl}/competitions/gcc-reel-challenge/submit?ref=${encodeURIComponent(options.refNo)}&email=${encodeURIComponent(String(options.to))}`;
      itemNoun = "reel video";
    }

    const badgeText = options.competitionBadge || defaultBadge;
    const compName = options.competitionName || defaultCompName;
    const deadline = options.submissionDeadline || defaultDeadline;
    const submitUrl = options.submissionUrl || defaultSubmitUrl;
    const downloadUrl = options.templateDownloadUrl || `${frontendUrl}/assets/eid-al-etihad-colouring-template.pdf`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; margin: 0; padding: 40px 20px; background-color: #f8fafc; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%); color: white; padding: 40px 30px; text-align: center; }
          .header-badge { display: inline-block; background: rgba(0,0,0,0.25); padding: 8px 16px; border-radius: 30px; font-size: 12px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 15px; border: 1px solid rgba(255,255,255,0.25); }
          .header h1 { margin: 0; font-size: 26px; font-weight: 800; }
          .content { padding: 35px 30px; background: #ffffff; }
          .greeting { font-size: 20px; font-weight: 800; color: #0f172a; margin-top: 0; }
          .lead { font-size: 15px; color: #475569; margin-bottom: 20px; }
          .urgent-banner { background: #fef3c7; border: 2px solid #f59e0b; border-radius: 14px; padding: 18px 20px; text-align: center; margin: 20px 0; }
          .urgent-title { color: #92400e; font-weight: 800; font-size: 16px; margin: 0 0 6px 0; }
          .urgent-date { color: #b45309; font-weight: 900; font-size: 18px; margin: 0; }
          .ref-card { background: #FAF8F5; border: 2px dashed #d97706; border-radius: 16px; padding: 20px; text-align: center; margin: 25px 0; }
          .ref-title { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #78350f; font-weight: 800; margin-bottom: 6px; display: block; }
          .ref-number { font-size: 24px; font-family: monospace; font-weight: 900; color: #b45309; letter-spacing: 2px; }
          .btn { display: inline-block; padding: 14px 28px; border-radius: 30px; font-size: 15px; font-weight: 800; text-decoration: none; text-align: center; margin: 10px 6px; }
          .btn-primary { background: #059669; color: white !important; }
          .btn-action { background: #d97706; color: white !important; }
          .instructions-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 14px; padding: 20px; margin: 25px 0; }
          .instructions-box h3 { margin-top: 0; color: #166534; font-size: 16px; font-weight: 800; }
          .footer { background: #0f172a; padding: 25px; text-align: center; color: #94a3b8; font-size: 12px; }
          .footer p { margin: 4px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="header-badge">${badgeText}</div>
            <h1>Have you not submitted your ${itemNoun} yet?</h1>
          </div>
          <div class="content">
            <h2 class="greeting">Hi ${escapeHtml(options.parentName)}!</h2>
            <p class="lead">
              We noticed that the submission for <strong>${escapeHtml(options.studentName)}</strong>${options.grade ? ` (${escapeHtml(options.grade)})` : ""} in the <strong>${compName}</strong> is still pending. Don't miss out on having your child participate!
            </p>

            <div class="urgent-banner">
              <div class="urgent-title">â° LAST DATE OF SUBMISSION</div>
              <div class="urgent-date">${deadline}</div>
            </div>

            <div class="ref-card">
              <span class="ref-title">Your Official Reference Number</span>
              <div class="ref-number">${options.refNo}</div>
              <p style="font-size: 12px; color: #64748b; margin: 8px 0 0 0;">Use this Reference Number to upload the ${itemNoun}.</p>
            </div>

            ${
              options.competitionType === "national-day" && options.isLittleArtist
                ? `
            <div class="instructions-box">
              <h3>ðŸŽ¨ Little Artists (Kindergarten to Grade 2):</h3>
              <p style="background: #fef3c7; border: 1px solid #f59e0b; padding: 10px 14px; border-radius: 8px; color: #92400e; font-size: 13px; font-weight: 700; margin: 10px 0 15px 0;">
                âš ï¸ <strong>Note:</strong> Download the colouring template, choose and colour any ONE template, and upload the photo before ${deadline}.
              </p>
              <div style="text-align: center; margin-top: 20px;">
                <a href="${downloadUrl}" class="btn btn-primary" target="_blank">ðŸ“¥ Download Colouring Template</a>
                <a href="${submitUrl}" class="btn btn-action" target="_blank">ðŸŽ¨ Submit Artwork Online Now</a>
              </div>
            </div>
            `
                : `
            <div style="text-align: center; margin: 30px 0;">
              <a href="${submitUrl}" class="btn btn-action" style="background:#059669;padding:16px 36px;font-size:16px;" target="_blank">
                ðŸ‘‰ Click Here to Submit Your ${itemNoun.toUpperCase()}
              </a>
              <p style="font-size: 13px; color: #64748b; margin-top: 10px;">
                Direct link: <a href="${submitUrl}" style="color:#059669;word-break:break-all;">${submitUrl}</a>
              </p>
            </div>
            `
            }

            <p style="font-size: 14px; color: #64748b; line-height: 1.6;">
              Please make sure your ${itemNoun} is ready and uploaded before the deadline (${deadline}). If you have already submitted or have any questions, feel free to reply to this email.
            </p>
          </div>
          <div class="footer">
            <p><strong>KIDROVE Â· ${compName}</strong></p>
            <p>&copy; ${new Date().getFullYear()} Kidrove. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Hi ${options.parentName}!

Have you not submitted your ${itemNoun} yet?

We noticed that the submission for ${options.studentName}${options.grade ? ` (${options.grade})` : ""} in ${compName} is still pending.

LAST DATE OF SUBMISSION: ${deadline}

Your Reference Number: ${options.refNo}

Submit your ${itemNoun} here:
${submitUrl}

Please ensure your ${itemNoun} is uploaded before ${deadline}.
    `.trim();

    await this.sendEmail({
      to: options.to,
      subject: `Have you not submitted your ${itemNoun} yet? (Ref: ${options.refNo}) â€” ${compName}`,
      html,
      text,
      notificationType: "essential",
    });
  }

  /**
   * Test current transporter connection
   */
  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      await this.transporter.verify();
      return {
        success: true,
        message: "SMTP connection verified successfully",
      };
    } catch (error: any) {
      return { success: false, message: error?.message || "Connection failed" };
    }
  }

  /**
   * Test connection with custom SMTP settings (for admin settings page)
   */
  async testConnectionWithSettings(settings: {
    host: string;
    port: number;
    username: string;
    password: string;
  }): Promise<{ success: boolean; message: string }> {
    const testTransporter = this.buildTransporter(settings);
    try {
      await testTransporter.verify();
      return {
        success: true,
        message: `SMTP connection to ${settings.host}:${settings.port} verified`,
      };
    } catch (error: any) {
      return { success: false, message: error?.message || "Connection failed" };
    }
  }

  /**
   * Send a test email using current transporter
   */
  async sendTestEmail(
    to: string,
    subject: string,
    body: string,
  ): Promise<void> {
    const brand = this.getBrand();
    const html = `
      <!DOCTYPE html><html><body style="font-family:Arial,sans-serif;padding:20px;">
        <h2 style="color:#10b981;">Test Email â€” ${brand.appName}</h2>
        <p>${body}</p>
        <hr style="border-color:#eee;"/>
        <p style="color:#999;font-size:12px;">Sent from ${brand.appName} Admin Panel</p>
      </body></html>
    `;
    await this.sendEmail({ to, subject, html });
  }
}

// Export singleton instance
export const emailService = new EmailService();
export default emailService;
