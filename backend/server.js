const express = require("express");
const cors = require("cors");
require("dotenv").config();

require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Customer Routes
const customerRoutes = require("./routes/customerRoutes");
app.use("/api/customers", customerRoutes);

// Test API
app.get("/", (req, res) => {
    res.send("Team 1 Customer Portal Backend is Running!");
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
