const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const twilio = require("twilio");
const nodemailer = require("nodemailer");

admin.initializeApp();

// Twilio secrets
const TWILIO_SID = defineSecret("TWILIO_SID");
const TWILIO_TOKEN = defineSecret("TWILIO_TOKEN");
const TWILIO_NUMBER = defineSecret("TWILIO_NUMBER");

// Email secrets
const SENDER_EMAIL = defineSecret("SENDER_EMAIL");
const SENDER_PASS = defineSecret("SENDER_PASS");

// ----------------------
// Welcome Message Sender
// ----------------------
exports.sendMerchantNotifications = onDocumentCreated(
  {
    document: "merchants/{merchantId}",
    secrets: [TWILIO_SID, TWILIO_TOKEN, TWILIO_NUMBER, SENDER_EMAIL, SENDER_PASS],
    region: "us-central1",
  },
  async (event) => {
    const data = event.data?.data() || {};
    const phoneNumber = data.phoneNumber;
    const accountNumber = data.accountNumber;
    const merchantEmail = data.email;

    if (!phoneNumber || !accountNumber) {
      console.error("❌ Missing phoneNumber or accountNumber in merchant data");
      return;
    }

    const messageText = `Welcome to FacePe! Your Merchant Account Number is: ${accountNumber}`;

    // Send SMS
    try {
      const client = twilio(TWILIO_SID.value(), TWILIO_TOKEN.value());
      await client.messages.create({
        body: messageText,
        from: TWILIO_NUMBER.value(),
        to: phoneNumber.startsWith("+") ? phoneNumber : `+91${phoneNumber}`,
      });
      console.log(`✅ SMS sent to ${phoneNumber}`);
    } catch (err) {
      console.error("❌ Error sending SMS:", err);
    }

    // Send Email
    if (!merchantEmail) {
      console.warn("⚠ No email found for merchant, skipping email notification");
      return;
    }

    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: SENDER_EMAIL.value(),
          pass: SENDER_PASS.value(),
        },
      });

      await transporter.sendMail({
        from: `"FacePe" <${SENDER_EMAIL.value()}>`,
        to: merchantEmail,
        subject: "Welcome to FacePe — Your Merchant Account",
        text: messageText,
        html: `
          <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111">
            <p>Hi,</p>
            <p>Welcome to <strong>FacePe</strong>!</p>
            <p>Your Merchant Account Number is: <strong>${accountNumber}</strong></p>
            <p>Use this number to activate your account in the FacePe merchant app.</p>
            <p>— FacePe Team</p>
          </div>
        `,
      });

      console.log(`✅ Email sent to ${merchantEmail}`);
    } catch (err) {
      console.error("❌ Error sending Email:", err);
    }
  }
);

// ----------------------
// OTP Sender (SMS + Email)
// ----------------------
exports.sendOtpBothWays = onDocumentCreated(
  {
    document: "otp_requests/{docId}",
    secrets: [TWILIO_SID, TWILIO_TOKEN, TWILIO_NUMBER, SENDER_EMAIL, SENDER_PASS],
    region: "us-central1",
  },
  async (event) => {
    const data = event.data?.data() || {};
    const email = data.email;
    const otp = data.otp;
    const phoneNumber = data.phoneNumber; // Store phoneNumber in the same doc when creating OTP

    if (!otp) {
      console.error("❌ Missing OTP value");
      return;
    }

    // Send SMS if phone number exists
    if (phoneNumber) {
      try {
        const client = twilio(TWILIO_SID.value(), TWILIO_TOKEN.value());
        await client.messages.create({
          body: `Your FacePe OTP is: ${otp}. It will expire in 5 minutes.`,
          from: TWILIO_NUMBER.value(),
          to: phoneNumber.startsWith("+") ? phoneNumber : `+91${phoneNumber}`,
        });
        console.log(`✅ OTP SMS sent to ${phoneNumber}`);
      } catch (err) {
        console.error("❌ Error sending OTP SMS:", err);
      }
    } else {
      console.warn("⚠ No phone number provided, skipping SMS");
    }

    // Send Email if email exists
    if (email) {
      try {
        const transporter = nodemailer.createTransport({
          host: "smtp.gmail.com",
          port: 465,
          secure: true,
          auth: {
            user: SENDER_EMAIL.value(),
            pass: SENDER_PASS.value(),
          },
        });

        await transporter.sendMail({
          from: `"FacePe" <${SENDER_EMAIL.value()}>`,
          to: email,
          subject: "Your FacePe OTP Code",
          text: `Your OTP is: ${otp}. It will expire in 5 minutes.`,
          html: `<p>Your OTP is: <strong>${otp}</strong></p><p>It will expire in 5 minutes.</p>`,
        });

        console.log(`✅ OTP Email sent to ${email}`);
      } catch (err) {
        console.error("❌ Error sending OTP Email:", err);
      }
    } else {
      console.warn("⚠ No email provided, skipping email");
    }
  }
);
