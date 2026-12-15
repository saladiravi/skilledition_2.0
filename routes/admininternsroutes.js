const express = require("express");
const { getDashboard, getCollegeStudents } = require("../controller/admininternscontroller");
const adminInterRouter = express.Router();

adminInterRouter.get("/dashboard", getDashboard);
adminInterRouter.get(
    "/college-students",
    getCollegeStudents
);
module.exports = adminInterRouter;