const nodemailer = require("nodemailer");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  try {
    const { name, email, subject, message } = req.body || {};

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ ok: false, error: "Missing fields" });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
      to: process.env.OWNER_EMAIL,
      replyTo: email,
      subject: `New message from portfolio: ${subject}`,
      html: `
        <h2>New message from your portfolio</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p>${(message || "").replace(/\n/g, "<br>")}</p>
      `,
    });

    await transporter.sendMail({
      from: `"Suraj Kumar" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Thank you for reaching out ✨",
      html: `
        <p>Hi ${name || "there"},</p>
        <p>Thank you for reaching out to me through my portfolio website.</p>
        <p>I have received your message and will get back to you as soon as possible.</p>
        <p style="margin-top: 16px;">Best regards,<br/>Suraj Kumar</p>
      `,
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("❌ Vercel function error:", err);
    return res.status(500).json({
      ok: false,
      error: err.message || "Failed to send email",
    });
  }
};
