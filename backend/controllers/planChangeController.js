
const db = require("../config/database");

// Change Customer Plan
exports.changePlan = async (req, res) => {
    try {
        const { customer_id, new_plan_id } = req.body;

        if (!customer_id || !new_plan_id) {
            return res.status(400).json({
                success: false,
                message: "Customer ID and new plan ID are required"
            });
        }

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

        const [plan] = await db.query(
            "SELECT * FROM plans WHERE plan_id = ?",
            [new_plan_id]
        );

        if (plan.length === 0) {
            return res.status(404).json({
                success: false,
                message: "New plan not found"
            });
        }

        const [activeSubscription] = await db.query(
            `SELECT subscription_id FROM subscriptions
             WHERE customer_id = ? AND status = 'Active'
             ORDER BY created_at DESC LIMIT 1`,
            [customer_id]
        );

        if (activeSubscription.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No active subscription found"
            });
        }

        await db.query(
            `UPDATE subscriptions
             SET status = 'Changed'
             WHERE subscription_id = ?`,
            [activeSubscription[0].subscription_id]
        );

        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + Number(plan[0].validity_days));

        const [result] = await db.query(
            `INSERT INTO subscriptions
             (customer_id, plan_id, start_date, end_date, status)
             VALUES (?, ?, ?, ?, 'Active')`,
            [customer_id, new_plan_id, startDate, endDate]
        );

        return res.status(201).json({
            success: true,
            message: "Plan changed successfully",
            subscription_id: result.insertId
        });

    } catch (error) {
        console.error("PLAN CHANGE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
