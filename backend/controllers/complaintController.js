const db = require("../config/database");

// Create Complaint
exports.createComplaint = async (req, res) => {
    try {
        const { customer_id, complaint_type, description } = req.body;

        if (!customer_id || !complaint_type || !description) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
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

        const [result] = await db.query(
            `INSERT INTO complaints
            (customer_id, complaint_type, description, status)
            VALUES (?, ?, ?, ?)`,
            [customer_id, complaint_type, description, "Pending"]
        );

        return res.status(201).json({
            success: true,
            message: "Complaint submitted successfully",
            complaint_id: result.insertId
        });

    } catch (error) {
        console.error("COMPLAINT ERROR:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Track Complaint
exports.trackComplaint = async (req, res) => {
    try {
        const { complaint_id } = req.params;

        const [complaints] = await db.query(
            `SELECT complaint_id, complaint_type, description,
                    status, resolution, created_at
             FROM complaints
             WHERE complaint_id = ?`,
            [complaint_id]
        );

        if (complaints.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        return res.status(200).json({
            success: true,
            complaint: complaints[0]
        });

    } catch (error) {
        console.error("TICKET TRACKING ERROR:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};