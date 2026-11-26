import express from "express";
import sendSpecialOffersDe from "../../controller/landingPage/sendSpecialOffersDe.js";

const router = express.Router();

router.post("/", sendSpecialOffersDe);

export default router;