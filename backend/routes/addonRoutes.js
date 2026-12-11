const express = require("express");
const router = express.Router();

const {
    getAllAddons,
    purchaseAddon
} = require("../controllers/addonController");

router.get("/", getAllAddons);
router.post("/purchase", purchaseAddon);
module.exports = router;