

// TOAST MESSAGE
function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// SIDEBAR ACTIVE LINK
const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
    link.addEventListener("click", function () {
        navLinks.forEach(item => item.classList.remove("active"));
        this.classList.add("active");
    });
});

// API URL
const API_URL = "http://localhost:5000/api";

// 1. PLAN CATALOG
async function loadPlans() {
    try {
        const response = await fetch(`${API_URL}/plans`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load plans");
        }

        const planGrid = document.querySelector(".plan-grid");
        const newPlanSelect = document.getElementById("newPlan");

        planGrid.innerHTML = "";
        newPlanSelect.innerHTML = '<option value="">Choose a plan</option>';

        result.plans.forEach(plan => {
            const option = document.createElement("option");
            option.value = plan.plan_id;
            option.textContent = `${plan.plan_name} - ₹${plan.price}`;
            newPlanSelect.appendChild(option);

            const card = document.createElement("div");
            card.className = "plan-card";

            card.innerHTML = `
                <span class="plan-label">${plan.plan_name}</span>
                <h3>${plan.plan_name}</h3>
                <h1>₹${plan.price}<span>/${plan.validity_days} days</span></h1>
                <ul>
                    <li>${plan.data_limit} Data</li>
                    <li>${plan.calls_limit} Calls</li>
                    <li>${plan.sms_limit} SMS</li>
                </ul>
                <button class="primary-btn select-plan"
                    data-plan-id="${plan.plan_id}">
                    Select Plan
                </button>
            `;

            planGrid.appendChild(card);
        });

    } catch (error) {
        console.error("Plan loading error:", error);
        showToast("Unable to load plans. Check whether backend is running.");
    }
}

document.querySelector(".plan-grid").addEventListener("click", function(event) {
    const button = event.target.closest(".select-plan");

    if (!button) return;

    const newPlanSelect = document.getElementById("newPlan");
    newPlanSelect.value = button.dataset.planId;

    const selectedText = newPlanSelect.selectedOptions[0]?.textContent;

    if (selectedText) {
        showToast(`${selectedText} selected successfully!`);

        document.getElementById("change").scrollIntoView({
            behavior: "smooth"
        });
    }
});

loadPlans();

// 2. PLAN CHANGE
document.getElementById("planChangeForm")
    .addEventListener("submit", async function (event) {
        event.preventDefault();

        const newPlanSelect = document.getElementById("newPlan");
        const selectedPlan = newPlanSelect.value;

        if (!selectedPlan) {
            showToast("Please select a new plan.");
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/subscriptions/change-plan`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        customer_id: 1,
                        plan_id: Number(selectedPlan)
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Plan change failed");
            }

            document.getElementById("currentPlan").textContent =
                newPlanSelect.selectedOptions[0].textContent;

            showToast("Plan changed successfully!");
            this.reset();

        } catch (error) {
            console.error("Plan Change Error:", error);
            showToast(error.message);
        }
    });

// 3. ADD-ON PURCHASE
async function loadAddons() {
    try {
        const response = await fetch(`${API_URL}/addons`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load add-ons");
        }

        const addonGrid = document.querySelector(".addon-grid");
        addonGrid.innerHTML = "";

        result.addons.forEach(addon => {
            addonGrid.innerHTML += `
                <div class="addon-card">
                    <div class="addon-icon">📦</div>
                    <h3>${addon.addon_name}</h3>
                    <p>${addon.description || addon.addon_type}</p>
                    <h2>₹${addon.price}</h2>
                    <button class="primary-btn buy-addon"
                        data-addon-id="${addon.addon_id}">
                        Purchase
                    </button>
                </div>
            `;
        });

    } catch (error) {
        console.error("Add-on loading error:", error);
        showToast(error.message);
    }
}

loadAddons();

// Purchase Add-on
document.querySelector(".addon-grid").addEventListener("click", async function(event) {
    const button = event.target.closest(".buy-addon");

    if (!button) return;

    try {
        const response = await fetch(`${API_URL}/addons/purchase`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                customer_id: 1,
                addon_id: Number(button.dataset.addonId)
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Purchase failed");
        }

        showToast("Add-on purchased successfully!");

    } catch (error) {
        console.error("Add-on purchase error:", error);
        showToast(error.message);
    }
});

// 4. SERVICE REQUEST HISTORY
async function loadServiceRequestHistory() {
    const historyContainer = document.getElementById("serviceRequestHistory");

    if (!historyContainer) {
        console.error("serviceRequestHistory element not found");
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/service-requests/customer/1`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load service requests");
        }

        const requests = data.requests || [];

        if (requests.length === 0) {
            historyContainer.innerHTML = "<p>No service requests found.</p>";
            return;
        }

        historyContainer.innerHTML = "";

        requests.forEach(request => {
            const card = document.createElement("div");
            card.className = "service-request-item";

            const type = document.createElement("h4");
            type.textContent = request.request_type;

            const description = document.createElement("p");
            description.textContent = request.description;

            const status = document.createElement("p");
            status.textContent = "Status: " + request.status;

            const date = document.createElement("small");
            date.textContent = request.created_at
                ? new Date(request.created_at).toLocaleString()
                : "";

            card.append(type, description, status, date);
            historyContainer.appendChild(card);
        });

    } catch (error) {
        console.error("Service Request History Error:", error);
        historyContainer.textContent = "Failed to load service requests.";
    }
}

// SERVICE REQUEST SUBMIT
document.getElementById("serviceForm")
    .addEventListener("submit", async function(event) {
        event.preventDefault();

        const requestType = document.getElementById("requestType").value;
        const description = document.getElementById("serviceDescription").value;

        try {
            const response = await fetch(`${API_URL}/service-requests`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    customer_id: 1,
                    request_type: requestType,
                    description: description
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Service request failed");
            }

            showToast("Service request submitted successfully!");

            this.reset();

            // Refresh recent service requests
            await loadServiceRequestHistory();

        } catch (error) {
            console.error("Service Request Error:", error);
            showToast(error.message);
        }
    });

// Load service request history when page opens
loadServiceRequestHistory();

// 5. TICKET STORAGE
const tickets = JSON.parse(localStorage.getItem("tickets")) || [];

// 6. COMPLAINT REGISTRATION
document.getElementById("complaintForm")
    .addEventListener("submit", async function (event) {
        event.preventDefault();

        const category = document.getElementById("complaintCategory").value;
        const description = document.getElementById("complaintDescription").value;

        try {
            const response = await fetch(`${API_URL}/complaints`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    customer_id: 1,
                    complaint_type: category,
                    description: description
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Complaint submission failed");
            }

            const ticketId = "TKT" + result.complaint_id;

            const ticket = {
                ticketId: ticketId,
                category: category,
                description: description,
                status: "Pending"
            };

            tickets[ticketId] = ticket;

            localStorage.setItem("tickets", JSON.stringify(tickets));

            showToast(`Complaint registered. Your Ticket ID is ${ticketId}`);

            document.getElementById("ticketInput").value = ticketId;

            document.getElementById("ticketResult").innerHTML =
                `<strong>Ticket ID:</strong> ${ticketId}<br>
                 <strong>Category:</strong> ${category}<br>
                 <strong>Status:</strong> Pending`;

            this.reset();

        } catch (error) {
            console.error("Complaint Error:", error);
            showToast(error.message);
        }
    });

// 7. TICKET TRACKING
document.getElementById("trackForm")
    .addEventListener("submit", async function (event) {
        event.preventDefault();

        const ticketId = document.getElementById("ticketInput")
            .value.trim().toUpperCase();

        const result = document.getElementById("ticketResult");

        const complaintId = ticketId.replace("TKT", "");

        if (!/^\d+$/.test(complaintId)) {
            result.textContent = "Invalid Ticket ID. Example: TKT8";
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/complaints/track/${complaintId}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Ticket not found");
            }

            const complaint = data.complaint;

            result.innerHTML = `
                <strong>Ticket ID:</strong> TKT${complaint.complaint_id}<br>
                <strong>Category:</strong> ${complaint.complaint_type}<br>
                <strong>Description:</strong> ${complaint.description}<br>
                <strong>Status:</strong> ${complaint.status}
            `;

        } catch (error) {
            console.error("Ticket Tracking Error:", error);
            result.textContent = error.message;
        }
    });

// 8. USAGE ALERT PREFERENCES
const alertCheckboxes = document.querySelectorAll(
    ".toggle-row input[type='checkbox']"
);

const saveAlertsButton = document.getElementById("saveAlerts");

// Load saved preferences
async function loadAlertPreferences() {
    try {
        const response = await fetch(
            `${API_URL}/usage-alerts/preferences/1`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load preferences");
        }

        const preferences = data.preferences;

        alertCheckboxes[0].checked = Boolean(preferences.alert_50);
        alertCheckboxes[1].checked = Boolean(preferences.alert_80);
        alertCheckboxes[2].checked = Boolean(preferences.alert_100);

    } catch (error) {
        console.error("Load Alert Preferences Error:", error);
    }
}

// Save preferences
saveAlertsButton.addEventListener("click", async function () {
    try {
        const response = await fetch(
            `${API_URL}/usage-alerts/preferences`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    customer_id: 1,
                    alert_50: alertCheckboxes[0].checked,
                    alert_80: alertCheckboxes[1].checked,
                    alert_100: alertCheckboxes[2].checked
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to save preferences");
        }

        showToast("Usage alert preferences saved successfully!");

    } catch (error) {
        console.error("Save Alert Preferences Error:", error);
        showToast("Failed to save alert preferences.");
    }
});

loadAlertPreferences();

// 9. USAGE ALERTS
async function loadUsageAlerts() {
    const alertsList = document.getElementById("alertsList");

    try {
        const response = await fetch(`${API_URL}/usage-alerts/customer/1`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load usage alerts");
        }

        if (!data.alerts || data.alerts.length === 0) {
            alertsList.innerHTML = `
                <h3>Recent Usage Alerts</h3>
                <p>No usage alerts available.</p>
            `;
            return;
        }

        alertsList.innerHTML = "<h3>Recent Usage Alerts</h3>";

        data.alerts.forEach(alert => {
            const alertItem = document.createElement("div");
            alertItem.className = "alert-item";

            const message = document.createElement("p");
            message.textContent = alert.alert_message || alert.alert_type;

            const date = document.createElement("small");
            date.textContent = alert.created_at
                ? new Date(alert.created_at).toLocaleString()
                : "";

            alertItem.appendChild(message);
            alertItem.appendChild(date);
            alertsList.appendChild(alertItem);
        });

    } catch (error) {
        console.error("Usage Alerts Error:", error);
        alertsList.innerHTML = `
            <h3>Recent Usage Alerts</h3>
            <p>Failed to load usage alerts.</p>
        `;
    }
}

loadUsageAlerts();

// 10. DASHBOARD
async function loadDashboard() {
    try {
        const response = await fetch(`${API_URL}/dashboard/customer/1`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load dashboard");
        }

        const customer = data.customer;
        console.log("CUSTOMER DATA:", customer);

        const subscription = data.subscription;

        if (customer) {
            const customerName =
                customer.full_name ||
                customer.name ||
                customer.customer_name ||
                "Customer";

            const customerPhone = customer.phone || "Not available";

            const dashboardPhone = document.getElementById("dashboardPhone");

            if (dashboardPhone) {
                dashboardPhone.textContent = customerPhone;
            }

            const nameElement = document.getElementById("customerName");

            if (nameElement) {
                nameElement.textContent = customerName;
            }

            const phoneElement = document.getElementById("customerPhone");

            if (phoneElement) {
                phoneElement.textContent = customerPhone;
            }

            const avatar = document.getElementById("customerAvatar");

            if (avatar) {
                avatar.textContent = customerName.charAt(0).toUpperCase();
            }

            const welcome = document.querySelector(".user-name");

            if (welcome) {
                welcome.textContent = `Welcome, ${customerName}`;
            }
        }

        const currentPlan = document.getElementById("currentPlan");

        if (currentPlan) {
            if (subscription) {
                currentPlan.textContent =
                    `${subscription.plan_name} ₹${subscription.price}`;
            } else {
                currentPlan.textContent = "No Active Plan";
            }
        }

        const currentPlanInput = document.getElementById("currentPlanInput");

        if (currentPlanInput) {
            if (subscription) {
                currentPlanInput.value =
                    `${subscription.plan_name} ₹${subscription.price}`;
            } else {
                currentPlanInput.value = "No Active Plan";
            }
        }

    } catch (error) {
        console.error("Dashboard Error:", error);
    }

    // Load Data Usage
    try {
        const response = await fetch(`${API_URL}/data-usage/customer/1`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load data usage");
        }

        const usage = data.usage;
        const usageElement = document.getElementById("dashboardDataUsage");

        if (usageElement) {
            if (usage) {
                usageElement.textContent =
                    `${usage.data_used_gb} GB / ${usage.daily_limit_gb} GB`;
            } else {
                usageElement.textContent = "No usage data";
            }
        }

    } catch (error) {
        console.error("Data Usage Error:", error);
    }
}

// 11. PLAN COMPARISON
async function loadPlanComparison() {
    try {
        const response = await fetch(`${API_URL}/plans`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load comparison");
        }

        const plans = result.plans || [];

        const head =
            document.getElementById("comparisonHead") ||
            document.querySelector("#comparison thead");

        const body =
            document.getElementById("comparisonBody") ||
            document.querySelector("#comparison tbody");

        if (!head || !body) {
            console.error("Plan comparison table elements not found");
            return;
        }

        head.innerHTML = "";
        body.innerHTML = "";

        const headerRow = document.createElement("tr");
        headerRow.innerHTML = "<th>Features</th>";

        plans.forEach(plan => {
            const th = document.createElement("th");
            th.textContent = plan.plan_name;
            headerRow.appendChild(th);
        });

        head.appendChild(headerRow);

        const features = [
            { label: "Price", key: "price", prefix: "₹" },
            { label: "Data", key: "data_limit" },
            { label: "Calls", key: "calls_limit" },
            { label: "SMS", key: "sms_limit" },
            { label: "Validity", key: "validity_days", suffix: " Days" }
        ];

        features.forEach(feature => {
            const row = document.createElement("tr");

            const labelCell = document.createElement("td");
            labelCell.textContent = feature.label;
            row.appendChild(labelCell);

            plans.forEach(plan => {
                const cell = document.createElement("td");
                const value = plan[feature.key] ?? "-";

                cell.textContent =
                    (feature.prefix || "") +
                    value +
                    (feature.suffix || "");

                row.appendChild(cell);
            });

            body.appendChild(row);
        });

    } catch (error) {
        console.error("Plan Comparison Error:", error);
        showToast("Unable to load plan comparison.");
    }
}

loadPlanComparison();
loadDashboard();
