
const express = require("express");
const router = express.Router();

const {
    getAllPlans,
    createPlan
} = require("../controllers/planController");

// Get all recharge plans
router.get("/", getAllPlans);
router.post("/", createPlan);
module.exports = router;
