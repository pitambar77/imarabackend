import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./db/index.js";
import travelguideRoutes from "./routes/travelguideRoutes/travelguideRoutes.js";
import packageRoutes from "./routes/packageRoutes/packageRoutes.js";
import destinationdetailsRoutes from "./routes/destinationdetailsRoutes/destinationdetailsRoutes.js";
import destinationlandingRoutes from "./routes/destinationlandingRoutes/destinationlandingRoutes.js";
import travelgroupRoutes from "./routes/travelgroupRoutes/travelgroupRoutes.js";
import sustanbilityRoutes from "./routes/sustanbilityRoutes/sustanbilityRoutes.js";
import teamRoutes from "./routes/teamRoutes/teamRoutes.js";
import aboutRoutes from "./routes/aboutRoutes/aboutRoutes.js";
import fleetRoutes from "./routes/fleetRoutes/fleetRoutes.js";
import kilimanjarolandingRoutes from "./routes/kilimanjarolandingRoutes/kilimanjarolandingRoutes.js";
import zanzibarRoutes from "./routes/zanzibarRoutes/zanzibarRoutes.js";
import contactRoutes from "./routes/contactRoutes/contactRoutes.js";
import contactformkiliRoutes from "./routes/contactRoutes/contactformkiliRoutes.js";
import footerFormRoutes from "./routes/contactRoutes/footerFormRoutes.js";
import kiliformRoutes from "./routes/landingpageRoutes/kiliformRoutes.js";
import safariformRoutes from "./routes/landingpageRoutes/safariformRoutes.js";
import seoRoutes from "./routes/seoRoutes/seoRoutes.js";
import sitemapRoutes from "./routes/sitemapRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import zohocallbackRoutes from "./routes/zohocallbackRoutes/zohocallbackRoutes.js";
import enquiryForm from "./routes/landingpageRoutes/enquiryForm.js";
import itineraryForm from "./routes/landingpageRoutes/itineraryForm.js";
import homepageRoutes from "./routes/homepageRoutes/homepageRoutes.js";
import safarilandingRoutes from "./routes/safarilandingRoutes/safarilandingRoutes.js";
import contactuspageRoutes from "./routes/contactuspageRoutes/contactuspageRoutes.js";
import blogRoutes from "./routes/blogRoutes/blogRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import blogimaraRoutes from "./routes/blogRoutes/blogimaraRoutes.js";
import travelguidenewRoutes from "./routes/travelguideRoutes/travelguidenewRoutes.js";
import tanzaniadestinationlandingRoutes from "./routes/destinationlandingRoutes/tanzaniadestinationlandingRoutes.js";
import mountkilimanjaroRoutes from "./routes/kilimanjarolandingRoutes/mountkilimanjaroRoutes.js";
import tanzaniatravelguidelandingRoutes from "./routes/travelguideRoutes/tanzaniatravelguidelandingRoutes.js";
import kilimanjarotravelguidelandingRoutes from "./routes/travelguideRoutes/kilimanjarotravelguidelandingRoutes.js";
import bloglandingRoutes from "./routes/blogRoutes/bloglandingRoutes.js";
import corevalueRoutes from "./routes/corevalueRoutes/corevalueRoutes.js"
import privacypolicyRoutes from "./routes/privacypolicyRoutes/privacypolicyRoutes.js"
import termsconditionRoutes from "./routes/termsconditionRoutes/termsconditionRoutes.js"
import enquiryformpageRoutes from "./routes/enquiryformpageRoutes/enquiryformpageRoutes.js"
import tanzniaTailormadeSafariRoutes from "./routes/landingpageRoutes/tanzaniaTailormadeSafariRoutes.js"
import specialformRoutes from "./routes/landingpageRoutes/specialformRoutes.js"
import kilimanjaroRoutes from "./routes/landingpageRoutes/kilimanjaroRoutes.js"
import tanzaniaSpecialOfferInRoutes from "./routes/landingpageRoutes/tanzaniaSpecialOfferInRoutes.js"
import specialOffersDeRoutes from "./routes/landingpageRoutes/specialOffersDeRoutes.js"

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  res.setTimeout(5 * 60 * 1000); // 5 minutes
  next();
});

app.use("/api", travelguideRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/destinationdetails", destinationdetailsRoutes);
app.use("/api/destinationlanding", destinationlandingRoutes);
app.use("/api/travelgroup", travelgroupRoutes);
app.use("/api/sustanbility", sustanbilityRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/about", aboutRoutes);
app.use("/api/fleet", fleetRoutes);
app.use("/api/kilimanjarolanding", kilimanjarolandingRoutes);
app.use("/api/zanzibardetails", zanzibarRoutes);

app.use("/api/contact", contactRoutes);
app.use("/api/contactformkili", contactformkiliRoutes);
app.use("/api/footer-form", footerFormRoutes);

app.use("/api/kiliform", kiliformRoutes);
//new landing page
app.use("/api/safariform", safariformRoutes);
app.use("/api/special-offers", specialformRoutes);
app.use("/api/kilimanjaro-quote", kilimanjaroRoutes);
app.use("/api/tanzania-special-offer-in", tanzaniaSpecialOfferInRoutes);
app.use("/api/tanzania-special-offer-de", specialOffersDeRoutes);

app.use("/api/tanzania-tailormade-safari", tanzniaTailormadeSafariRoutes);
app.use("/api/seo", seoRoutes);

app.use("/", sitemapRoutes);
app.use("/api/auth", authRoutes);
app.use("/zoho", zohocallbackRoutes);
app.use("/api/enquiry", enquiryForm);
app.use("/api/itinerary", itineraryForm);
app.use("/api/homepage", homepageRoutes);
app.use("/api/safarilanding", safarilandingRoutes);
app.use("/api/contactuspage", contactuspageRoutes);
app.use("/api/imarablog", blogRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/blogimara", blogimaraRoutes);
app.use("/api/travelguide", travelguidenewRoutes);
app.use("/api/tanzaniadestinationlanding", tanzaniadestinationlandingRoutes);
app.use("/api/mountkilimanjaro", mountkilimanjaroRoutes);
app.use("/api/tanzaniatravelguidelanding", tanzaniatravelguidelandingRoutes);
app.use(
  "/api/kilimanjarotravelguidelanding",
  kilimanjarotravelguidelandingRoutes,
);
app.use("/api/bloglanding", bloglandingRoutes);
app.use("/api/corevalue", corevalueRoutes);
app.use("/api/privacypolicy", privacypolicyRoutes);
app.use("/api/termscondition",termsconditionRoutes);
app.use("/api/enquirytours",enquiryformpageRoutes);


connectDB();
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));

app.use((err, req, res, next) => {
  console.error("❌ Error:", err);
  res.status(500).json({ message: err.message || "Internal Server Error" });
});
