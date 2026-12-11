
const db = require("../config/database");

// Get Customer Usage Alerts
exports.getUsageAlerts = async (req, res) => {
    try {
        const { customer_id } = req.params;

        const [customer] = await db.query(
            "SELECT customer_id FROM customers WHERE customer_id = ?",
            [customer_id]
        );

        if (customer.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const [alerts] = await db.query(
            `SELECT * FROM usage_alerts
             WHERE customer_id = ?
             ORDER BY created_at DESC`,
            [customer_id]
        );

        return res.status(200).json({
            success: true,
            message: "Usage alerts fetched successfully",
            alerts: alerts
        });

    } catch (error) {
        console.error("USAGE ALERT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
