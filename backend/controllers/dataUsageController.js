
const db = require("../config/database");

// Get Customer Data Usage
exports.getCustomerDataUsage = async (req, res) => {
    try {
        const { customer_id } = req.params;

        // Check customer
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

        // Get latest data usage
        const [usage] = await db.query(
            `SELECT * FROM data_usage
             WHERE customer_id = ?
             ORDER BY usage_date DESC, usage_id DESC
             LIMIT 1`,
            [customer_id]
        );

        if (usage.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No data usage records found",
                usage: null
            });
        }

        const dataUsed = Number(usage[0].data_used_gb);
        const dailyLimit = Number(usage[0].daily_limit_gb);

        const remainingData = Math.max(0, dailyLimit - dataUsed);
        const usagePercentage = dailyLimit > 0
            ? Number(((dataUsed / dailyLimit) * 100).toFixed(2))
            : 0;

        return res.status(200).json({
            success: true,
            message: "Data usage fetched successfully",
            usage: {
                data_used_gb: dataUsed,
                daily_limit_gb: dailyLimit,
                remaining_data_gb: remainingData,
                usage_percentage: usagePercentage,
                usage_date: usage[0].usage_date
            }
        });

    } catch (error) {
        console.error("DATA USAGE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
