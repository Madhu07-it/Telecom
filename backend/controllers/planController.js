
const db = require("../config/database");

// Get all available plans
exports.getAllPlans = async (req, res) => {
    try {
        const [plans] = await db.query(
            "SELECT * FROM plans ORDER BY price ASC"
        );

        res.status(200).json({
            success: true,
            message: "Plans fetched successfully",
            plans: plans
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch plans"
        });
    }
};
exports.createPlan = async (req, res) => {
    try {
        const {
            plan_name,
            price,
            validity_days,
            data_limit,
            calls_limit,
            sms_limit,
            description
        } = req.body;

        if (
            !plan_name ||
            price === undefined ||
            !validity_days ||
            !data_limit ||
            !calls_limit ||
            !sms_limit
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required plan details"
            });
        }

        const [result] = await db.query(
            `INSERT INTO plans
            (plan_name, price, validity_days, data_limit,
            calls_limit, sms_limit, description)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                plan_name,
                price,
                validity_days,
                data_limit,
                calls_limit,
                sms_limit,
                description || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Plan created successfully",
            plan_id: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to create plan"
        });
    }
};