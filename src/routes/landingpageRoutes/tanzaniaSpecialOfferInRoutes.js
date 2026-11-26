
import express from "express";

import sendTanzaniaSpecialOfferIn from "../../controller/landingPage/TanzaniaSpecialOfferInController.js";

const router = express.Router();

router.post("/", sendTanzaniaSpecialOfferIn);

export default router;
