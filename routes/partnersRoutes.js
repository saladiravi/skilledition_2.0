const express = require("express");
const { getPartners, createPartner } = require("../controller/partnerController");
const partnersRouter = express.Router();

partnersRouter.get("/", getPartners);
partnersRouter.post("/", createPartner);

module.exports = partnersRouter;