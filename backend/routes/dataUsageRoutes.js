
const express = require("express");
const router = express.Router();

const {
    getCustomerDataUsage
} = require("../controllers/dataUsageController");

router.get("/customer/:customer_id", getCustomerDataUsage);

module.exports = router;
