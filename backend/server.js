
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/database");
const customerRoutes = require("./routes/customerRoutes");
const planRoutes = require("./routes/planRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");
const addonRoutes = require("./routes/addonRoutes");
const serviceRequestRoutes = require("./routes/serviceRequestRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const usageAlertRoutes = require("./routes/usageAlertRoutes");
const planChangeRoutes = require("./routes/planChangeRoutes");
const dataUsageRoutes = require("./routes/dataUsageRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/customers", customerRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/addons", addonRoutes);
app.use("/api/service-requests", serviceRequestRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/usage-alerts", usageAlertRoutes);
app.use("/api/plan-change", planChangeRoutes);
app.use("/api/data-usage", dataUsageRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.get("/", (req, res) => {
    res.send("Telecom Management Backend is Running!");
});

app.get("/api/test-db", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            success: true,
            message: "MySQL Database Connected Successfully!"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
