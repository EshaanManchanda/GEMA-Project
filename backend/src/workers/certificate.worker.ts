import { Worker, Job } from "bullmq";
import Handlebars from "handlebars";
import QRCode from "qrcode";
import {
  QUEUE_NAMES,
  bullMQConnection,
  QUEUE_PREFIX,
  areQueuesEnabled,
} from "../config/queue";
import { WORKER_TUNING } from "../config/workerTuning";
import Certificate, {
  Template,
  AuditLog,
  CertificateRequest,
  ITemplate,
  ITemplateField,
} from "../models/Certificate";
import { emailService } from "../services/email.service";
import { MediaService } from "../services/media.service";
import logger from "../config/logger";
import {
  downloadFileAsAttachment,
  safePdfFilename,
} from "../utils/emailAttachment.util";
import {
  dispatch,
  CommunicationJobType,
} from "../services/communication/communication.service";
import {
  CommunicationChannel,
  CommunicationCategory,
  NotificationTemplateKey,
} from "../models/index";

export interface CertificateJobData {
  certificateId: string;
  requestId?: string;
  templateId?: string;
  recipient: { name: string; email: string };
  data: Record<string, any>;
  options?: { sendEmail?: boolean };
}

// ─── Handlebars helpers ───────────────────────────────────────────────────────

Handlebars.registerHelper("upper", (str: string) =>
  String(str ?? "").toUpperCase(),
);
Handlebars.registerHelper("lower", (str: string) =>
  String(str ?? "").toLowerCase(),
);
Handlebars.registerHelper("date", (d: string | Date) => {
  const date = d ? new Date(d) : new Date();
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
});
Handlebars.registerHelper("year", () => new Date().getFullYear());
Handlebars.registerHelper(
  "default",
  (val: any, fallback: string) => val ?? fallback,
);

// ─── Worker ───────────────────────────────────────────────────────────────────

let certificateWorker: Worker | null = null;

/**
 * Starts the certificate Worker. Only the worker process (workers/run.ts) calls this. The API imports this
 * module for renderCertificate / buildCertEmailHtml, and it used to start a Worker as an import side effect:
 * a second consumer inside the web server with no error throttle, which on a full Redis spun in a busy loop.
 */
export function createCertificateWorker(): Worker | null {
  if (!areQueuesEnabled) return null;
  certificateWorker ??= new Worker(
      QUEUE_NAMES.CERTIFICATE_GENERATION,
      async (job: Job<CertificateJobData>) => {
        const {
          certificateId,
          requestId,
          templateId,
          recipient,
          data,
          options,
        } = job.data;

        logger.info(`Processing certificate job ${job.id}`, { certificateId });

        await Certificate.findByIdAndUpdate(certificateId, {
          status: "generating",
          $push: { history: { event: "generation_started", at: new Date() } },
        });

        // Increment request progress counter
        if (requestId) {
          await CertificateRequest.findByIdAndUpdate(requestId, {
            status: "in_progress",
          });
        }

        try {
          if (!templateId) {
            throw new Error(
              "No templateId provided — cannot generate certificate",
            );
          }

          const template = await Template.findById(templateId);
          if (!template) throw new Error("Certificate template not found");

          // Build QR verification URL and generate QR image
          const baseUrl = process.env.FRONTEND_URL || "http://localhost:3000";
          const cert =
            await Certificate.findById(certificateId).select("serialNumber");
          let qrData: string | undefined;
          let qrCodeUrl: string | undefined;

          if (cert?.serialNumber) {
            qrData = `${baseUrl}/certificates/verify/${cert.serialNumber}`;
            qrCodeUrl = await QRCode.toDataURL(qrData, {
              width: 200,
              margin: 1,
            });
          }

          const pdfUrl = await renderCertificate(template, {
            ...data,
            recipientName: recipient.name,
            recipientEmail: recipient.email,
            issuedDate: new Date().toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
            qrCode: qrCodeUrl || "",
            qrData: qrData || "",
            serialNumber: cert?.serialNumber || "",
          });

          if (!pdfUrl) throw new Error("Certificate rendering produced no URL");

          await Certificate.findByIdAndUpdate(certificateId, {
            status: "generated",
            pdfUrl,
            qrData,
            qrCodeUrl,
            issuedAt: new Date(),
            $push: {
              history: { event: "generation_complete", at: new Date() },
            },
          });

          // Audit log
          await AuditLog.create({
            action: "certificate.generated",
            entityType: "Certificate",
            entityId: certificateId,
            meta: { templateId, recipientEmail: recipient.email },
          });

          // Update request progress
          if (requestId) {
            await CertificateRequest.findByIdAndUpdate(requestId, {
              $inc: { "progress.processed": 1 },
            });
          }

          // WhatsApp certificate_issued (fire-and-forget — generation/email
          // already succeeded above, a notification failure must not fail the job).
          (async () => {
            try {
              const issuedCert = await Certificate.findById(certificateId)
                .populate("eventId", "title")
                .populate("userId", "phone");
              const phone = (issuedCert?.userId as any)?.phone;
              if (!phone) return;

              await dispatch({
                jobType: CommunicationJobType.WHATSAPP_TEMPLATE,
                channel: CommunicationChannel.WHATSAPP,
                category: CommunicationCategory.TRANSACTIONAL,
                templateKey: NotificationTemplateKey.CERTIFICATE_ISSUED,
                to: phone,
                vars: {
                  student_name: recipient.name,
                  competition_name: (issuedCert?.eventId as any)?.title || "your event",
                  certificate_link: pdfUrl,
                },
                refs: { userId: String(issuedCert?.userId), certificateId },
              });
            } catch (err) {
              logger.error(
                `WhatsApp certificate_issued dispatch failed for certificate ${certificateId}:`,
                err,
              );
            }
          })();

          if (options?.sendEmail) {
            const certDoc = await Certificate.findById(certificateId).populate(
              "eventId",
              "title",
            );
            const eventTitle = (certDoc?.eventId as any)?.title || "Event";

            try {
              const pdfFilename = safePdfFilename(
                recipient.name,
                cert?.serialNumber,
              );
              const attachment = pdfUrl
                ? await downloadFileAsAttachment(pdfUrl, pdfFilename, {
                    expectedType: "application/pdf",
                  })
                : null;

              const medalValue = (cert as any)?.metadata?.medal || cert?.certificateTypeSlug || "";
              const isNationalDay =
                eventTitle.toLowerCase().includes("national day") ||
                eventTitle.toLowerCase().includes("eid al etihad");
              const isWinner =
                !!medalValue &&
                ["trophy", "gold", "silver", "bronze"].some((k) =>
                  medalValue.toLowerCase().includes(k),
                );
              const emailSubject = isNationalDay
                ? isWinner
                  ? "Congratulations! You Are a Winner – Kidrove National Day Art Competition 2026"
                  : "Thank You for Participating – Your Certificate is Attached!"
                : `Your Certificate — ${eventTitle}`;

              const messageId = await emailService.sendEmail({
                to: recipient.email,
                subject: emailSubject,
                html: buildCertEmailHtml(
                  recipient.name,
                  eventTitle,
                  cert?.serialNumber,
                  pdfUrl,
                  qrData,
                  medalValue,
                ),
                attachments: attachment ? [attachment] : undefined,
              });

              if (
                typeof messageId === "string" &&
                messageId.startsWith("dev-email-")
              ) {
                throw new Error(
                  "SMTP delivery failed (dev fallback active). Check email host/user/password and from address.",
                );
              }

              await Certificate.findByIdAndUpdate(certificateId, {
                status: "emailed",
                $push: { history: { event: "email_sent", at: new Date() } },
              });

              await AuditLog.create({
                action: "certificate.emailed",
                entityType: "Certificate",
                entityId: certificateId,
                meta: { to: recipient.email, messageId },
              });
            } catch (emailErr: any) {
              // Keep certificate as generated if PDF succeeded; record email failure separately.
              logger.error("Certificate email send failed", {
                certificateId,
                to: recipient.email,
                error: emailErr?.message || String(emailErr),
              });

              await Certificate.findByIdAndUpdate(certificateId, {
                $push: {
                  history: {
                    event: "email_failed",
                    meta: { error: emailErr?.message || String(emailErr) },
                    at: new Date(),
                  },
                },
              });

              await AuditLog.create({
                action: "certificate.email_failed",
                entityType: "Certificate",
                entityId: certificateId,
                meta: {
                  to: recipient.email,
                  error: emailErr?.message || String(emailErr),
                },
              });
            }
          }

          logger.info(`Certificate job ${job.id} complete`, { certificateId });
        } catch (err: any) {
          logger.error(`Certificate job ${job.id} failed`, {
            certificateId,
            error: err.message,
          });

          await Certificate.findByIdAndUpdate(certificateId, {
            status: "failed",
            failureReason: err.message,
            $push: {
              history: {
                event: "generation_failed",
                meta: { error: err.message },
                at: new Date(),
              },
            },
          });

          await AuditLog.create({
            action: "certificate.failed",
            entityType: "Certificate",
            entityId: certificateId,
            meta: { error: err.message },
          });

          if (requestId) {
            await CertificateRequest.findByIdAndUpdate(requestId, {
              $inc: { "progress.failed": 1 },
            });
          }

          throw err;
        }
      },
      {
        prefix: QUEUE_PREFIX, connection: bullMQConnection!,
        concurrency: WORKER_TUNING.CERTIFICATE_GENERATION.CONCURRENCY,
      },
    );
  return certificateWorker;
}

// ─── Puppeteer browser lifecycle ─────────────────────────────────────────────
// Launching Chromium per job costs ~1-2s; since concurrency is 1 there's no
// contention, so one browser instance is kept alive across jobs and only
// relaunched if it crashes or disconnects.

let sharedBrowser: import("puppeteer").Browser | null = null;

async function launchBrowser(): Promise<import("puppeteer").Browser> {
  const puppeteer = await import("puppeteer");
  return puppeteer.default.launch({
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
    ],
    headless: true,
  });
}

async function getBrowser(): Promise<import("puppeteer").Browser> {
  if (sharedBrowser && sharedBrowser.connected) {
    return sharedBrowser;
  }
  sharedBrowser = await launchBrowser();
  sharedBrowser.on("disconnected", () => {
    sharedBrowser = null;
  });
  return sharedBrowser;
}

export async function closeCertificateBrowser(): Promise<void> {
  if (sharedBrowser) {
    await sharedBrowser.close().catch(() => {});
    sharedBrowser = null;
  }
}

// ─── Render ───────────────────────────────────────────────────────────────────

export async function renderCertificate(
  template: ITemplate,
  data: Record<string, any>,
): Promise<string | undefined> {
  const html =
    template.mode === "visual"
      ? buildVisualHtml(template, data)
      : buildHtmlTemplate(template.html || "", template.css, data);

  if (!html) throw new Error("Certificate rendering produced empty content");

  const orientation = template.defaultOptions?.orientation ?? "landscape";
  const pdfBuf = await htmlToPdf(
    html,
    template.canvasWidth ?? 1240,
    template.canvasHeight ?? 877,
    orientation,
  );

  if (!pdfBuf?.length) {
    throw new Error("Generated certificate PDF is empty — aborting upload");
  }

  const mockFile: Express.Multer.File = {
    fieldname: "file",
    originalname: "certificate.pdf",
    encoding: "7bit",
    mimetype: "application/pdf",
    size: pdfBuf.length,
    buffer: pdfBuf,
    destination: "",
    filename: "",
    path: "",
    stream: null as any,
  };

  const mediaAsset = await new MediaService().uploadMedia(mockFile, {
    category: "document",
    folder: "certificates",
    tags: ["certificate"],
  });

  return mediaAsset.url;
}

async function htmlToPdf(
  html: string,
  widthPx: number,
  heightPx: number,
  orientation?: "portrait" | "landscape",
): Promise<Buffer> {
  const renderOnce = async (): Promise<Buffer> => {
    let page: any = null;
    try {
      const browser = await getBrowser();
      page = await browser.newPage();
      await page.setViewport({ width: widthPx, height: heightPx });
      // domcontentloaded avoids hanging on slow/external image loads
      await page.setContent(html, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });
      // Wait for all <img> elements to settle before capturing
      await page.evaluate(() =>
        Promise.all(
          Array.from(document.images)
            .filter((img) => !img.complete)
            .map(
              (img) =>
                new Promise<void>((resolve) => {
                  img.onload = img.onerror = () => resolve();
                }),
            ),
        ),
      );

      const pdfOptions: any = {
        width: `${widthPx}px`,
        height: `${heightPx}px`,
        printBackground: true,
        margin: { top: "0", right: "0", bottom: "0", left: "0" },
      };

      // Handle orientation
      if (orientation === "portrait") {
        // Swap dimensions for portrait - PDF output dimensions are swapped
        pdfOptions.width = `${heightPx}px`;
        pdfOptions.height = `${widthPx}px`;
        pdfOptions.pageOrientation = "portrait";
      } else {
        pdfOptions.pageOrientation = "landscape";
      }

      const pdf = await page.pdf(pdfOptions);
      return Buffer.from(pdf);
    } finally {
      if (page) {
        await page.close().catch(() => {});
      }
    }
  };

  try {
    return await renderOnce();
  } catch (error: any) {
    const message = error?.message || String(error || "");
    if (
      /connection closed|page has been closed|target closed|protocol error/i.test(
        message,
      )
    ) {
      return await renderOnce();
    }

    throw error;
  }
}

function buildHtmlTemplate(
  html: string,
  css: string | undefined,
  data: Record<string, any>,
): string {
  const compiled = Handlebars.compile(html, { noEscape: true });
  if (!css) return compiled(data);
  return html.includes("</head>")
    ? compiled({ ...data, __css: css }).replace(
        "</head>",
        `<style>${css}</style></head>`,
      )
    : `<style>${css}</style>${compiled(data)}`;
}

function buildVisualHtml(
  template: ITemplate,
  data: Record<string, any>,
): string {
  const {
    backgroundImageUrl,
    canvasWidth = 1240,
    canvasHeight = 877,
    fields = [],
    defaultOptions,
  } = template;
  const orientation = defaultOptions?.orientation ?? "landscape";

  // Swap dimensions for portrait orientation
  const effectiveWidth =
    orientation === "portrait" ? canvasHeight : canvasWidth;
  const effectiveHeight =
    orientation === "portrait" ? canvasWidth : canvasHeight;

  // Define font family mappings for web-safe fonts
  const fontFamilyMap: Record<string, string> = {
    serif: 'Georgia, "Times New Roman", Times, serif',
    "sans-serif": "Arial, Helvetica, sans-serif",
    monospace: '"Courier New", Courier, monospace',
    "Georgia, serif": "Georgia, serif",
    "'Times New Roman', serif": '"Times New Roman", Times, serif',
    "Arial, sans-serif": "Arial, sans-serif",
  };

  const fieldHtml = fields
    .map((f: ITemplateField) => {
      const value = resolveFieldValue(f, data);
      const qrSize = f.width || 80;

      if (f.type === "qr") {
        const styles = [
          `position:absolute`,
          `left:${f.x}%`,
          `top:${f.y}%`,
          `transform:translate(-50%,-50%)`,
          `width:${qrSize}px`,
          `height:${qrSize}px`,
        ].join(";");
        return `<img src="${value}" style="${styles}" alt="QR Code" />`;
      }

      // Get font family with proper fallback
      const fontFamily = f.fontFamily
        ? fontFamilyMap[f.fontFamily] || f.fontFamily
        : "";

      // Get text alignment - ensure it's valid CSS
      const textAlign = f.textAlign || "center";

      // Get font weight - ensure it's valid CSS
      const fontWeight = f.fontWeight === "bold" ? "bold" : "normal";

      // Get color with fallback
      const color = f.color || "#000000";

      // Get font size with fallback
      const fontSize = f.fontSize || 24;

      const styles = [
        `position:absolute`,
        `left:${f.x}%`,
        `top:${f.y}%`,
        `transform:translate(-50%,-50%)`,
        `font-size:${fontSize}px`,
        `font-weight:${fontWeight}`,
        `color:${color}`,
        fontFamily ? `font-family:${fontFamily}` : "",
        `text-align:${textAlign}`,
        `white-space:nowrap`,
        `line-height:1.2`,
        `width:auto`,
        `max-width:300px`,
      ]
        .filter(Boolean)
        .join("; ");

      return `<div style="${styles}">${escapeHtml(String(value ?? ""))}</div>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:${effectiveWidth}px;height:${effectiveHeight}px;overflow:hidden;background:#fff;margin:0;padding:0}
  .canvas{position:relative;width:${effectiveWidth}px;height:${effectiveHeight}px;overflow:hidden;margin:0;padding:0}
  .bg{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;display:block}
  .field{transform:translate(-50%,-50%)}
</style>
</head>
<body>
<div class="canvas">
  ${backgroundImageUrl ? `<img class="bg" src="${backgroundImageUrl}" alt="" />` : ""}
  ${fieldHtml}
</div>
</body>
</html>`;
}

function resolveFieldValue(
  field: ITemplateField,
  data: Record<string, any>,
): any {
  const keyMap: Record<string, string> = {
    recipientName: data.recipientName,
    studentName: data.studentName || data.recipientName,
    schoolName: data.schoolName,
    serialNumber: data.serialNumber,
    issuedDate: data.issuedDate,
    qrCode: data.qrCode,
    eventTitle: data.eventTitle,
  };
  if (field.type === "qr") return data.qrCode || "";
  return keyMap[field.key] ?? data[field.key] ?? field.label;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ─── Email HTML ───────────────────────────────────────────────────────────────

export function buildCertEmailHtml(
  name: string,
  eventTitle: string,
  serial?: string,
  url?: string,
  verifyUrl?: string,
  medal?: string,
): string {
  const isKidrove = eventTitle.toLowerCase().includes("kidrove") || eventTitle.toLowerCase().includes("competition") || !eventTitle.toLowerCase().includes("gema");
  const gradient = "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)";
  const brandName = "Kidrove";
  const btnColor = "#ea580c";

  // Format medal nicely
  let medalTitle = "Certificate of Participation";
  let medalIcon = "🎖️";
  if (medal) {
    const norm = medal.toLowerCase();
    if (norm.includes("trophy")) {
      medalTitle = "Trophy Winner";
      medalIcon = "🏆";
    } else if (norm.includes("gold")) {
      medalTitle = "Gold Medal Winner";
      medalIcon = "🥇";
    } else if (norm.includes("silver")) {
      medalTitle = "Silver Medal Winner";
      medalIcon = "🥈";
    } else if (norm.includes("bronze")) {
      medalTitle = "Bronze Medal Winner";
      medalIcon = "🥉";
    } else if (norm.includes("participation")) {
      medalTitle = "Certificate of Participation";
      medalIcon = "🎖️";
    } else {
      medalTitle = medal.charAt(0).toUpperCase() + medal.slice(1);
    }
  }

  const isNationalDay =
    eventTitle.toLowerCase().includes("national day") ||
    eventTitle.toLowerCase().includes("eid al etihad");
  const isWinner =
    !!medal &&
    ["trophy", "gold", "silver", "bronze"].some((k) =>
      medal.toLowerCase().includes(k),
    );

  // Clean competition title (removes awkward quotes / subtitles)
  const cleanEventTitle = (eventTitle || "Kidrove AI Art Competition 2026").replace(/\s*\([^)]*\)/g, "").trim();

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <meta name="color-scheme" content="light">
      <meta name="supported-color-schemes" content="light">
      <title>Your Official Certificate</title>
      <style>
        /* Base resets */
        body, table, td, p, a, li, blockquote { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
        img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
        table { border-collapse: collapse !important; }
        body { margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #f1f5f9; }

        /* Responsive Breakpoints */
        @media only screen and (max-width: 600px) {
          .email-container { width: 100% !important; max-width: 100% !important; border-radius: 0 !important; }
          .header-banner { padding: 30px 18px !important; }
          .header-title { font-size: 26px !important; }
          .content-body { padding: 24px 18px !important; }
          .card-inner { padding: 16px !important; }
          .card-table-label { width: 40% !important; font-size: 13px !important; }
          .card-table-value { font-size: 13px !important; }
          .comp-col-text { display: block !important; width: 100% !important; margin-bottom: 12px !important; }
          .comp-col-btn { display: block !important; width: 100% !important; text-align: left !important; margin-left: 0 !important; }
          .btn-block { display: block !important; width: 100% !important; text-align: center !important; box-sizing: border-box !important; }
        }
      </style>
    </head>
    <body style="margin:0;padding:20px 0;background-color:#f1f5f9;font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;line-height:1.6;color:#1e293b;">
      <center style="width:100%;background-color:#f1f5f9;padding:10px 0;">
        <div class="email-container" style="max-width:580px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.06);border:1px solid #e2e8f0;text-align:left;">
          
          <!-- Header Banner -->
          <div class="header-banner" style="background:${gradient};color:#ffffff;padding:38px 24px;text-align:center;">
            <div style="display:inline-block;background:rgba(255,255,255,0.22);padding:6px 16px;border-radius:24px;font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;margin-bottom:12px;border:1px solid rgba(255,255,255,0.35);">
              ${medalIcon} ${medalTitle}
            </div>
            <h1 class="header-title" style="margin:0;font-size:30px;font-weight:900;line-height:1.2;letter-spacing:-0.5px;color:#ffffff;">
              Congratulations! 🎨
            </h1>
            <p style="margin:8px 0 0;opacity:0.95;font-size:15px;font-weight:600;color:#ffffff;">
              ${cleanEventTitle}
            </p>
          </div>
          
          <div class="content-body" style="padding:30px 24px;background:#ffffff;">
            <h2 style="font-size:20px;font-weight:800;color:#0f172a;margin:0 0 12px 0;">Dear ${name},</h2>
            ${
              isNationalDay
                ? isWinner
                  ? `<p style="font-size:15px;color:#0f172a;font-weight:700;margin:0 0 14px 0;">Congratulations on your outstanding achievement!</p>
            <p style="font-size:15px;color:#475569;margin:0 0 14px 0;line-height:1.6;">
              We are delighted to inform you that you have won an award in the <strong>Kidrove Eid Al Etihad National Day Art Competition 2026 – My UAE, My Pride!</strong>
            </p>
            <p style="font-size:15px;color:#475569;margin:0 0 14px 0;line-height:1.6;">
              Your creativity, imagination and artistic effort have truly impressed us. We are proud to recognise your achievement and hope this experience inspires you to continue exploring your artistic talents.
            </p>
            <p style="font-size:15px;color:#475569;margin:0 0 18px 0;line-height:1.6;">
              Your <strong>Winner's Certificate</strong> is attached to this email. You can download and save it as a record of your achievement.
            </p>
            <div style="background:#fffbeb;border-radius:12px;padding:16px 18px;margin:18px 0;border:1px solid #fde68a;border-left:4px solid #f59e0b;">
              <p style="margin:0 0 6px;font-size:13px;font-weight:800;color:#92400e;text-transform:uppercase;letter-spacing:0.5px;">A Special Note About Your Award</p>
              <p style="margin:0;font-size:14px;color:#78350f;line-height:1.5;">
                Your medal and physical award will be dispatched to your school and are expected to reach the school by <strong>mid-March 2027</strong>. Your school will coordinate with you regarding the collection of your award.
              </p>
            </div>`
                  : `<p style="font-size:15px;color:#0f172a;font-weight:700;margin:0 0 14px 0;">Congratulations on completing the Kidrove Eid Al Etihad National Day Art Competition 2026 – My UAE, My Pride!</p>
            <p style="font-size:15px;color:#475569;margin:0 0 14px 0;line-height:1.6;">
              Thank you for being a part of this competition and sharing your creativity with us. We truly appreciate the time, effort and imagination you put into your artwork.
            </p>
            <p style="font-size:15px;color:#475569;margin:0 0 14px 0;line-height:1.6;">
              Although you may not have received an award this time, remember that every competition is an opportunity to learn, explore your talents and become better. Participation itself is an achievement, and we encourage you to keep creating, experimenting and expressing your ideas.
            </p>
            <p style="font-size:15px;color:#475569;margin:0 0 18px 0;line-height:1.6;">
              Your <strong>Certificate of Participation</strong> is attached to this email. You can download and save it for your records.
            </p>`
                : `<p style="font-size:15px;color:#475569;margin:0 0 20px 0;line-height:1.6;">
              We are proud to present your official Certificate for showcasing your imagination and creativity in the <strong>${cleanEventTitle}</strong>.
              ${medal ? `<br/><br/>🎉 Extraordinary congratulations on achieving the <strong>${medalTitle}</strong>!` : ''}
            </p>`
            }
            
            <!-- Participant & Award Summary -->
            <div class="card-inner" style="background:#f8fafc;border-radius:14px;padding:18px 20px;margin:22px 0;border:1px solid #e2e8f0;border-left:4px solid ${btnColor};">
              <span style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#64748b;font-weight:800;margin-bottom:10px;display:block;">Certificate Information</span>
              <table style="width:100%;border-collapse:collapse;">
                <tr>
                  <td class="card-table-label" style="padding:8px 0;border-bottom:1px dashed #cbd5e1;color:#64748b;font-weight:600;font-size:13px;width:35%;">Participant</td>
                  <td class="card-table-value" style="padding:8px 0;border-bottom:1px dashed #cbd5e1;color:#0f172a;font-weight:800;font-size:14px;text-align:right;">${name}</td>
                </tr>
                <tr>
                  <td class="card-table-label" style="padding:8px 0;border-bottom:1px dashed #cbd5e1;color:#64748b;font-weight:600;font-size:13px;">Competition</td>
                  <td class="card-table-value" style="padding:8px 0;border-bottom:1px dashed #cbd5e1;color:#0f172a;font-weight:800;font-size:14px;text-align:right;">${cleanEventTitle}</td>
                </tr>
                <tr>
                  <td class="card-table-label" style="padding:8px 0;color:#64748b;font-weight:600;font-size:13px;">Recognition</td>
                  <td class="card-table-value" style="padding:8px 0;color:#ea580c;font-weight:800;font-size:14px;text-align:right;">${medalIcon} ${medalTitle}</td>
                </tr>
              </table>
            </div>

            <!-- PDF Attached Note -->
            <div style="background:#f0fdf4;border-radius:12px;padding:14px 18px;margin:20px 0;border:1px solid #bbf7d0;">
              <p style="margin:0;font-size:13px;color:#166534;font-weight:600;line-height:1.5;">
                📎 Your high-resolution certificate with official QR verification is attached as a PDF to this email.
              </p>
            </div>

            ${
              url
                ? `<div style="text-align:center;margin:25px 0;">
              <a href="${url}" class="btn-block" style="display:inline-block;padding:14px 28px;background:${btnColor};color:#ffffff;text-decoration:none;border-radius:12px;font-weight:800;font-size:14px;box-shadow:0 6px 16px rgba(234, 88, 12, 0.25);">Download Certificate PDF</a>
            </div>`
                : ""
            }

            ${
              verifyUrl
                ? `<!-- Share Your Achievement -->
            <div class="card-inner" style="margin-top:22px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:20px;text-align:center;">
              <p style="margin:0 0 6px;font-size:14px;font-weight:800;color:#0f172a;letter-spacing:0.3px;">
                🎉 Share Your Achievement
              </p>
              <p style="margin:0 0 16px;font-size:12px;color:#64748b;line-height:1.4;">
                Share your verified certificate with proud family, friends, and your community:
              </p>
              <div>
                <a href="${verifyUrl}"
                   target="_blank"
                   class="btn-block"
                   style="display:inline-block;padding:12px 26px;background:linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);color:#ffffff;text-decoration:none;border-radius:12px;font-weight:800;font-size:13px;box-shadow:0 6px 14px rgba(234, 88, 12, 0.2);">
                  🔗 Share Achievement
                </a>
              </div>
            </div>`
                : ""
            }

            <!-- UPCOMING COMPETITIONS ADVERTISEMENT SECTION -->
            <div style="margin-top:35px;padding-top:25px;border-top:2px dashed #e2e8f0;">
              <div style="text-align:center;margin-bottom:18px;">
                <span style="background:#fef3c7;color:#92400e;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:1px;padding:4px 12px;border-radius:20px;display:inline-block;margin-bottom:6px;">Don't Miss Out</span>
                <h3 style="margin:0;font-size:18px;font-weight:800;color:#0f172a;">Upcoming Competitions For You 🚀</h3>
                <p style="margin:4px 0 0;font-size:12px;color:#64748b;">Showcase your talent in our next prestigious events and win exciting awards!</p>
              </div>

              ${
                !isNationalDay
                  ? `<!-- Competition Card 1 -->
              <div class="card-inner" style="background:#fff7ed;border:1px solid #ffedd5;border-radius:14px;padding:16px;margin-bottom:12px;">
                <table style="width:100%;border-collapse:collapse;">
                  <tr>
                    <td class="comp-col-text" style="vertical-align:middle;">
                      <span style="font-size:10px;font-weight:800;color:#ea580c;text-transform:uppercase;letter-spacing:0.8px;">National Art Contest</span>
                      <h4 style="margin:3px 0 4px;font-size:14px;font-weight:800;color:#1e293b;line-height:1.3;">Eid Al Etihad National Day Art Competition 2026</h4>
                      <p style="margin:0;font-size:12px;color:#64748b;line-height:1.4;">Express love for the nation through vibrant colors, heritage and imagination.</p>
                    </td>
                    <td class="comp-col-btn" style="vertical-align:middle;text-align:right;padding-left:12px;width:110px;">
                      <a href="https://kidrove.com/competitions/national-day-art-competition" class="btn-block" style="display:inline-block;padding:9px 14px;background:#ea580c;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700;font-size:12px;white-space:nowrap;text-align:center;">Register Now</a>
                    </td>
                  </tr>
                </table>
              </div>`
                  : ""
              }

              <!-- Competition Card 2 -->
              <div class="card-inner" style="background:#f0f9ff;border:1px solid #e0f2fe;border-radius:14px;padding:16px;margin-bottom:12px;">
                <table style="width:100%;border-collapse:collapse;">
                  <tr>
                    <td class="comp-col-text" style="vertical-align:middle;">
                      <span style="font-size:10px;font-weight:800;color:#0284c7;text-transform:uppercase;letter-spacing:0.8px;">Oratory & Public Speaking</span>
                      <h4 style="margin:3px 0 4px;font-size:14px;font-weight:800;color:#1e293b;line-height:1.3;">Young Voices of the GCC 2027</h4>
                      <p style="margin:0;font-size:12px;color:#64748b;line-height:1.4;">Empowering young speakers and thought leaders across the Gulf to inspire the future.</p>
                    </td>
                    <td class="comp-col-btn" style="vertical-align:middle;text-align:right;padding-left:12px;width:110px;">
                      <a href="https://kidrove.com/competitions/young-voices-of-the-gcc" class="btn-block" style="display:inline-block;padding:9px 14px;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700;font-size:12px;white-space:nowrap;text-align:center;">Register Now</a>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Competition Card 3 -->
              <div class="card-inner" style="background:#faf5ff;border:1px solid #f3e8ff;border-radius:14px;padding:16px;">
                <table style="width:100%;border-collapse:collapse;">
                  <tr>
                    <td class="comp-col-text" style="vertical-align:middle;">
                      <span style="font-size:10px;font-weight:800;color:#9333ea;text-transform:uppercase;letter-spacing:0.8px;">Video & Storytelling</span>
                      <h4 style="margin:3px 0 4px;font-size:14px;font-weight:800;color:#1e293b;line-height:1.3;">GCC Through My Lens — Reel Challenge 2027</h4>
                      <p style="margin:0;font-size:12px;color:#64748b;line-height:1.4;">Capture short creative reels telling unique stories about culture, innovation and life.</p>
                    </td>
                    <td class="comp-col-btn" style="vertical-align:middle;text-align:right;padding-left:12px;width:110px;">
                      <a href="https://kidrove.com/competitions/gcc-reel-challenge" class="btn-block" style="display:inline-block;padding:9px 14px;background:#9333ea;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700;font-size:12px;white-space:nowrap;text-align:center;">Register Now</a>
                    </td>
                  </tr>
                </table>
              </div>

            </div>
            <!-- END UPCOMING COMPETITIONS -->

          </div>

          <!-- Footer -->
          <div style="background:#0f172a;padding:24px 18px;text-align:center;color:#94a3b8;font-size:12px;border-top:1px solid #1e293b;">
            <span style="font-weight:800;font-size:15px;color:#ffffff;letter-spacing:1px;margin-bottom:6px;display:block;">${brandName.toUpperCase()}</span>
            <p style="margin:3px 0;color:#94a3b8;">Inspiring and celebrating the young creators of tomorrow.</p>
            <p style="margin:3px 0;color:#64748b;">&copy; ${new Date().getFullYear()} ${brandName}. All rights reserved.</p>
          </div>
        </div>
      </center>
    </body>
    </html>
  `;
}
