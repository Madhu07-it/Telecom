const express = require("express");
const router = express.Router();

const {
    changePlan
} = require("../controllers/planChangeController");

router.post("/", changePlan);

module.exports = router;