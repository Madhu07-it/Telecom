const express = require("express");
const router = express.Router();

const {
    createComplaint,
    trackComplaint
} = require("../controllers/complaintController");

router.post("/", createComplaint);

router.get("/track/:complaint_id", trackComplaint);

module.exports = router;