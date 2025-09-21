import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

// Safety check for env vars
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("❌ Missing Supabase environment variables. Check your .env file.");
}
if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !process.env.EMAIL_TO) {
  throw new Error("❌ Missing Resend environment variables. Check your .env file.");
}

// Initialize Supabase client (backend uses SERVICE_ROLE_KEY)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY);

export const sendEnquiry = async (req, res) => {
  try {
    const { name, email, phone, service, date, message } = req.body;

    // 1. Send email with Resend
    await resend.emails.send({
      from: process.env.EMAIL_FROM,
      to: process.env.EMAIL_TO,
      subject: `New enquiry from ${name}`,
      html: `
        <h2>New enquiry received</h2>
        <p><b>Name:</b> ${name}</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Phone:</b> ${phone}</p>
        <p><b>Service:</b> ${service}</p>
        <p><b>Date:</b> ${date}</p>
        <p><b>Message:</b> ${message}</p>
      `,
    });

    // 2. Save enquiry in Supabase
    const { data, error } = await supabase
      .from("enquiries")
      .insert([{ name, email, phone, service, date, message }]);

    if (error) {
      console.error("Supabase insert error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to save enquiry to database.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Your enquiry has been sent and saved successfully ✅",
      contactId: data[0].id,
    });
  } catch (err) {
    console.error("Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to send enquiry.",
    });
  }
};
