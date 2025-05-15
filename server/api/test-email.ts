export default defineEventHandler(async () => {
    const { sendMail } = await import('@/server/utils/sendMail')

    await sendMail(
        'giosue.cattelan@criotherm.com',
        'Test invio Gmail',
        '<p>Email inviata correttamente da <b>Nuxt</b> via Nodemailer.</p>'
    ).then(() => {
        console.log('Email inviata correttamente')
        return true
    }).catch((err) => {
        console.error('Errore invio email:', err)
        throw createError({
            statusCode: 500,
            message: err.message || 'Errore invio email',
        })
    })
})
