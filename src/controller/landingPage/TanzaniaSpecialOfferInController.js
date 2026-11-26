import transporter from "../../config/mailer.js";
import axios from "axios";
import { getZohoAccessToken } from "../../utils/zohoToken.js";

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const sendTanzaniaSpecialOfferIn = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      whatsapp,
      whatsapp_optin,
      adults,
      children,
      travel_date,
      travel_month,
      departing_from,
      selected_destinations,
      selected_group,
      selected_duration,
      selected_accommodation,
      selected_meal,
      message,
      page_url,
    } = req.body;

    // ================================
    // VALIDATION
    // ================================

    if (!first_name || !last_name) {
      return res.status(400).json({
        success: false,
        message: "First name and last name are required.",
      });
    }

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (!whatsapp) {
      return res.status(400).json({
        success: false,
        message: "WhatsApp number is required.",
      });
    }

    if (
      !Array.isArray(selected_destinations) ||
      selected_destinations.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one destination.",
      });
    }

    if (!selected_group) {
      return res.status(400).json({
        success: false,
        message: "Please select who is travelling.",
      });
    }

    if (!selected_duration) {
      return res.status(400).json({
        success: false,
        message: "Please select your trip duration.",
      });
    }

    if (!selected_accommodation || !selected_meal) {
      return res.status(400).json({
        success: false,
        message: "Accommodation and meal preferences are required.",
      });
    }

    const adultCount = Number(adults);
    const childCount = Number(children ?? 0);

    if (!Number.isInteger(adultCount) || adultCount < 1) {
      return res.status(400).json({
        success: false,
        message: "At least one adult is required.",
      });
    }

    if (!Number.isInteger(childCount) || childCount < 0) {
      return res.status(400).json({
        success: false,
        message: "Children count cannot be negative.",
      });
    }

    if (!travel_date && !travel_month) {
      return res.status(400).json({
        success: false,
        message: "Please select your preferred travel date.",
      });
    }

    if (!departing_from) {
      return res.status(400).json({
        success: false,
        message: "Departure city is required.",
      });
    }

    if (!process.env.ADMIN_EMAIL || !process.env.MAIL_USER) {
      throw new Error("Email configuration is missing.");
    }

    // ================================
    // PREPARE DATA
    // ================================

    const fullName = `${first_name} ${last_name}`.trim();

    const totalTravellers = adultCount + childCount;

    const destinations = selected_destinations.join(", ");

    const travelDate = travel_date || travel_month;

    const plannerDetails = `
      Accommodation: ${selected_accommodation}
      Meal Preference: ${selected_meal}
      Departure City: ${departing_from}
      WhatsApp: ${whatsapp}
      WhatsApp Marketing Opt-in: ${whatsapp_optin || "No"}
      Message: ${message || "No message provided"}
     
    `;

    // ================================
    // ZOHO CRM
    // ================================

    try {
      const accessToken = await getZohoAccessToken();

      const travelDate = travel_date || travel_month || "";

      const parsedTravelDate = travel_date ? new Date(travel_date) : null;

      const travelYear =
        parsedTravelDate && !Number.isNaN(parsedTravelDate.getTime())
          ? String(parsedTravelDate.getFullYear())
          : "";

      const travelMonth =
        travel_month ||
        (parsedTravelDate && !Number.isNaN(parsedTravelDate.getTime())
          ? parsedTravelDate.toLocaleString("en-US", {
              month: "long",
            })
          : "");

      const zohoPayload = {
        data: [
          {
            // Existing working CRM fields
            First_Name: first_name,
            Last_Name: last_name,
            Email: email,
            Mobile: whatsapp,

            // Existing working CRM custom fields
            Description: plannerDetails,
            Destination_Package: destinations,
            Number_of_Travellers: String(totalTravellers),
            Number_of_Adult: String(adults ?? 0),
            Number_of_Children: String(children ?? 0),
            Travel_Duration: selected_duration || "",
            Tour_Type: selected_group || "",
            Planning_to_Travel_In: travelDate,
            Travel_Month: travelMonth,
            Travel_Year: travelYear,

            // Existing working CRM field
            Lead_Source: "Tanzania Special Offers - In",

            // WhatsApp marketing opt-in
            Consent: String(whatsapp_optin).toLowerCase() === "yes",
          },
        ],
      };

      console.log(
        "Zoho Tanzania Payload:",
        JSON.stringify(zohoPayload, null, 2),
      );

      const zohoResponse = await axios.post(
        "https://www.zohoapis.com/crm/v2/Leads",
        zohoPayload,
        {
          headers: {
            Authorization: `Zoho-oauthtoken ${accessToken}`,
            "Content-Type": "application/json",
          },
        },
      );

      const zohoResult = zohoResponse.data?.data?.[0];

      if (zohoResult?.status === "success") {
        console.log("Tanzania Safari Lead created successfully in Zoho CRM.");

        console.log("Zoho Lead ID:", zohoResult.details?.id);
      } else {
        console.error(
          "Zoho CRM Lead creation failed:",
          JSON.stringify(zohoResult, null, 2),
        );
      }
    } catch (zohoError) {
      console.error(
        "Zoho CRM Error:",
        JSON.stringify(zohoError.response?.data || zohoError.message, null, 2),
      );

      // Continue with email even if Zoho fails.
    }

    // ================================
    // SAFE HTML VALUES
    // ================================

    const safeName = escapeHtml(fullName);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(whatsapp);
    const safeDestinations = escapeHtml(destinations);
    const safeGroup = escapeHtml(selected_group);
    const safeDuration = escapeHtml(selected_duration);
    const safeAccommodation = escapeHtml(selected_accommodation);
    const safeMeal = escapeHtml(selected_meal);
    const safeDate = escapeHtml(travelDate);
    const safeDeparture = escapeHtml(departing_from);
    const safeMessage = escapeHtml(message || "No message provided");

    // ================================
    // ADMIN EMAIL
    // ================================

  

    const adminMail = {
      from: `"Imara Kileleni Safaris" <${process.env.MAIL_USER}>`,
      to: process.env.ADMIN_EMAIL,
      replyTo: email,

      subject: "Imara Kileleni Safaris || New Tanzania Special Offer Request India",

      html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Tanzania Special Offer Request India</title>
</head>

<body
  style="
    margin:0;
    padding:0;
    background:#f4f4f4;
    font-family:Arial,sans-serif;
  "
>

<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td align="center" style="padding:20px 0;">

<table
  width="600"
  cellpadding="0"
  cellspacing="0"
  style="
    background:#ffffff;
    border:1px solid #d6b48c;
    max-width:600px;
  "
>

<!-- HEADER -->
<tr>
<td
  style="
    padding:20px;
    border-bottom:2px solid #d6b48c;
  "
>

<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td>
<img
  src="https://imarakilelenisafaris.com/_next/static/media/imaralogo.0g8.1.bc43or-.png"
  height="50"
  alt="Imara Kileleni Safaris"
/>
</td>

<td
  align="right"
  style="
    font-size:18px;
    font-weight:bold;
    color:#d87028;
  "
>
Imara Kileleni Safaris
</td>
</tr>
</table>

</td>
</tr>

<!-- BODY -->
<tr>
<td style="padding:25px;color:#333;">

<h2 style="color:#d87028;margin-top:0;">
New Tanzania Special Offer Request India
</h2>

<h3>Guest Information</h3>

<ul style="padding-left:20px;">
<li><strong>Name:</strong> ${safeName}</li>
<li><strong>Email:</strong> ${safeEmail}</li>
<li><strong>WhatsApp:</strong> ${safePhone}</li>
<li><strong>WhatsApp Opt-in:</strong> ${escapeHtml(whatsapp_optin || "No")}</li>
</ul>

<h3>Safari Preferences</h3>

<ul style="padding-left:20px;">
<li><strong>Destinations:</strong> ${safeDestinations}</li>
<li><strong>Travelling With:</strong> ${safeGroup}</li>
<li><strong>Duration:</strong> ${safeDuration}</li>
<li><strong>Accommodation:</strong> ${safeAccommodation}</li>
<li><strong>Meal Preference:</strong> ${safeMeal}</li>
</ul>

<h3>Travel Details</h3>

<ul style="padding-left:20px;">
<li><strong>Adults:</strong> ${adultCount}</li>
<li><strong>Children:</strong> ${childCount}</li>
<li><strong>Total Travellers:</strong> ${totalTravellers}</li>
<li><strong>Travel Date:</strong> ${safeDate}</li>
<li><strong>Departure City:</strong> ${safeDeparture}</li>
</ul>

<h3>Message</h3>

<p
  style="
    background:#f9f9f9;
    padding:15px;
    border-left:4px solid #d6b48c;
  "
>
${safeMessage || "No message provided"}
</p>

<h3>Additional Information</h3>

<p>
<strong>Page URL:</strong>
${escapeHtml(page_url || "N/A")}
</p>

<p>
Regards,<br/>
<strong>Imara Kileleni Safaris</strong>
</p>

</td>
</tr>

<!-- FOOTER -->
<tr>
<td
  style="
    background:#d87028;
    color:#ffffff;
    text-align:center;
    padding:15px;
    font-size:13px;
  "
>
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

    // ================================
    // CUSTOMER EMAIL
    // ================================

  

    const customerMail = {
      from: `"Imara Kileleni Safaris" <${process.env.MAIL_USER}>`,
      to: email,

      subject: `Thank You, ${escapeHtml(first_name)} – Your Tanzania Safari Quote Request`,

      html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Tanzania Special Offer Request India</title>
</head>

<body
  style="
    margin:0;
    padding:0;
    background:#f4f4f4;
    font-family:Arial,sans-serif;
  "
>

<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td align="center" style="padding:20px 0;">

<table
  width="600"
  cellpadding="0"
  cellspacing="0"
  style="
    background:#ffffff;
    border:1px solid #d6b48c;
    max-width:600px;
  "
>

<!-- HEADER -->
<tr>
<td
  style="
    padding:20px;
    border-bottom:2px solid #d6b48c;
  "
>

<img
  src="https://imarakilelenisafaris.com/_next/static/media/imaralogo.0g8.1.bc43or-.png"
  alt="Imara Kileleni Safaris"
  style="height:50px;"
/>

</td>
</tr>

<!-- BODY -->
<tr>
<td style="padding:25px;color:#333;">

<h2
  style="
    color:#d87028;
    margin-top:0;
  "
>
Thank You, ${escapeHtml(first_name)}!
</h2>

<p>
Thank you for planning your Tanzania safari with
Imara Kileleni Safaris.
</p>

<p>
We have successfully received your safari preferences.
Our team will review your requirements and contact you
with a personalized safari quotation.
</p>

<h3
  style="
    border-bottom:1px solid #ddd;
    padding-bottom:6px;
  "
>
Your Safari Preferences
</h3>

<ul style="padding-left:20px;">
<li><strong>Destinations:</strong> ${safeDestinations}</li>
<li><strong>Travelling With:</strong> ${safeGroup}</li>
<li><strong>Duration:</strong> ${safeDuration}</li>
<li><strong>Accommodation:</strong> ${safeAccommodation}</li>
<li><strong>Meal Preference:</strong> ${safeMeal}</li>
</ul>

<h3
  style="
    border-bottom:1px solid #ddd;
    padding-bottom:6px;
  "
>
Travel Details
</h3>

<ul style="padding-left:20px;">
<li><strong>Adults:</strong> ${adultCount}</li>
<li><strong>Children:</strong> ${childCount}</li>
<li><strong>Total Travellers:</strong> ${totalTravellers}</li>
<li><strong>Travel Date:</strong> ${safeDate}</li>
<li><strong>Departure City:</strong> ${safeDeparture}</li>
<li><strong>WhatsApp:</strong> ${safePhone}</li>
</ul>

<h3>Message</h3>

<p
  style="
    background:#f9f9f9;
    padding:15px;
    border-left:4px solid #d6b48c;
  "
>
${safeMessage || "No additional message provided"}
</p>

<p style="margin-top:25px;">
If you have any additional requirements or questions,
simply reply to this email and our team will be happy to assist you.
</p>

<p style="margin-top:25px;">
Warm regards,<br/>
<strong>Imara Kileleni Safaris Team</strong><br/>
Tanzania
</p>

</td>
</tr>

<!-- FOOTER -->
<tr>
<td
  style="
    background:#d87028;
    padding:15px;
    text-align:center;
    color:#ffffff;
    font-size:13px;
  "
>
© 2026 – 2027 Imara Kileleni Safaris
<br/>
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

    // ================================
    // SEND EMAILS
    // ================================

    await Promise.all([
      transporter.sendMail(adminMail),
      transporter.sendMail(customerMail),
    ]);

    // ================================
    // SUCCESS RESPONSE
    // ================================

    return res.status(200).json({
      success: true,
      message: "Thank you! Your safari quote request has been received.",
    });
  } catch (error) {
    console.error("Tanzania Safari Quote Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your safari quote request.",
    });
  }
};

export default sendTanzaniaSpecialOfferIn;
