
const express = require("express");
const router = express.Router();

const {
    getUsageAlerts
} = require("../controllers/usageAlertController");

const {
    getAlertPreferences,
    saveAlertPreferences
} = require("../controllers/usageAlertPreferenceController");

// Get Usage Alerts
router.get("/customer/:customer_id", getUsageAlerts);

// Get Alert Preferences
router.get("/preferences/:customer_id", getAlertPreferences);

// Save Alert Preferences
router.put("/preferences", saveAlertPreferences);

module.exports = router;
