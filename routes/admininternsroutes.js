const express = require("express");
const router = express.Router();

const internshipadmin = require("../controller/admininternscontroller");

router.get("/dashboard", internshipadmin.getDashboard);
router.get(
    "/college-students",
    internshipadmin.getCollegeStudents
);
module.exports = router;