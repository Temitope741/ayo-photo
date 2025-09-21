// utils/emailService.js
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendEmail = async ({ name, email, message }) => {
  try {
    const data = await resend.emails.send({
      from: "tope.com", // default sender provided by Resend
      to: process.env.RECEIVER_EMAIL, // where you’ll get enquiries
      subject: `New Photography Inquiry from ${name}`,
      text: `
        Name: ${name}
        Email: ${email}
        Message: ${message}
      `,
    });

    return data; // Resend gives you back the email ID, status, etc.
  } catch (error) {
    console.error("❌ Email sending error:", error);
    throw new Error("Failed to send email");
  }
};
