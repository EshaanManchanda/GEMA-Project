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

              const messageId = await emailService.sendEmail({
                to: recipient.email,
                subject: `Your Certificate — ${eventTitle}`,
                html: buildCertEmailHtml(
                  recipient.name,
                  eventTitle,
                  cert?.serialNumber,
                  pdfUrl,
                  qrData,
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
    if (norm.includes("gold")) {
      medalTitle = "Gold Medal Winner";
      medalIcon = "🥇";
    } else if (norm.includes("silver")) {
      medalTitle = "Silver Medal Winner";
      medalIcon = "🥈";
    } else if (norm.includes("bronze")) {
      medalTitle = "Bronze Medal Winner";
      medalIcon = "🥉";
    } else {
      medalTitle = medal.charAt(0).toUpperCase() + medal.slice(1);
    }
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1.0">
      <title>Your Official Certificate</title>
    </head>
    <body style="font-family:'Helvetica Neue', Arial, sans-serif;line-height:1.6;color:#1e293b;background:#f8fafc;margin:0;padding:40px 15px;">
      <div style="max-width:620px;margin:0 auto;background:white;border-radius:24px;overflow:hidden;box-shadow:0 20px 45px rgba(0,0,0,0.08);border:1px solid #e2e8f0;">
        
        <!-- Header Banner -->
        <div style="background:${gradient};color:white;padding:45px 30px;text-align:center;position:relative;">
          <div style="display:inline-block;background:rgba(255,255,255,0.22);backdrop-filter:blur(10px);padding:8px 20px;border-radius:30px;font-size:13px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:15px;border:1px solid rgba(255,255,255,0.35);">
            ${medalIcon} ${medalTitle}
          </div>
          <h1 style="margin:0;font-size:32px;font-weight:900;letter-spacing:-0.5px;">Congratulations! 🎨</h1>
          <p style="margin:12px 0 0;opacity:0.95;font-size:16px;font-weight:500;">
            Kidrove AI Art Competition 2026
          </p>
        </div>
        
        <div style="padding:35px 30px;background:#ffffff;">
          <h2 style="font-size:22px;font-weight:800;color:#0f172a;margin-top:0;">Dear ${name},</h2>
          <p style="font-size:15px;color:#475569;margin-bottom:24px;line-height:1.7;">
            We are proud to present your official Certificate for showcasing your imagination and creativity in the <strong>${eventTitle}</strong>.
            ${medal ? `<br/><br/>🎉 Extraordinary congratulations on achieving the <strong>${medalTitle}</strong>!` : ''}
          </p>
          
          <!-- Participant & Award Summary (Without Serial / Reference Number) -->
          <div style="background:#f8fafc;border-radius:18px;padding:22px 24px;margin:25px 0;border:1px solid #e2e8f0;border-left:5px solid ${btnColor};">
            <span style="font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:#64748b;font-weight:800;margin-bottom:12px;display:block;">Certificate Information</span>
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="padding:10px 0;border-bottom:1px dashed #cbd5e1;color:#64748b;font-weight:600;font-size:14px;width:35%;">Participant</td>
                <td style="padding:10px 0;border-bottom:1px dashed #cbd5e1;color:#0f172a;font-weight:800;font-size:14px;text-align:right;">${name}</td>
              </tr>
              <tr>
                <td style="padding:10px 0;border-bottom:1px dashed #cbd5e1;color:#64748b;font-weight:600;font-size:14px;">Competition</td>
                <td style="padding:10px 0;border-bottom:1px dashed #cbd5e1;color:#0f172a;font-weight:800;font-size:14px;text-align:right;">${eventTitle}</td>
              </tr>
              <tr>
                <td style="padding:10px 0;color:#64748b;font-weight:600;font-size:14px;">Recognition</td>
                <td style="padding:10px 0;color:#ea580c;font-weight:800;font-size:14px;text-align:right;">${medalIcon} ${medalTitle}</td>
              </tr>
            </table>
          </div>

          <div style="background:#f0fdf4;border-radius:14px;padding:16px 20px;margin:25px 0;border:1px solid #bbf7d0;">
            <p style="margin:0;font-size:14px;color:#166534;font-weight:600;line-height:1.5;">
              📎 Your high-resolution certificate with dynamic QR verification is attached as a PDF to this email.
            </p>
          </div>

          ${
            url
              ? `<div style="text-align:center;margin:30px 0;">
            <a href="${url}" style="display:inline-block;padding:14px 34px;background:${btnColor};color:white;text-decoration:none;border-radius:12px;font-weight:800;font-size:15px;box-shadow:0 8px 18px rgba(234, 88, 12, 0.35);">Download Certificate PDF</a>
          </div>`
              : ""
          }

          ${
            verifyUrl
              ? `<!-- Share Your Achievement -->
          <div style="margin-top:25px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:22px;text-align:center;">
            <p style="margin:0 0 6px;font-size:14px;font-weight:800;color:#0f172a;letter-spacing:0.5px;">
              🎉 Share Your Achievement
            </p>
            <p style="margin:0 0 16px;font-size:12px;color:#64748b;">
              Share your verified certificate with proud family, friends, and your community:
            </p>
            <div>
              <a href="${verifyUrl}"
                 target="_blank"
                 style="display:inline-block;padding:12px 28px;background:linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);color:white;text-decoration:none;border-radius:12px;font-weight:800;font-size:14px;box-shadow:0 6px 16px rgba(234, 88, 12, 0.25);">
                🔗 Share Achievement
              </a>
            </div>
          </div>`
              : ""
          }

          <!-- UPCOMING COMPETITIONS ADVERTISEMENT SECTION -->
          <div style="margin-top:40px;padding-top:30px;border-top:2px dashed #e2e8f0;">
            <div style="text-align:center;margin-bottom:20px;">
              <span style="background:#fef3c7;color:#92400e;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:1.5px;padding:5px 14px;border-radius:20px;display:inline-block;margin-bottom:8px;">Don't Miss Out</span>
              <h3 style="margin:0;font-size:20px;font-weight:800;color:#0f172a;">Upcoming Competitions For You 🚀</h3>
              <p style="margin:6px 0 0;font-size:13px;color:#64748b;">Showcase your talent in our next prestigious events and win exciting awards!</p>
            </div>

            <!-- Competition Card 1 -->
            <div style="background:#fff7ed;border:1px solid #ffedd5;border-radius:16px;padding:18px;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;">
              <div>
                <span style="font-size:11px;font-weight:800;color:#ea580c;text-transform:uppercase;letter-spacing:1px;">National Art Contest</span>
                <h4 style="margin:4px 0 6px;font-size:15px;font-weight:800;color:#1e293b;">Eid Al Etihad National Day Art Competition 2026</h4>
                <p style="margin:0;font-size:12px;color:#64748b;">Express love for the nation through vibrant colors, heritage and imagination.</p>
              </div>
              <div style="margin-left:15px;flex-shrink:0;">
                <a href="https://kidrove.com/competitions/national-day-art-competition" style="display:inline-block;padding:10px 18px;background:#ea580c;color:white;text-decoration:none;border-radius:10px;font-weight:700;font-size:12px;white-space:nowrap;">Register Now</a>
              </div>
            </div>

            <!-- Competition Card 2 -->
            <div style="background:#f0f9ff;border:1px solid #e0f2fe;border-radius:16px;padding:18px;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;">
              <div>
                <span style="font-size:11px;font-weight:800;color:#0284c7;text-transform:uppercase;letter-spacing:1px;">Oratory & Public Speaking</span>
                <h4 style="margin:4px 0 6px;font-size:15px;font-weight:800;color:#1e293b;">Young Voices of the GCC 2027</h4>
                <p style="margin:0;font-size:12px;color:#64748b;">Empowering young speakers and thought leaders across the Gulf to inspire the future.</p>
              </div>
              <div style="margin-left:15px;flex-shrink:0;">
                <a href="https://kidrove.com/competitions/young-voices-of-the-gcc" style="display:inline-block;padding:10px 18px;background:#0284c7;color:white;text-decoration:none;border-radius:10px;font-weight:700;font-size:12px;white-space:nowrap;">Register Now</a>
              </div>
            </div>

            <!-- Competition Card 3 -->
            <div style="background:#faf5ff;border:1px solid #f3e8ff;border-radius:16px;padding:18px;display:flex;align-items:center;justify-content:space-between;">
              <div>
                <span style="font-size:11px;font-weight:800;color:#9333ea;text-transform:uppercase;letter-spacing:1px;">Video & Storytelling</span>
                <h4 style="margin:4px 0 6px;font-size:15px;font-weight:800;color:#1e293b;">GCC Through My Lens — Reel Challenge 2027</h4>
                <p style="margin:0;font-size:12px;color:#64748b;">Capture short creative reels telling unique stories about culture, innovation and life.</p>
              </div>
              <div style="margin-left:15px;flex-shrink:0;">
                <a href="https://kidrove.com/competitions/gcc-reel-challenge" style="display:inline-block;padding:10px 18px;background:#9333ea;color:white;text-decoration:none;border-radius:10px;font-weight:700;font-size:12px;white-space:nowrap;">Register Now</a>
              </div>
            </div>

          </div>
          <!-- END UPCOMING COMPETITIONS -->

        </div>

        <!-- Footer -->
        <div style="background:#0f172a;padding:26px 20px;text-align:center;color:#94a3b8;font-size:12px;border-top:1px solid #1e293b;">
          <span style="font-weight:800;font-size:16px;color:white;letter-spacing:1px;margin-bottom:8px;display:block;">${brandName.toUpperCase()}</span>
          <p style="margin:4px 0;">Inspiring and celebrating the young creators of tomorrow.</p>
          <p style="margin:4px 0;">&copy; ${new Date().getFullYear()} ${brandName}. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
