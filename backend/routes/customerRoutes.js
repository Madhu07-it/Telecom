
const express = require("express");
const router = express.Router();

const {
    getCustomerByMobile,
    getCustomerDashboard,
    getUsageHistory,
    rechargeCustomer,
    getRechargeHistory,
    getPostpaidBills,
    payPostpaidBill,
    generateOTP,
    verifyOTP
} = require("../controllers/customerController");

// Dashboard API
router.get("/dashboard/:mobile_number", getCustomerDashboard);

// Usage History API
router.get("/usage/:mobile_number", getUsageHistory);
router.post("/recharge/:mobile_number", rechargeCustomer);
router.get("/recharge-history/:mobile_number", getRechargeHistory);
router.get("/bills/:mobile_number", getPostpaidBills);
router.post("/payment/:mobile_number/:bill_id", payPostpaidBill);
router.post("/generate-otp", generateOTP);
router.post("/verify-otp", verifyOTP);
// Customer Details API
router.get("/:mobile_number", getCustomerByMobile);

module.exports = router;