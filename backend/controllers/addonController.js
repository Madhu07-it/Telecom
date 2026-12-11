
const db = require("../config/database");

// Get all available add-ons
exports.getAllAddons = async (req, res) => {
    try {
        const [addons] = await db.query(
            "SELECT * FROM addons ORDER BY price ASC"
        );

        res.status(200).json({
            success: true,
            message: "Add-ons fetched successfully",
            addons: addons
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch add-ons"
        });
    }
};

// Purchase an add-on
exports.purchaseAddon = async (req, res) => {
    try {
        const { customer_id, addon_id } = req.body;

        if (!customer_id || !addon_id) {
            return res.status(400).json({
                success: false,
                message: "Customer ID and Add-on ID are required"
            });
        }

        // Check customer
        const [customers] = await db.query(
            "SELECT customer_id FROM customers WHERE customer_id = ?",
            [customer_id]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        // Check add-on
        const [addons] = await db.query(
            "SELECT addon_id FROM addons WHERE addon_id = ?",
            [addon_id]
        );

        if (addons.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Add-on not found"
            });
        }

        const [result] = await db.query(
            `INSERT INTO addon_purchases
            (customer_id, addon_id, purchase_date, status)
            VALUES (?, ?, NOW(), ?)`,
            [customer_id, addon_id, "Active"]
        );

        res.status(201).json({
            success: true,
            message: "Add-on purchased successfully",
            purchase_id: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to purchase add-on"
        });
    }
};
