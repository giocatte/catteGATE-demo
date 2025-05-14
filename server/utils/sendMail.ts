import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
})

console.log("config:", {
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
})

export async function sendMail(to: string, subject: string, html: string) {
  await transporter.sendMail({
    from: `"RemoteGATE" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html
  })
}
