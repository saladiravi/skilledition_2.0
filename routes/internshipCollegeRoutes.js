const express = require("express");
const { createCollege, getColleges } = require("../controller/internshipCollegeController");
const internshipCollegeRouter = express.Router();

internshipCollegeRouter.post("/", createCollege);
internshipCollegeRouter.get("/", getColleges);

module.exports = internshipCollegeRouter;