import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER, // es: tuonome@gmail.com
    pass: process.env.SMTP_PASS  // password per app o password account
  }
})

export async function sendMail(to: string, subject: string, html: string) {
  await transporter.sendMail({
    from: `"RemoteGATE" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html
  })
}
