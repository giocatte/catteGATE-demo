import nodemailer from 'nodemailer'
// import config from '@/server/utils/config'

const config = useRuntimeConfig()

export async function sendResetPasswordEmail(to: string, link: string) {
    const transporter = nodemailer.createTransport({
        host: config.SMTP_Host,
        port: Number(config.SMTP_Port),
        secure: false,
        auth: {
            user: config.SMTP_User,
            pass: config.SMTP_Pass,
        },
        tls: {
            rejectUnauthorized: false,
        },
    })

    await transporter.sendMail({
        from: '"remoteGATE" <noreply@remotegate.it>',
        bcc:'matteo.ferraresso@criotherm.com',
        to,
        subject: 'Reset password',
        html: `
        <p>Hai richiesto il reset della password.</p>
        <p>Clicca sul link per continuare: <a href="${link}">${link.split('?')[0]}</a></p>
        <p>Il link è valido per 1 ora.</p>
        `,
    })
}
