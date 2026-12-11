const db = require("../config/database");

// Create Service Request
exports.createServiceRequest = async (req, res) => {
    try {
        const { customer_id, request_type, description } = req.body;

        if (!customer_id || !request_type || !description) {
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
            `INSERT INTO service_requests
            (customer_id, request_type, description, status)
            VALUES (?, ?, ?, ?)`,
            [customer_id, request_type, description, "Pending"]
        );

        res.status(201).json({
            success: true,
            message: "Service request created successfully",
            request_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to create service request"
        });
    }
};


// Get Customer Service Requests
exports.getCustomerServiceRequests = async (req, res) => {
    try {
        const { customer_id } = req.params;

        const [requests] = await db.query(
            `SELECT * FROM service_requests
             WHERE customer_id = ?
             ORDER BY created_at DESC`,
            [customer_id]
        );

        res.status(200).json({
            success: true,
            message: "Service requests fetched successfully",
            requests: requests
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch service requests"
        });
    }
};