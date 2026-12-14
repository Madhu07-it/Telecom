
document.addEventListener("DOMContentLoaded", function () {

    const toast = document.getElementById("toast");

    function showToast(message) {
        if (!toast) {
            alert(message);
            return;
        }
        toast.textContent = message;
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 3000);
    }

    // LOAD CURRENT PLAN FROM DATABASE
    async function loadCurrentPlan() {
        try {
            const response = await fetch("/api/customers/");
            if (!response.ok) throw new Error("Could not load customer");

            const customers = await response.json();
            const customer = customers.find(item => item.id === 1);

            if (customer) {
                const currentPlan = document.getElementById("currentPlan");
                if (currentPlan) {
                    currentPlan.textContent = customer.current_plan;
                }

                const currentPlanDisplay =
                    document.getElementById("currentPlanDisplay");

                if (currentPlanDisplay) {
                    currentPlanDisplay.value = customer.current_plan;
                }
            }
        } catch (error) {
            console.error("Plan loading error:", error);
        }
    }

    loadCurrentPlan();

    // LOAD PURCHASE HISTORY FROM DATABASE
    async function loadPurchaseHistory() {
        const historyBody = document.getElementById("purchaseHistoryBody");
        if (!historyBody) return;

        try {
            const response = await fetch("/api/addons/purchase-history/1/");
            if (!response.ok) throw new Error("Could not load purchase history");

            const data = await response.json();
            historyBody.innerHTML = "";

            if (!data.purchases || data.purchases.length === 0) {
                historyBody.innerHTML = `
                    <tr><td colspan="5">No purchases found.</td></tr>`;
                return;
            }

            data.purchases.forEach(purchase => {
                const row = document.createElement("tr");

                const values = [
                    purchase.purchase_id,
                    purchase.addon,
                    `₹${Number(purchase.amount).toFixed(2)}`,
                    purchase.status,
                    purchase.purchased_at
                ];

                values.forEach(value => {
                    const cell = document.createElement("td");
                    cell.textContent = value ?? "-";
                    row.appendChild(cell);
                });

                historyBody.appendChild(row);
            });

        } catch (error) {
            historyBody.innerHTML = `
                <tr><td colspan="5">Unable to load purchase history.</td></tr>`;
            console.error("Purchase history error:", error);
        }
    }

    loadPurchaseHistory();

    // PLAN SELECTION
    document.querySelectorAll(".select-plan").forEach(button => {
        button.addEventListener("click", function () {
            const plan = this.dataset.plan;
            const price = this.dataset.price;
            const newPlan = document.getElementById("newPlan");

            if (confirm(`Select ${plan} for ₹${price}?`)) {
                if (newPlan) newPlan.value = plan;
                showToast(`${plan} selected. Submit Plan Change to continue.`);
            }
        });
    });

    // PLAN CHANGE - DATABASE
    const planChangeForm = document.getElementById("planChangeForm");

    if (planChangeForm) {
        planChangeForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const selectedPlan = document.getElementById("newPlan")?.value;

            if (!selectedPlan) {
                showToast("Please select a plan.");
                return;
            }

            try {
                const response = await fetch("/api/customers/change-plan/", {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({
                        customer_id: 1,
                        plan_name: selectedPlan
                    })
                });

                const result = await response.json();

                if (!response.ok) {
                    showToast(result.error || "Plan change failed.");
                    return;
                }

                await loadCurrentPlan();
                showToast("Plan changed and saved successfully!");
                planChangeForm.reset();

            } catch (error) {
                showToast("Server connection failed. Please try again.");
                console.error(error);
            }
        });
    }

    // ADD-ON PURCHASE - DATABASE
    document.querySelectorAll(".buy-addon").forEach(button => {
        button.addEventListener("click", async function () {

            const addonId = this.dataset.addonId;
            const addon = this.dataset.addon;
            const price = this.dataset.price;

            if (!addonId) {
                showToast("Add-on ID missing. Contact administrator.");
                return;
            }

            if (!confirm(`Purchase ${addon} for ₹${price}?`)) return;

            this.disabled = true;

            try {
                const response = await fetch("http://127.0.0.1:8000/api/addons/purchase/", {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({
                        customer_id: 1,
                        addon_id: Number(addonId)
                    })
                });

                const result = await response.json();

                if (!response.ok) {
                    showToast(result.error || "Add-on purchase failed.");
                    return;
                }

                showToast(
                    `${addon} purchase recorded! ID: ${result.purchase_id}`
                );

                await loadPurchaseHistory();

            } catch (error) {
                showToast("Server connection failed. Please try again.");
                console.error("Add-on purchase error:", error);
            } finally {
                this.disabled = false;
            }
        });
    });

    // SERVICE REQUEST - DATABASE
    const serviceForm = document.getElementById("serviceForm");

    if (serviceForm) {
        serviceForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const requestType =
                document.getElementById("requestType")?.value;

            const priorityElement =
                document.getElementById("requestPriority");

            const priority = priorityElement
                ? priorityElement.value
                : "Medium";

            if (!requestType) {
                showToast("Please select a request type.");
                return;
            }

            const submitButton = serviceForm.querySelector(
                'button[type="submit"]'
            );

            if (submitButton) submitButton.disabled = true;

            try {
                const response = await fetch(
                    "/api/service-requests/create/",
                    {
                        method: "POST",
                        headers: {"Content-Type": "application/json"},
                        body: JSON.stringify({
                            customer_id: 1,
                            request_type: requestType,
                            priority: priority
                        })
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    showToast(result.error || "Request submission failed.");
                    return;
                }

                showToast(
                    `Request submitted! Ticket ID: ${result.ticket_id}`
                );

                serviceForm.reset();

            } catch (error) {
                showToast("Server connection failed. Please try again.");
                console.error("Service request error:", error);
            } finally {
                if (submitButton) submitButton.disabled = false;
            }
        });
    }

    // COMPLAINT REGISTRATION - DATABASE
    const complaintForm = document.getElementById("complaintForm");

    if (complaintForm) {
        complaintForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const category =
                document.getElementById("complaintCategory").value;

            const description =
                document.getElementById("complaintDescription").value;

            if (!category || !description.trim()) {
                showToast("Please enter complaint details.");
                return;
            }

            const submitButton = complaintForm.querySelector(
                'button[type="submit"]'
            );

            if (submitButton) submitButton.disabled = true;

            try {
                const response = await fetch("/api/complaints/", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        customer_id: 1,
                        category: category,
                        description: description
                    })
                });

                const result = await response.json();

                if (!response.ok) {
                    showToast(result.error || "Complaint registration failed.");
                    return;
                }

                const ticketResult =
                    document.getElementById("ticketResult");

                if (ticketResult) {
                    ticketResult.textContent =
                        `Complaint registered! Ticket ID: ${result.ticket_id} | Status: ${result.status}`;
                }

                showToast("Complaint registered successfully!");
                complaintForm.reset();

            } catch (error) {
                showToast("Server connection failed.");
                console.error("Complaint registration error:", error);
            } finally {
                if (submitButton) submitButton.disabled = false;
            }
        });
    }

    // TICKET TRACKING - DATABASE
    const trackForm = document.getElementById("trackForm");

    if (trackForm) {
        trackForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const ticketId =
                document.getElementById("ticketInput").value.trim();

            const ticketResult =
                document.getElementById("ticketResult");

            if (!ticketId) {
                ticketResult.textContent = "Please enter a Ticket ID.";
                return;
            }

            ticketResult.textContent = "Checking ticket status...";

            try {
                const response = await fetch(
                    `/api/service-requests/track/${encodeURIComponent(ticketId)}/`
                );

                const result = await response.json();

                if (!response.ok) {
                    ticketResult.textContent =
                        result.error || "Ticket not found.";
                    return;
                }

                ticketResult.textContent =
                    `Ticket ${result.ticket_id}: ${result.request_type} | Status: ${result.status} | Priority: ${result.priority}`;

            } catch (error) {
                ticketResult.textContent =
                    "Unable to connect to server. Please try again.";
                console.error(error);
            }
        });
    }

    // USAGE ALERTS (DEMO)
    const saveAlerts = document.getElementById("saveAlerts");

    if (saveAlerts) {
        saveAlerts.addEventListener("click", function () {
            showToast("Alert preferences saved for this demo.");
        });
    }

    // SIDEBAR NAVIGATION
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", function () {
            document.querySelectorAll(".nav-link").forEach(item => {
                item.classList.remove("active");
            });
            this.classList.add("active");
        });
    });

});
