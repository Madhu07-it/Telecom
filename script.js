
// =====================================
// Z-TELECOM - MERGED JAVASCRIPT
// Agent Console + Customer Portal
// Django Backend Integration
// =====================================

let customerBalance = 0;
let currentCustomer = null;
let toastTimer;

// =====================================
// COMMON TOAST MESSAGE
// =====================================

function showToast(message) {
    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// =====================================
// COMMON SIDEBAR NAVIGATION
// =====================================

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
    link.addEventListener("click", function () {
        navLinks.forEach(item => item.classList.remove("active"));
        this.classList.add("active");
    });
});

// =====================================
// AGENT CONSOLE - LOAD CUSTOMERS
// =====================================

async function loadCustomers() {
    try {
        const response = await fetch("/api/customers/");

        if (!response.ok) {
            throw new Error("Unable to load customers");
        }

        const customers = await response.json();

        const totalCustomers = document.getElementById("totalCustomers");

        if (totalCustomers) {
            totalCustomers.textContent = customers.length;
        }

        if (customers.length === 0) {
            const customerName = document.getElementById("customerName");

            if (customerName) {
                customerName.textContent = "No customers found";
            }
            return;
        }

        displayCustomer(customers[0]);

    } catch (error) {
        console.error("Customer API Error:", error);

        const customerName = document.getElementById("customerName");

        if (customerName) {
            customerName.textContent = "Unable to load customer";
        }
    }
}

// =====================================
// AGENT CONSOLE - DISPLAY CUSTOMER
// =====================================

function displayCustomer(customer) {
    currentCustomer = customer;
    customerBalance = Number(customer.account_balance);

    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };

    setText("customerName", customer.name);

    setText(
        "customerAvatar",
        customer.name.split(" ")
            .map(word => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()
    );

    setText(
        "customerId",
        "CUS" + String(customer.id).padStart(5, "0")
    );

    setText("customerMobile", customer.mobile_number);
    setText("customerEmail", customer.email || "Not provided");
    setText("customerPlan", customer.current_plan);

    const balanceText =
        "₹" + customerBalance.toLocaleString("en-IN");

    setText("customerBalance", balanceText);
    setText("balance", balanceText);

    setText("customerDataUsed", customer.data_used + " GB");

    const usageData = document.getElementById("usageData");

    if (usageData) {
        usageData.innerHTML = customer.data_used + " <small>GB</small>";
    }

    const usageProgress = document.getElementById("usageProgress");

    if (usageProgress) {
        const percentage = Math.min(
            (Number(customer.data_used) / 100) * 100,
            100
        );

        usageProgress.style.width = percentage + "%";
    }

    const creditCustomer = document.getElementById("creditCustomer");

    if (creditCustomer) {
        creditCustomer.value =
            customer.name + " (CUS" +
            String(customer.id).padStart(5, "0") + ")";
    }
}

// =====================================
// AGENT CONSOLE - GLOBAL SEARCH
// =====================================

const globalSearch = document.getElementById("globalSearch");

if (globalSearch) {
    globalSearch.addEventListener("input", function () {
        const searchValue = this.value.toLowerCase();

        document.querySelectorAll("#requestTable tbody tr")
            .forEach(row => {
                row.style.display =
                    row.textContent.toLowerCase().includes(searchValue)
                        ? ""
                        : "none";
            });

        const customerCard = document.querySelector(".customer-card");

        if (customerCard) {
            customerCard.style.display =
                customerCard.textContent.toLowerCase().includes(searchValue) ||
                searchValue === ""
                    ? ""
                    : "none";
        }
    });
}

// =====================================
// AGENT CONSOLE - SERVICE REQUEST FILTER
// =====================================

const statusFilter = document.getElementById("statusFilter");

function filterRequests() {
    if (!statusFilter) return;

    const selectedStatus = statusFilter.value;
    const searchValue = globalSearch ? globalSearch.value.toLowerCase() : "";

    document.querySelectorAll("#requestTable tbody tr")
        .forEach(row => {
            const statusSelect = row.querySelector(".status-select");

            if (!statusSelect) return;

            const status = statusSelect.value;

            const matchesStatus =
                selectedStatus === "all" || status === selectedStatus;

            const matchesSearch =
                row.textContent.toLowerCase().includes(searchValue);

            row.style.display =
                matchesStatus && matchesSearch ? "" : "none";
        });
}

if (statusFilter) {
    statusFilter.addEventListener("change", filterRequests);
}

// =====================================
// AGENT CONSOLE - UPDATE REQUEST COUNT
// =====================================

const statusSelects = document.querySelectorAll(".status-select");

function updateRequestCount() {
    let openRequests = 0;

    statusSelects.forEach(select => {
        if (select.value !== "Resolved") {
            openRequests++;
        }
    });

    const openCount = document.getElementById("openCount");

    if (openCount) {
        openCount.textContent = openRequests;
    }
}

statusSelects.forEach(select => {
    select.addEventListener("change", function () {
        updateRequestCount();
        filterRequests();
        showToast("Service request status updated!");
    });
});

updateRequestCount();

// =====================================
// AGENT CONSOLE - GOODWILL CREDIT MODAL
// =====================================

const creditModal = document.getElementById("creditModal");
const openCredit = document.getElementById("openCredit");
const closeCredit = document.getElementById("closeCredit");
const creditForm = document.getElementById("creditForm");

if (openCredit && creditModal) {
    openCredit.addEventListener("click", () => {
        creditModal.classList.add("show");
    });
}

if (closeCredit && creditModal) {
    closeCredit.addEventListener("click", () => {
        creditModal.classList.remove("show");
    });
}

if (creditModal) {
    creditModal.addEventListener("click", event => {
        if (event.target === creditModal) {
            creditModal.classList.remove("show");
        }
    });
}

// =====================================
// AGENT CONSOLE - PROCESS GOODWILL CREDIT
// Frontend demo only; does not save to DB.
// =====================================

if (creditForm) {
    creditForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const amount = Number(
            document.getElementById("creditAmount")?.value
        );

        const reason =
            document.getElementById("creditReason")?.value;

        if (!Number.isFinite(amount) || amount < 1 || amount > 500) {
            showToast("Enter an amount between ₹1 and ₹500.");
            return;
        }

        if (!reason) {
            showToast("Please select a credit reason.");
            return;
        }

        customerBalance += amount;

        const balanceText =
            "₹" + customerBalance.toLocaleString("en-IN");

        const balance = document.getElementById("balance");
        const customerBalanceElement =
            document.getElementById("customerBalance");

        if (balance) balance.textContent = balanceText;

        if (customerBalanceElement) {
            customerBalanceElement.textContent = balanceText;
        }

        if (creditModal) creditModal.classList.remove("show");

        creditForm.reset();

        showToast("Demo credit issued successfully!");
    });
}

// =====================================
// CUSTOMER PORTAL - PLAN CATALOG
// =====================================

const planButtons = document.querySelectorAll(".select-plan");

planButtons.forEach(button => {
    button.addEventListener("click", function () {
        const plan = this.dataset.plan;
        const price = this.dataset.price;

        const newPlan = document.getElementById("newPlan");

        if (newPlan) newPlan.value = plan;

        showToast(`${plan} selected. Price: ₹${price}`);

        document.getElementById("change")?.scrollIntoView({
            behavior: "smooth"
        });
    });
});

// =====================================
// CUSTOMER PORTAL - PLAN CHANGE
// =====================================

const planChangeForm = document.getElementById("planChangeForm");

if (planChangeForm) {
    planChangeForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const selectedPlan =
            document.getElementById("newPlan")?.value;

        if (!selectedPlan) {
            showToast("Please select a new plan.");
            return;
        }

        const currentPlan =
            document.getElementById("currentPlan");

        if (currentPlan) {
            currentPlan.textContent = selectedPlan;
        }

        showToast("Demo: Plan change request submitted successfully!");

        this.reset();
    });
}

// =====================================
// CUSTOMER PORTAL - ADD-ON PURCHASE
// =====================================

const addonButtons = document.querySelectorAll(".buy-addon");

addonButtons.forEach(button => {
    button.addEventListener("click", function () {
        const addon = this.dataset.addon;
        const price = this.dataset.price;

        showToast(
            `Demo: ${addon} selected for ₹${price}. No payment was made.`
        );
    });
});

// =====================================
// CUSTOMER PORTAL - SERVICE REQUEST
// =====================================

const serviceForm = document.getElementById("serviceForm");

if (serviceForm) {
    serviceForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const requestType =
            document.getElementById("requestType")?.value;

        showToast(
            `Demo: ${requestType} request submitted successfully!`
        );

        this.reset();
    });
}

// =====================================
// CUSTOMER PORTAL - COMPLAINT STORAGE
// Current browser session demo only.
// =====================================

const tickets = {};
let ticketCounter = 1001;

// =====================================
// CUSTOMER PORTAL - COMPLAINT REGISTRATION
// =====================================

const complaintForm = document.getElementById("complaintForm");

if (complaintForm) {
    complaintForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const category =
            document.getElementById("complaintCategory")?.value;

        const description =
            document.getElementById("complaintDescription")?.value;

        const ticketId = "TKT" + ticketCounter++;

        tickets[ticketId] = {
            category: category,
            description: description,
            status: "Open"
        };

        showToast(
            `Complaint registered. Your Ticket ID is ${ticketId}`
        );

        const ticketInput = document.getElementById("ticketInput");

        if (ticketInput) ticketInput.value = ticketId;

        const ticketResult = document.getElementById("ticketResult");

        if (ticketResult) {
            ticketResult.innerHTML =
                `<strong>Ticket ID:</strong> ${ticketId}<br>
                 <strong>Category:</strong> ${category}<br>
                 <strong>Status:</strong> Open`;
        }

        this.reset();
    });
}

// =====================================
// CUSTOMER PORTAL - TICKET TRACKING
// =====================================

const trackForm = document.getElementById("trackForm");

if (trackForm) {
    trackForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const ticketId =
            document.getElementById("ticketInput")
                ?.value.trim().toUpperCase();

        const result = document.getElementById("ticketResult");

        if (!result) return;

        if (tickets[ticketId]) {
            const ticket = tickets[ticketId];

            result.innerHTML =
                `<strong>Ticket ID:</strong> ${ticketId}<br>
                 <strong>Category:</strong> ${ticket.category}<br>
                 <strong>Status:</strong> ${ticket.status}`;
        } else {
            result.textContent =
                "Ticket not found. Register a complaint in this demo first.";
        }
    });
}

// =====================================
// CUSTOMER PORTAL - USAGE ALERTS
// =====================================

const saveAlerts = document.getElementById("saveAlerts");

if (saveAlerts) {
    saveAlerts.addEventListener("click", function () {
        const checkboxes = document.querySelectorAll(
            ".toggle-row input[type='checkbox']"
        );

        let enabledCount = 0;

        checkboxes.forEach(checkbox => {
            if (checkbox.checked) {
                enabledCount++;
            }
        });

        showToast(
            `${enabledCount} usage alert preferences enabled in this demo.`
        );
    });
}

// =====================================
// INITIALIZATION
// =====================================

if (document.getElementById("totalCustomers") ||
    document.getElementById("customerName")) {
    loadCustomers();
}

console.log("Z-Telecom JavaScript loaded successfully!");
