
const express = require("express");
const router = express.Router();

const {
    createSubscription,
    getCustomerSubscriptions,
    changePlan
} = require("../controllers/subscriptionController");

// Create subscription
router.post("/", createSubscription);

// Get subscriptions by customer ID
router.get("/customer/:customer_id", getCustomerSubscriptions);
// Change subscription plan
router.put("/change-plan", changePlan);

module.exports = router;
