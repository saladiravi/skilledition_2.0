const express = require("express");
const { generateUploadUrl } = require("../controller/uploadController");
const uploadRouter = express.Router();

uploadRouter.post("/generate-url", generateUploadUrl);

module.exports = uploadRouter;
