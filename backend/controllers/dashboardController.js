
const db = require("../config/database");

const getCustomerDashboard = async (req, res) => {
    try {
        const customer_id = req.params.customer_id;

        const [customer] = await db.query(
            `SELECT customer_id, full_name, email, phone, address
             FROM customers WHERE customer_id = ?`,
            [customer_id]
        );

        if (customer.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const [subscriptions] = await db.query(
            `SELECT s.subscription_id, s.start_date, s.end_date,
                    s.status, p.plan_name, p.price, p.data_limit,
                    p.calls_limit, p.sms_limit
             FROM subscriptions s
             JOIN plans p ON s.plan_id = p.plan_id
             WHERE s.customer_id = ?
             AND s.status = 'Active'
             ORDER BY s.created_at DESC
             LIMIT 1`,
            [customer_id]
        );

        return res.status(200).json({
            success: true,
            message: "Dashboard details fetched successfully",
            customer: customer[0],
            subscription: subscriptions.length > 0
                ? subscriptions[0]
                : null
        });

    } catch (error) {
        console.error("DASHBOARD ERROR:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getCustomerDashboard };
