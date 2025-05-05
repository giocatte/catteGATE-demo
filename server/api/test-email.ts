export default defineEventHandler(async () => {
    const { sendMail } = await import('@/server/utils/sendMail')

    await sendMail(
        'giosuecattelan@gmail.com',
        'Test invio Gmail',
        '<p>Email inviata correttamente con Gmail via Nodemailer.</p>'
    )

    return { success: true }
})
