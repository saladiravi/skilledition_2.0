const express = require("express");
const { getDashboard, getCollegeStudents } = require("../controller/admininternscontroller");
const adminInterRouter = express.Router();

adminInterRouter.get("/dashboard", getDashboard);
adminInterRouter.post(
    "/college-students",
    getCollegeStudents
);
module.exports = adminInterRouter;