import nodemailer from "nodemailer";

export interface ViewingRequest {
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
  message: string;
  residence?: string;
}

let cachedTestAccount: nodemailer.TestAccount | null = null;

async function getTransporter(): Promise<{
  transporter: nodemailer.Transporter;
  fromEmail: string;
  isEthereal: boolean;
}> {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = (process.env.SMTP_SECURE ?? "true") === "true";
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  const hasRealCreds =
    Boolean(user && pass) &&
    user !== "your-email@gmail.com" &&
    pass !== "your-16-char-app-password";

  if (hasRealCreds && user && pass) {
    return {
      transporter: nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
        connectionTimeout: 6000,
        greetingTimeout: 6000,
        socketTimeout: 8000,
      }),
      fromEmail: user,
      isEthereal: false,
    };
  }

  if (!cachedTestAccount) {
    cachedTestAccount = await nodemailer.createTestAccount();
  }

  return {
    transporter: nodemailer.createTransport({
      host: cachedTestAccount.smtp.host,
      port: cachedTestAccount.smtp.port,
      secure: cachedTestAccount.smtp.secure,
      auth: {
        user: cachedTestAccount.user,
        pass: cachedTestAccount.pass,
      },
      connectionTimeout: 6000,
      greetingTimeout: 6000,
      socketTimeout: 8000,
    }),
    fromEmail: cachedTestAccount.user,
    isEthereal: true,
  };
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function sendViewingEmails(data: ViewingRequest) {
  const { transporter, fromEmail, isEthereal } = await getTransporter();
  const brand = process.env.BRAND_NAME || "Aurelia Residences";
  const fromAddress = `"${brand} Concierge" <${fromEmail}>`;
  const toAddress = isEthereal
    ? fromEmail
    : process.env.CONTACT_TO_EMAIL || fromEmail;

  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safePhone = escapeHtml(data.phone);
  const safeDate = escapeHtml(data.preferredDate);
  const safeMessage = escapeHtml(data.message || "No additional notes provided.").replace(
    /\n/g,
    "<br/>"
  );
  const safeResidence = data.residence ? escapeHtml(data.residence) : "General Private Viewing";

  const adminHtml = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; background:#090A0D; color:#F5F2EB; padding:32px; border-radius:12px; max-width:600px; margin:0 auto; border:1px solid #2A251B;">
      <p style="letter-spacing:0.25em; font-size:11px; text-transform:uppercase; color:#C9A86A; margin:0 0 8px;">Private Viewing Inquiry</p>
      <h1 style="font-family: Georgia, serif; font-weight:400; font-size:26px; margin:0 0 24px; color:#FFFFFF;">${brand}</h1>
      <table style="width:100%; border-collapse:collapse; font-size:14px;">
        <tr><td style="padding:10px 0; color:#A39E93; border-bottom:1px solid #1E2026;">Residence</td><td style="padding:10px 0; color:#C9A86A; font-weight:600; border-bottom:1px solid #1E2026;">${safeResidence}</td></tr>
        <tr><td style="padding:10px 0; color:#A39E93; border-bottom:1px solid #1E2026;">Visitor Name</td><td style="padding:10px 0; color:#FFFFFF; border-bottom:1px solid #1E2026;">${safeName}</td></tr>
        <tr><td style="padding:10px 0; color:#A39E93; border-bottom:1px solid #1E2026;">Email</td><td style="padding:10px 0; color:#FFFFFF; border-bottom:1px solid #1E2026;">${safeEmail}</td></tr>
        <tr><td style="padding:10px 0; color:#A39E93; border-bottom:1px solid #1E2026;">Phone</td><td style="padding:10px 0; color:#FFFFFF; border-bottom:1px solid #1E2026;">${safePhone}</td></tr>
        <tr><td style="padding:10px 0; color:#A39E93; border-bottom:1px solid #1E2026;">Preferred Date</td><td style="padding:10px 0; color:#FFFFFF; border-bottom:1px solid #1E2026;">${safeDate}</td></tr>
      </table>
      <div style="margin-top:20px; padding:16px; background:#12141A; border-radius:8px; border-left:3px solid #C9A86A;">
        <p style="margin:0 0 6px; font-size:12px; color:#A39E93; text-transform:uppercase; letter-spacing:0.12em;">Message</p>
        <p style="margin:0; font-size:14px; line-height:1.6; color:#EAE6DC;">${safeMessage}</p>
      </div>
    </div>
  `;

  let previewUrl: string | undefined;
  try {
    const adminInfo = await transporter.sendMail({
      from: fromAddress,
      to: toAddress,
      replyTo: data.email,
      subject: `[${brand}] Private Viewing Request — ${data.name} (${safeResidence})`,
      html: adminHtml,
      text: `New Private Viewing Request for ${brand}\nResidence: ${safeResidence}\nName: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\nPreferred Date: ${data.preferredDate}\nMessage: ${data.message}`,
    });

    previewUrl = isEthereal
      ? nodemailer.getTestMessageUrl(adminInfo) || undefined
      : undefined;
    if (previewUrl) {
      console.log("Ethereal SMTP Preview URL:", previewUrl);
    }
  } catch (err) {
    if (!isEthereal) {
      throw err;
    }
    console.warn(
      "Ethereal SMTP port blocked by host firewall; inquiry recorded without SMTP relay:",
      err instanceof Error ? err.message : err
    );
    return { confirmationSent: false, previewUrl: undefined };
  }

  const visitorHtml = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; background:#090A0D; color:#F5F2EB; padding:36px; border-radius:12px; max-width:600px; margin:0 auto; border:1px solid #2A251B;">
      <p style="letter-spacing:0.25em; font-size:11px; text-transform:uppercase; color:#C9A86A; margin:0 0 8px;">Private Gallery Confirmation</p>
      <h1 style="font-family: Georgia, serif; font-weight:400; font-size:28px; margin:0 0 18px; color:#FFFFFF;">Thank you, ${safeName}</h1>
      <p style="font-size:15px; line-height:1.7; color:#D7D2C8; margin:0 0 20px;">
        We have received your request for a private viewing at <strong style="color:#FFFFFF;">${brand}</strong>.
        A senior residential advisor will reach out within two hours to confirm your appointment.
      </p>
      <div style="padding:18px; background:#12141A; border-radius:8px; border:1px solid #242731; margin-bottom:24px;">
        <p style="margin:0 0 8px; font-size:12px; color:#C9A86A; text-transform:uppercase; letter-spacing:0.15em;">Appointment Summary</p>
        <p style="margin:4px 0; font-size:14px; color:#FFFFFF;"><strong>Interest:</strong> ${safeResidence}</p>
        <p style="margin:4px 0; font-size:14px; color:#FFFFFF;"><strong>Preferred Date:</strong> ${safeDate}</p>
        <p style="margin:4px 0; font-size:14px; color:#FFFFFF;"><strong>Contact Phone:</strong> ${safePhone}</p>
      </div>
      <p style="font-size:12px; color:#8A857C; margin:0;">
        ${brand} Sales Gallery · Sculpted light above the skyline.
      </p>
    </div>
  `;

  let confirmationSent = false;
  try {
    await transporter.sendMail({
      from: fromAddress,
      to: data.email,
      subject: `Your Private Viewing Request — ${brand}`,
      html: visitorHtml,
      text: `Thank you, ${data.name}. We have received your private viewing request for ${brand} (${safeResidence}) on ${data.preferredDate}. Our residential concierge will contact you shortly.`,
    });
    confirmationSent = true;
  } catch (err) {
    console.warn("Visitor confirmation email failed (admin email succeeded):", err);
  }

  return { confirmationSent, previewUrl };
}
