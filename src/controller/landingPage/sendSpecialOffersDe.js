
import transporter from "../../config/mailer.js";
import axios from "axios";
import { getZohoAccessToken } from "../../utils/zohoToken.js";

/* ================= HELPERS ================= */

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const formatValue = (value) => {
  if (Array.isArray(value)) {
    return value.join(", ");
  }

  return value ?? "";
};

const formatDate = (date) => {
  if (!date) return "Not specified";

  return String(date).split("T")[0];
};

/* ================= CUSTOMER EMAIL CONTENT ================= */

const customerContent = {
  en: {
    subject: "Thank You – Your Tanzania Safari Request",
    greeting: "Thank you!",
    intro:
      "We have successfully received your Tanzania safari enquiry. Our safari specialists are reviewing your preferences and will contact you shortly with a personalised proposal.",
    details: "Your Safari Details",
    destination: "Preferred Destinations",
    party: "Group Size",
    duration: "Safari Duration",
    accommodation: "Accommodation Preference",
    date: "Expected Travel Date",
    reply:
      "If you have any additional preferences or questions, simply reply to this email. Our team will be happy to assist you.",
    regards: "Warm regards,",
  },

  de: {
    subject: "Vielen Dank – Ihre Tansania-Safari-Anfrage",
    greeting: "Vielen Dank!",
    intro:
      "Wir haben Ihre Anfrage für eine Tansania-Safari erfolgreich erhalten. Unser Safari-Team prüft Ihre Wünsche und wird sich in Kürze mit einem individuellen Reisevorschlag bei Ihnen melden.",
    details: "Ihre Safari-Details",
    destination: "Gewünschte Reiseziele",
    party: "Gruppengröße",
    duration: "Safaridauer",
    accommodation: "Unterkunft",
    date: "Gewünschtes Reisedatum",
    reply:
      "Wenn Sie weitere Wünsche oder Fragen haben, antworten Sie einfach auf diese E-Mail. Unser Team hilft Ihnen gerne weiter.",
    regards: "Mit freundlichen Grüßen,",
  },

  fr: {
    subject: "Merci – Votre demande de safari en Tanzanie",
    greeting: "Merci !",
    intro:
      "Nous avons bien reçu votre demande de safari en Tanzanie. Notre équipe examine vos préférences et vous contactera prochainement avec une proposition personnalisée.",
    details: "Détails de votre safari",
    destination: "Destinations souhaitées",
    party: "Taille du groupe",
    duration: "Durée du safari",
    accommodation: "Hébergement préféré",
    date: "Date de voyage souhaitée",
    reply:
      "Si vous avez d'autres questions ou préférences, répondez simplement à cet e-mail. Notre équipe sera ravie de vous aider.",
    regards: "Cordialement,",
  },
};

/* ================= CONTROLLER ================= */

const sendSpecialOffersDe = async (req, res) => {
  try {
    const {
      firstname,
      lastname,
      email,
      phone,
      countryOfResidence,
      adults,
      children,
      selected_destinations,
      selected_party_size,
      selected_safari_days,
      selected_accommodation,
      travel_date,
      message,
      language,
      page_url,
    } = req.body;

    /* ================= VALIDATION ================= */

    if (!process.env.ADMIN_EMAIL) {
      throw new Error("ADMIN_EMAIL not defined");
    }

    if (!firstname || !lastname || !email) {
      return res.status(400).json({
        success: false,
        message: "First name, last name and email are required.",
      });
    }

    /* ================= FORMAT FORM DATA ================= */

    const destinationText = formatValue(selected_destinations);
    const partySize = formatValue(selected_party_size);
    const days = formatValue(selected_safari_days);
    const accommodation = formatValue(selected_accommodation);
    const formattedDate = formatDate(travel_date);

    const adultCount = String(adults ?? 0);
    const childrenCount = String(children ?? 0);

    const selectedLanguage = (language || "de").toLowerCase();
    const content =
      customerContent[selectedLanguage] || customerContent.de;

    /* ================= ZOHO CRM ================= */

    try {
      const accessToken = await getZohoAccessToken();

      const description = [
        `Customer Message: ${message || "No message provided"}`,
        `Group Size: ${partySize || "Not specified"}`,
        `Accommodation: ${accommodation || "Not specified"}`,
        `Page URL: ${page_url || "Not provided"}`,
      ].join("\n");

      const zohoResponse = await axios.post(
        "https://www.zohoapis.com/crm/v2/Leads",
        {
          data: [
            {
              Last_Name: lastname,
              First_Name: firstname,
              Email: email,
              Mobile: phone || "",

              Description: description,

              Residency_Country: countryOfResidence || "",

              Destination_Package: destinationText,

              Travel_Duration: days,

              // Send numeric values as strings for TEXT fields
              Number_of_Adult: adultCount,
              Number_of_Children: childrenCount,

              Planning_to_Travel_In: travel_date
                ? formattedDate
                : "",

              Lead_Source: `Tanzania Special Offers - ${selectedLanguage.toUpperCase()}`,
            },
          ],
        },
        {
          headers: {
            Authorization: `Zoho-oauthtoken ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log(
        "Zoho Special Offer Response:",
        JSON.stringify(zohoResponse.data, null, 2)
      );
    } catch (zohoError) {
      console.error(
        "Zoho CRM Error:",
        zohoError.response?.data || zohoError.message
      );

      // Continue sending emails even if Zoho CRM fails
    }

    /* ================= ESCAPED EMAIL VALUES ================= */

    const safe = {
      firstname: escapeHtml(firstname),
      lastname: escapeHtml(lastname),
      email: escapeHtml(email),
      phone: escapeHtml(phone),
      country: escapeHtml(countryOfResidence),
      destinations: escapeHtml(destinationText),
      partySize: escapeHtml(partySize),
      days: escapeHtml(days),
      accommodation: escapeHtml(accommodation),
      date: escapeHtml(formattedDate),
      adults: escapeHtml(adultCount),
      children: escapeHtml(childrenCount),
      message: escapeHtml(message || "No message provided"),
      pageUrl: escapeHtml(page_url || "Not provided"),
    };

    /* ================= ADMIN EMAIL ================= */

    const adminMail = {
      from: `"Imara Kileleni Safaris" <${process.env.MAIL_USER}>`,
      to: process.env.ADMIN_EMAIL,
      replyTo: email,

      subject: `Imara Kileleni Safaris | Tanzania Safari Enquiry (${selectedLanguage.toUpperCase()})`,

      html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Tanzania Safari Enquiry</title>
</head>

<body style="margin:0;padding:20px;background:#f4f4f4;font-family:Arial,sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td align="center">

<table width="600" cellpadding="0" cellspacing="0"
  style="max-width:600px;width:100%;background:#ffffff;border:1px solid #d6b48c;">

<tr>
<td style="padding:20px;border-bottom:2px solid #d6b48c;">
  <h2 style="margin:0;color:#d87028;">Imara Kileleni Safaris</h2>
  <p style="margin:8px 0 0;color:#555;">New Tanzania Safari Enquiry</p>
</td>
</tr>

<tr>
<td style="padding:25px;color:#333;">

<h3>Safari Details</h3>
<ul>
  <li><strong>Destinations:</strong> ${safe.destinations}</li>
  <li><strong>Group Size:</strong> ${safe.partySize}</li>
  <li><strong>Duration:</strong> ${safe.days}</li>
  <li><strong>Accommodation:</strong> ${safe.accommodation}</li>
  <li><strong>Travel Date:</strong> ${safe.date}</li>
</ul>

<h3>Guest Information</h3>
<ul>
  <li><strong>First Name:</strong> ${safe.firstname}</li>
  <li><strong>Last Name:</strong> ${safe.lastname}</li>
  <li><strong>Email:</strong> ${safe.email}</li>
  <li><strong>Phone:</strong> ${safe.phone}</li>
  <li><strong>Country of Residence:</strong> ${safe.country}</li>
  <li><strong>Adults:</strong> ${safe.adults}</li>
  <li><strong>Children:</strong> ${safe.children}</li>
</ul>

<h3>Client Message</h3>
<p style="background:#f9f9f9;padding:15px;border-left:4px solid #d6b48c;">
  ${safe.message}
</p>

<p><strong>Page URL:</strong> ${safe.pageUrl}</p>

<p>
  Regards,<br />
  <strong>Imara Kileleni Safaris</strong>
</p>

</td>
</tr>

<tr>
<td style="background:#d87028;color:#fff;text-align:center;padding:15px;font-size:13px;">
  © 2026 – 2027 Imara Kileleni Safaris | Tanzania
</td>
</tr>

</table>

</td>
</tr>
</table>

</body>
</html>
      `,
    };

    /* ================= CUSTOMER EMAIL ================= */

    const customerMail = {
      from: `"Imara Kileleni Safaris" <${process.env.MAIL_USER}>`,
      to: email,
      subject: content.subject,

      html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Tanzania Safari Confirmation</title>
</head>

<body style="margin:0;padding:20px;background:#f4f4f4;font-family:Arial,sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td align="center">

<table width="600" cellpadding="0" cellspacing="0"
  style="max-width:600px;width:100%;background:#ffffff;border:1px solid #d6b48c;">

<tr>
<td style="padding:20px;border-bottom:2px solid #d6b48c;">
  <h2 style="margin:0;color:#d87028;">Imara Kileleni Safaris</h2>
</td>
</tr>

<tr>
<td style="padding:25px;color:#333;">

<h2 style="color:#d87028;margin-top:0;">
  ${escapeHtml(content.greeting)} ${safe.firstname}
</h2>

<p>${escapeHtml(content.intro)}</p>

<h3 style="border-bottom:1px solid #ddd;padding-bottom:6px;">
  ${escapeHtml(content.details)}
</h3>

<ul style="padding-left:20px;">
  <li><strong>${escapeHtml(content.destination)}:</strong> ${safe.destinations}</li>
  <li><strong>${escapeHtml(content.party)}:</strong> ${safe.partySize}</li>
  <li><strong>${escapeHtml(content.duration)}:</strong> ${safe.days}</li>
  <li><strong>${escapeHtml(content.accommodation)}:</strong> ${safe.accommodation}</li>
  <li><strong>${escapeHtml(content.date)}:</strong> ${safe.date}</li>
</ul>

<p style="margin-top:20px;">
  ${escapeHtml(content.reply)}
</p>

<p style="margin-top:25px;">
  ${escapeHtml(content.regards)}<br />
  <strong>Imara Kileleni Safaris Team</strong><br />
  Tanzania
</p>

</td>
</tr>

<tr>
<td style="background:#d87028;padding:15px;text-align:center;color:#ffffff;font-size:13px;">
  © 2026 – 2027 Imara Kileleni Safaris<br />
  Tanzania
</td>
</tr>

</table>

</td>
</tr>
</table>

</body>
</html>
      `,
    };

    /* ================= SEND EMAILS ================= */

    await Promise.all([
      transporter.sendMail(adminMail),
      transporter.sendMail(customerMail),
    ]);

    /* ================= SUCCESS RESPONSE ================= */

    return res.status(200).json({
      success: true,
      message:
        selectedLanguage === "de"
          ? "Vielen Dank! Ihre Safari-Anfrage wurde erfolgreich gesendet. Unser Team meldet sich in Kürze."
          : "Thank you! Your safari enquiry has been received. Our team will contact you shortly.",
    });
  } catch (error) {
    console.error("Special offer mail error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not send your safari enquiry. Please try again.",
    });
  }
};

export default sendSpecialOffersDe;
