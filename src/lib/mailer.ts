import nodemailer from "nodemailer"

const mailer = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
})

export async function sendEmailOTP(email: string, code: string) {
  await mailer.sendMail({
    from: `"iFood Copy" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: "Seu código de verificação - iFood Copy",
    html: `
      <div style="font-family: sans-serif; text-align: center; padding: 32px;">
        <h2>Código de verificação</h2>
        <p>Use o código abaixo para continuar:</p>
        <h1 style="letter-spacing: 8px; color: #7e0e0e7e; font-size: 48px;">${code}</h1>
        <p style="color: #b4b4b4; font-size: 12px;">Expira em 10 minutos.</p>
      </div>
    `,
  })
}