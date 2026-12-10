
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
// Get customer details using mobile number
const getCustomerByMobile = (req, res) => {
    const { mobile_number } = req.params;

    const sql = "SELECT * FROM customers WHERE mobile_number = ?";

    db.query(sql, [mobile_number], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database error",
                error: err.message
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer details retrieved successfully",
            customer: result[0]
        });
    });
};

// Get customer dashboard details
const getCustomerDashboard = (req, res) => {
    const { mobile_number } = req.params;

    const sql = `
        SELECT 
            name,
            mobile_number,
            account_type,
            balance,
            data_total_gb,
            data_used_gb
        FROM customers
        WHERE mobile_number = ?
    `;

    db.query(sql, [mobile_number], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database error",
                error: err.message
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Dashboard details retrieved successfully",
            dashboard: result[0]
        });
    });
};

// Get customer usage history
const getUsageHistory = (req, res) => {
    const { mobile_number } = req.params;

    const sql = `
        SELECT 
            u.usage_type,
            u.usage_amount,
            u.usage_unit,
            u.usage_date
        FROM usage_history u
        JOIN customers c ON u.customer_id = c.customer_id
        WHERE c.mobile_number = ?
        ORDER BY u.usage_date DESC
    `;

    db.query(sql, [mobile_number], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database error",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Usage history retrieved successfully",
            usage_history: result
        });
    });
};
// Prepaid Recharge
const rechargeCustomer = (req, res) => {
    const { mobile_number } = req.params;
    const { recharge_amount, plan_name } = req.body;

    if (!recharge_amount || recharge_amount <= 0) {
        return res.status(400).json({
            message: "Enter a valid recharge amount"
        });
    }

    const findCustomer = "SELECT * FROM customers WHERE mobile_number = ?";

    db.query(findCustomer, [mobile_number], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database error",
                error: err.message
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        if (result[0].account_type !== "Prepaid") {
            return res.status(400).json({
                message: "Recharge is available only for prepaid customers"
            });
        }

        const customerId = result[0].customer_id;

        const updateBalance =
            "UPDATE customers SET balance = balance + ? WHERE customer_id = ?";

        db.query(updateBalance, [recharge_amount, customerId], (err) => {
            if (err) {
                return res.status(500).json({
                    message: "Balance update failed",
                    error: err.message
                });
            }

            const transactionId = "TXN" + Date.now();

            const insertRecharge = `
                INSERT INTO recharge_history
                (customer_id, recharge_amount, plan_name, transaction_id, recharge_status)
                VALUES (?, ?, ?, ?, 'Success')
            `;

            db.query(
                insertRecharge,
                [customerId, recharge_amount, plan_name || "Custom Recharge", transactionId],
                (err) => {
                    if (err) {
                        return res.status(500).json({
                            message: "Recharge history saving failed",
                            error: err.message
                        });
                    }

                    res.status(200).json({
                        message: "Recharge successful",
                        transaction_id: transactionId,
                        recharge_amount: recharge_amount
                    });
                }
            );
        });
    });
};
// Get Recharge History
const getRechargeHistory = (req, res) => {
    const { mobile_number } = req.params;

    const sql = `
        SELECT
            r.recharge_amount,
            r.plan_name,
            r.transaction_id,
            r.recharge_status,
            r.recharge_date
        FROM recharge_history r
        JOIN customers c ON r.customer_id = c.customer_id
        WHERE c.mobile_number = ?
        ORDER BY r.recharge_date DESC
    `;

    db.query(sql, [mobile_number], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database error",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Recharge history retrieved successfully",
            recharge_history: result
        });
    });
};
// Get Postpaid Bills
const getPostpaidBills = (req, res) => {
    const { mobile_number } = req.params;

    const sql = `
        SELECT
            b.bill_id,
            b.billing_month,
            b.bill_amount,
            b.due_date,
            b.payment_status,
            b.bill_date
        FROM postpaid_bills b
        JOIN customers c ON b.customer_id = c.customer_id
        WHERE c.mobile_number = ?
        ORDER BY b.bill_date DESC
    `;

    db.query(sql, [mobile_number], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database error",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Postpaid bills retrieved successfully",
            bills: result
        });
    });
};
// Pay Postpaid Bill
const payPostpaidBill = (req, res) => {
    const { mobile_number, bill_id } = req.params;
    const { payment_method } = req.body;

    if (!payment_method) {
        return res.status(400).json({
            message: "Payment method is required"
        });
    }

    const findBill = `
        SELECT b.*
        FROM postpaid_bills b
        JOIN customers c ON b.customer_id = c.customer_id
        WHERE b.bill_id = ? AND c.mobile_number = ?
    `;

    db.query(findBill, [bill_id, mobile_number], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database error",
                error: err.message
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Bill not found"
            });
        }

        const bill = result[0];

        if (bill.payment_status === "Paid") {
            return res.status(400).json({
                message: "Bill is already paid"
            });
        }

        const transactionId = "PAY" + Date.now();

        db.beginTransaction((err) => {
            if (err) {
                return res.status(500).json({
                    message: "Transaction could not start"
                });
            }

            const updateBill = `
                UPDATE postpaid_bills
                SET payment_status = 'Paid'
                WHERE bill_id = ?
            `;

            db.query(updateBill, [bill_id], (err) => {
                if (err) {
                    return db.rollback(() => {
                        res.status(500).json({
                            message: "Bill update failed"
                        });
                    });
                }

                const insertPayment = `
                    INSERT INTO payments
                    (bill_id, payment_amount, payment_method,
                     transaction_id, payment_status)
                    VALUES (?, ?, ?, ?, 'Success')
                `;

                db.query(
                    insertPayment,
                    [
                        bill_id,
                        bill.bill_amount,
                        payment_method,
                        transactionId
                    ],
                    (err) => {
                        if (err) {
                            return db.rollback(() => {
                                res.status(500).json({
                                    message: "Payment record failed"
                                });
                            });
                        }

                        db.commit((err) => {
                            if (err) {
                                return db.rollback(() => {
                                    res.status(500).json({
                                        message: "Payment failed"
                                    });
                                });
                            }

                            res.status(200).json({
                                message: "Payment successful",
                                transaction_id: transactionId,
                                amount_paid: bill.bill_amount
                            });
                        });
                    }
                );
            });
        });
    });
};
// Generate OTP for Customer Login
const generateOTP = (req, res) => {
    const { mobile_number } = req.body;

    if (!mobile_number) {
        return res.status(400).json({
            message: "Mobile number is required"
        });
    }

    // Check whether customer exists
    const checkCustomer =
        "SELECT * FROM customers WHERE mobile_number = ?";

    db.query(checkCustomer, [mobile_number], async (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        // Generate 6-digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        // Hash OTP before storing
        const otpHash = await bcrypt.hash(otp, 10);

        const sql = `
            INSERT INTO otp_verifications
            (mobile_number, otp_hash, expires_at)
            VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE))
        `;

        db.query(sql, [mobile_number, otpHash], (err) => {
            if (err) {
                return res.status(500).json({
                    message: "OTP generation failed"
                });
            }

            // Demo purpose: display OTP in backend terminal
            console.log("Demo OTP:", otp);

            res.status(200).json({
                message: "OTP generated successfully. Check backend terminal."
            });
        });
    });
};
// Verify Customer OTP
const verifyOTP = async (req, res) => {
    const { mobile_number, otp } = req.body;

    if (!mobile_number || !otp) {
        return res.status(400).json({
            message: "Mobile number and OTP are required"
        });
    }

    const sql = `
        SELECT *
        FROM otp_verifications
        WHERE mobile_number = ?
        AND is_verified = FALSE
        AND expires_at > NOW()
        ORDER BY created_at DESC
        LIMIT 1
    `;

    db.query(sql, [mobile_number], async (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (result.length === 0) {
            return res.status(400).json({
                message: "OTP expired or not found"
            });
        }

        const otpRecord = result[0];

        if (otpRecord.attempts >= 5) {
            return res.status(429).json({
                message: "Maximum OTP attempts exceeded"
            });
        }

        const isMatch = await bcrypt.compare(
            otp.toString(),
            otpRecord.otp_hash
        );

        if (!isMatch) {
            db.query(
                "UPDATE otp_verifications SET attempts = attempts + 1 WHERE otp_id = ?",
                [otpRecord.otp_id]
            );

            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        db.query(
            "UPDATE otp_verifications SET is_verified = TRUE WHERE otp_id = ?",
            [otpRecord.otp_id],
            (err) => {
                if (err) {
                    return res.status(500).json({
                        message: "OTP verification failed"
                    });
                }

                res.status(200).json({
                    message: "OTP verified successfully. Login successful!"
                });
            }
        );
    });
};
module.exports = {
    getCustomerByMobile,
    getCustomerDashboard,
    getUsageHistory,
    rechargeCustomer,
    getRechargeHistory,
    getPostpaidBills,
    payPostpaidBill,
    generateOTP,
    verifyOTP
};