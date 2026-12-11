const express = require("express");
const router = express.Router();

const {
    createServiceRequest,
    getCustomerServiceRequests
} = require("../controllers/serviceRequestController");

// Create service request
router.post("/", createServiceRequest);

// Get customer service requests
router.get("/customer/:customer_id", getCustomerServiceRequests);

module.exports = router;