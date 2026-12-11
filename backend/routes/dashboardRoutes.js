
const express = require("express");
const router = express.Router();

const dashboardController = require("../controllers/dashboardController");

router.get(
    "/customer/:customer_id",
    dashboardController.getCustomerDashboard
);

module.exports = router;
