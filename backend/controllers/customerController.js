
const db = require("../config/database");
const bcrypt = require("bcryptjs");

// Customer Registration
exports.registerCustomer = async (req, res) => {
    try {
        const { full_name, email, phone, password, address } = req.body;

        // Check required fields
        if (!full_name || !email || !phone || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        // Check existing customer
        const [existing] = await db.query(
            "SELECT customer_id FROM customers WHERE email = ? OR phone = ?",
            [email, phone]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email or phone number already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save customer
        const [result] = await db.query(
            `INSERT INTO customers
            (full_name, email, phone, password, address)
            VALUES (?, ?, ?, ?, ?)`,
            [full_name, email, phone, hashedPassword, address || null]
        );

        res.status(201).json({
            success: true,
            message: "Customer registered successfully",
            customer_id: result.insertId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};

exports.loginCustomer = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const [customers] = await db.query(
            "SELECT * FROM customers WHERE email = ?",
            [email]
        );

        if (customers.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const customer = customers[0];

        const isMatch = await bcrypt.compare(
            password,
            customer.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        res.json({
            success: true,
            message: "Login successful",
            customer: {
                customer_id: customer.customer_id,
                full_name: customer.full_name,
                email: customer.email
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};
