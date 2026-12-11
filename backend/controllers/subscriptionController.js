
const db = require("../config/database");

// Create a new subscription
exports.createSubscription = async (req, res) => {
    try {
        const { customer_id, plan_id } = req.body;

        if (!customer_id || !plan_id) {
            return res.status(400).json({
                success: false,
                message: "Customer ID and Plan ID are required"
            });
        }

        // Check whether customer exists
        const [customers] = await db.query(
            "SELECT * FROM customers WHERE customer_id = ?",
            [customer_id]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        // Get plan details
        const [plans] = await db.query(
            "SELECT * FROM plans WHERE plan_id = ?",
            [plan_id]
        );

        if (plans.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Plan not found"
            });
        }

        const startDate = new Date();
        const endDate = new Date(startDate);
        endDate.setDate(
            endDate.getDate() + Number(plans[0].validity_days)
        );

        const [result] = await db.query(
            `INSERT INTO subscriptions
            (customer_id, plan_id, start_date, end_date, status)
            VALUES (?, ?, ?, ?, ?)`,
            [
                customer_id,
                plan_id,
                startDate,
                endDate,
                "Active"
            ]
        );

        res.status(201).json({
            success: true,
            message: "Subscription created successfully",
            subscription_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to create subscription"
        });
    }
};
// Get subscriptions of a customer
exports.getCustomerSubscriptions = async (req, res) => {
    try {
        const { customer_id } = req.params;

        const [subscriptions] = await db.query(
            `SELECT s.*, p.plan_name, p.price
             FROM subscriptions s
             JOIN plans p ON s.plan_id = p.plan_id
             WHERE s.customer_id = ?
             ORDER BY s.created_at DESC`,
            [customer_id]
        );

        res.status(200).json({
            success: true,
            message: "Subscriptions fetched successfully",
            subscriptions
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch subscriptions"
        });
    }
};
// Change Customer Plan
exports.changePlan = async (req, res) => {
    try {
        const { customer_id, plan_id } = req.body;

        if (!customer_id || !plan_id) {
            return res.status(400).json({
                success: false,
                message: "Customer ID and Plan ID are required"
            });
        }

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

        // Check selected plan
        const [plans] = await db.query(
            "SELECT * FROM plans WHERE plan_id = ?",
            [plan_id]
        );

        if (plans.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Plan not found"
            });
        }

        // Find active subscription
        const [subscriptions] = await db.query(
            `SELECT subscription_id
             FROM subscriptions
             WHERE customer_id = ? AND status = 'Active'
             ORDER BY subscription_id DESC
             LIMIT 1`,
            [customer_id]
        );

        if (subscriptions.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No active subscription found"
            });
        }

        const validity = plans[0].validity_days;

        // Update subscription
        await db.query(
            `UPDATE subscriptions
             SET plan_id = ?,
                 start_date = CURDATE(),
                 end_date = DATE_ADD(CURDATE(), INTERVAL ${Number(validity)} DAY)
             WHERE subscription_id = ?`,
            [plan_id, subscriptions[0].subscription_id]
        );

        return res.status(200).json({
            success: true,
            message: "Plan changed successfully"
        });

    } catch (error) {
        console.error("PLAN CHANGE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};