
const db = require("../config/database");

// Get Alert Preferences
exports.getAlertPreferences = async (req, res) => {
    try {
        const { customer_id } = req.params;

        const [preferences] = await db.query(
            `SELECT * FROM usage_alert_preferences
             WHERE customer_id = ?`,
            [customer_id]
        );

        if (preferences.length === 0) {
            return res.status(200).json({
                success: true,
                preferences: {
                    alert_50: true,
                    alert_80: true,
                    alert_100: true
                }
            });
        }

        return res.status(200).json({
            success: true,
            preferences: preferences[0]
        });

    } catch (error) {
        console.error("GET ALERT PREFERENCES ERROR:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Save Alert Preferences
exports.saveAlertPreferences = async (req, res) => {
    try {
        const { customer_id, alert_50, alert_80, alert_100 } = req.body;

        if (!customer_id || typeof alert_50 !== "boolean" ||
            typeof alert_80 !== "boolean" ||
            typeof alert_100 !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "All preference details are required"
            });
        }

        await db.query(
            `INSERT INTO usage_alert_preferences
             (customer_id, alert_50, alert_80, alert_100)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
             alert_50 = VALUES(alert_50),
             alert_80 = VALUES(alert_80),
             alert_100 = VALUES(alert_100)`,
            [customer_id, alert_50, alert_80, alert_100]
        );

        return res.status(200).json({
            success: true,
            message: "Alert preferences saved successfully"
        });

    } catch (error) {
        console.error("SAVE ALERT PREFERENCES ERROR:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
