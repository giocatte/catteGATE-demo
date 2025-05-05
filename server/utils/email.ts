export async function sendResetEmail(email: string, token: string) {
    const resetUrl = `${process.env.PUBLIC_BASE_URL}/passwordReset?token=${token}`;

    console.log(`---`);
    console.log(`Richiesta reset password per ${email}`);
    console.log(`Link di reset: ${resetUrl}`);
    console.log(`---`);

    // Qui potresti in futuro integrare nodemailer o un provider esterno
    // es: await transporter.sendMail({ ... })

    return true;    
}
