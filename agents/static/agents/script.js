
// =====================================
// Z-TELECOM AGENT CONSOLE
// Django Backend API Integration
// =====================================

let customerBalance = 0;
let currentCustomer = null;

// 1. LOAD CUSTOMER DATA

async function loadCustomers() {
    try {
        const response = await fetch("/api/customers/");

        if (!response.ok) {
            throw new Error("Customer API failed");
        }

        const customers = await response.json();

        document.getElementById("totalCustomers").textContent =
            customers.length;

        if (customers.length === 0) {
            document.getElementById("customerName").textContent =
                "No customers found";
            return;
        }

        displayCustomer(customers[0]);

    } catch (error) {
        console.error("Customer API Error:", error);
        document.getElementById("customerName").textContent =
            "Unable to load customer";
    }
}

// 2. DISPLAY CUSTOMER DETAILS

function displayCustomer(customer) {
    currentCustomer = customer;
    customerBalance = Number(customer.account_balance);

    document.getElementById("customerName").textContent =
        customer.name;

    document.getElementById("customerAvatar").textContent =
        customer.name.split(" ")
            .map(word => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();

    document.getElementById("customerId").textContent =
        "CUS" + String(customer.id).padStart(5, "0");

    document.getElementById("customerMobile").textContent =
        customer.mobile_number;

    document.getElementById("customerEmail").textContent =
        customer.email || "Not provided";

    document.getElementById("customerPlan").textContent =
        customer.current_plan;

    document.getElementById("customerBalance").textContent =
        "₹" + customerBalance.toLocaleString("en-IN");

    document.getElementById("balance").textContent =
        "₹" + customerBalance.toLocaleString("en-IN");

    document.getElementById("customerDataUsed").textContent =
        customer.data_used + " GB";

    document.getElementById("usageData").innerHTML =
        customer.data_used + " <small>GB</small>";

    const percentage = Math.min(
        (Number(customer.data_used) / 100) * 100,
        100
    );

    document.getElementById("usageProgress").style.width =
        percentage + "%";

    document.getElementById("creditCustomer").value =
        customer.name + " (CUS" +
        String(customer.id).padStart(5, "0") + ")";
}

// 3. LOAD SERVICE REQUESTS FROM DATABASE

async function loadServiceRequests() {
    const tbody = document.getElementById("requestsBody");
    const recordCount = document.getElementById("requestRecordCount");

    try {
        const response = await fetch("/api/service-requests/");

        if (!response.ok) {
            throw new Error("Service Request API failed");
        }

        const requests = await response.json();

        tbody.innerHTML = "";

        if (requests.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6">No service requests found.</td>
                </tr>
            `;
        }

        requests.forEach(item => {
            const row = document.createElement("tr");

            const ticketCell = document.createElement("td");
            ticketCell.textContent = "#" + item.ticket_id;

            const customerCell = document.createElement("td");
            customerCell.textContent = item.customer;

            const typeCell = document.createElement("td");
            typeCell.textContent = item.request_type;

            const dateCell = document.createElement("td");
            dateCell.textContent = item.created_at;

            const priorityCell = document.createElement("td");
            const priority = document.createElement("span");
            priority.className = "priority " + item.priority.toLowerCase();
            priority.textContent = item.priority;
            priorityCell.appendChild(priority);

            const statusCell = document.createElement("td");
            const select = document.createElement("select");

            select.className = "status-select";

            ["Pending", "In Progress", "Resolved"].forEach(status => {
                const option = document.createElement("option");

                option.value = status;
                option.textContent = status;

                if (item.status === status) {
                    option.selected = true;
                }

                select.appendChild(option);
            });

            // SAVE STATUS IN DATABASE
            select.addEventListener("change", async function () {
                await updateRequestStatus(
                    item.ticket_id,
                    select
                );
            });

            statusCell.appendChild(select);

            row.append(
                ticketCell,
                customerCell,
                typeCell,
                dateCell,
                priorityCell,
                statusCell
            );

            tbody.appendChild(row);
        });

        recordCount.textContent = requests.length + " records";

        updateRequestCount();
        filterRequests();

    } catch (error) {
        console.error("Service Request API Error:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="6">Unable to load service requests.</td>
            </tr>
        `;

        recordCount.textContent = "0 records";
    }
}

// 4. UPDATE REQUEST STATUS IN DATABASE

async function updateRequestStatus(ticketId, select) {
    const newStatus = select.value;
    const oldStatus = select.dataset.previousStatus || "Pending";

    select.disabled = true;

    try {
        const response = await fetch(
            "/api/service-requests/update/",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ticket_id: ticketId,
                    status: newStatus
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Status update failed");
        }

        select.dataset.previousStatus = newStatus;

        updateRequestCount();
        filterRequests();

        showToast("Status saved successfully!");

    } catch (error) {
        console.error("Status Update Error:", error);

        select.value = oldStatus;

        showToast("Unable to update status. Try again.");

    } finally {
        select.disabled = false;
    }
}

// 5. GLOBAL SEARCH

const globalSearch = document.getElementById("globalSearch");

globalSearch.addEventListener("input", function () {
    filterRequests();

    const value = this.value.toLowerCase();

    const customerCard =
        document.querySelector(".customer-card");

    if (customerCard) {
        customerCard.style.display =
            customerCard.textContent.toLowerCase().includes(value) ||
            value === "" ? "" : "none";
    }
});

// 6. SERVICE REQUEST FILTER

const statusFilter = document.getElementById("statusFilter");

function filterRequests() {
    const selectedStatus = statusFilter.value;
    const searchValue = globalSearch.value.toLowerCase();

    document.querySelectorAll("#requestTable tbody tr")
        .forEach(row => {
            const select = row.querySelector(".status-select");

            const status = select ? select.value : "";

            const matchesStatus =
                selectedStatus === "all" ||
                status === selectedStatus;

            const matchesSearch =
                row.textContent.toLowerCase().includes(searchValue);

            row.style.display =
                matchesStatus && matchesSearch ? "" : "none";
        });
}

statusFilter.addEventListener("change", filterRequests);

// 7. UPDATE OPEN REQUEST COUNT

function updateRequestCount() {
    const statusSelects =
        document.querySelectorAll(".status-select");

    let count = 0;

    statusSelects.forEach(select => {
        if (select.value !== "Resolved") {
            count++;
        }
    });

    document.getElementById("openCount").textContent = count;
}

// 8. GOODWILL CREDIT MODAL

const creditModal = document.getElementById("creditModal");
const openCredit = document.getElementById("openCredit");
const closeCredit = document.getElementById("closeCredit");
const creditForm = document.getElementById("creditForm");

openCredit.addEventListener("click", () => {
    creditModal.classList.add("show");
});

closeCredit.addEventListener("click", () => {
    creditModal.classList.remove("show");
});

creditModal.addEventListener("click", event => {
    if (event.target === creditModal) {
        creditModal.classList.remove("show");
    }
});

// 9. GOODWILL CREDIT - FRONTEND DEMO ONLY

creditForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const amount = Number(
        document.getElementById("creditAmount").value
    );

    const reason =
        document.getElementById("creditReason").value;

    if (!Number.isFinite(amount) || amount < 1 || amount > 500) {
        showToast("Enter an amount between ₹1 and ₹500.");
        return;
    }

    if (!reason) {
        showToast("Please select a credit reason.");
        return;
    }

    customerBalance += amount;

    document.getElementById("balance").textContent =
        "₹" + customerBalance.toLocaleString("en-IN");

    document.getElementById("customerBalance").textContent =
        "₹" + customerBalance.toLocaleString("en-IN");

    creditModal.classList.remove("show");
    creditForm.reset();

    showToast("Demo credit issued successfully!");
});

// 10. TOAST MESSAGE

let toastTimer;

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// 11. SIDEBAR NAVIGATION

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
    link.addEventListener("click", function () {
        navLinks.forEach(item =>
            item.classList.remove("active")
        );

        this.classList.add("active");
    });
});

// 12. LOAD DATABASE DATA

loadCustomers();
loadServiceRequests();

console.log("Z-Telecom Agent Console loaded!");
