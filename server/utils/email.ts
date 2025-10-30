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

    // await transporter.sendMail({
    //     from: '"remoteGATE" <noreply@remotegate.it>',
    //     bcc:'matteo.ferraresso@criotherm.com',
    //     to,
    //     subject: 'Reset password',
    //     html: `
    //     <p>Hai richiesto il reset della password.</p>
    //     <p><a href="${link}">Clicca qui</a> per continuare.</p>
    //     <p>Il link è valido per 1 ora.</p>
    //     `,
    // })

    await transporter.sendMail({
        from: '"remoteGATE" <noreply@remotegate.it>',
        bcc: 'matteo.ferraresso@criotherm.com',
        to,
        subject: 'Reset password',
        html: `
        <img src="https://www.remotegate.it/_ipx/f_webp/images/logo_remotegate_top.png">
 
        <p>C'è stata una richiesta di modifica della password!</br>
        Se non hai effettuato questa richiesta, ignora questa email. Altrimenti, clicca sul pulsante qui sotto per modificare la password:</p>
        <a style="display:inline-block; padding:0.3em 1.2em; margin:0 0.3em 0.3em 0; border-radius:2em; box-sizing: border-box; text-decoration:none; font-family:'Roboto',sans-serif; font-weight:300; color:#FFFFFF; background-color:#7ba650;" <a href="${link}">RESET PASSWORD</a>
        <p>P.S. Il link è valido solo per 1 ora!</p>
        `,
    })
}
