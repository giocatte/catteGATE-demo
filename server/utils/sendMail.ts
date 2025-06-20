import nodemailer from 'nodemailer'
import { useRuntimeConfig } from '#imports'

const config = useRuntimeConfig()

const transporter = nodemailer.createTransport({
  host: config.SMTP_Host,
  port: Number(config.SMTP_Port),
  secure: false,
  tls: {
    rejectUnauthorized: false,
  },
})


// console.log("config:", {
//   host: config.SMTP_Host,
//   port: config.SMTP_Port,
// })
transporter.verify((error, success) => {
  if (error) {
    console.error('Errore connessione SMTP:', error)
  } else {
    console.log('Connessione SMTP riuscita:', success)
  }
})


export async function sendMail(to: string, subject: string, html: string) {
  await transporter.sendMail({
    from: `"RemoteGATE" <${config.SMTP_User}>`,
    to,
    subject,
    html
  })
}
