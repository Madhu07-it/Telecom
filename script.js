
// =====================================
// Z-TELECOM AGENT CONSOLE
// Backend API Integration
// =====================================

let customerBalance = 0;
let currentCustomer = null;


// 1. LOAD CUSTOMER DATA FROM DJANGO DATABASE

async function loadCustomers() {
    try {
        const response = await fetch("/api/customers/");

        if (!response.ok) {
            throw new Error("Unable to load customers");
        }

        const customers = await response.json();

        document.getElementById("totalCustomers").textContent =
            customers.length;

        if (customers.length === 0) {
            document.getElementById("customerName").textContent =
                "No customers found";
            return;
        }

        // Display first customer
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
        customer.name.split(" ").map(word => word[0]).join("").slice(0, 2).toUpperCase();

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

    const usagePercentage = Math.min(
        (Number(customer.data_used) / 100) * 100,
        100
    );

    document.getElementById("usageProgress").style.width =
        usagePercentage + "%";

    document.getElementById("creditCustomer").value =
        customer.name + " (CUS" +
        String(customer.id).padStart(5, "0") + ")";
}


// 3. GLOBAL SEARCH

const globalSearch = document.getElementById("globalSearch");

globalSearch.addEventListener("input", function () {
    const searchValue = this.value.toLowerCase();

    document.querySelectorAll("#requestTable tbody tr").forEach(row => {
        row.style.display = row.textContent.toLowerCase()
            .includes(searchValue) ? "" : "none";
    });

    const customerCard = document.querySelector(".customer-card");

    customerCard.style.display =
        customerCard.textContent.toLowerCase().includes(searchValue) ||
        searchValue === "" ? "" : "none";
});


// 4. SERVICE REQUEST FILTER

const statusFilter = document.getElementById("statusFilter");

function filterRequests() {
    const selectedStatus = statusFilter.value;
    const searchValue = globalSearch.value.toLowerCase();

    document.querySelectorAll("#requestTable tbody tr").forEach(row => {
        const status = row.querySelector(".status-select").value;
        const matchesStatus =
            selectedStatus === "all" || status === selectedStatus;
        const matchesSearch =
            row.textContent.toLowerCase().includes(searchValue);

        row.style.display =
            matchesStatus && matchesSearch ? "" : "none";
    });
}

statusFilter.addEventListener("change", filterRequests);


// 5. UPDATE REQUEST STATUS

const statusSelects = document.querySelectorAll(".status-select");

function updateRequestCount() {
    let openRequests = 0;

    statusSelects.forEach(select => {
        if (select.value !== "Resolved") {
            openRequests++;
        }
    });

    document.getElementById("openCount").textContent = openRequests;
}

statusSelects.forEach(select => {
    select.addEventListener("change", function () {
        updateRequestCount();
        filterRequests();
        showToast("Service request status updated!");
    });
});

updateRequestCount();


// 6. GOODWILL CREDIT MODAL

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


// 7. PROCESS GOODWILL CREDIT
// This is currently a frontend demo only.
// It does not save the credit in the database.

creditForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const amount = Number(
        document.getElementById("creditAmount").value
    );

    const reason = document.getElementById("creditReason").value;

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

    if (currentCustomer) {
        document.getElementById("customerBalance").textContent =
            "₹" + customerBalance.toLocaleString("en-IN");
    }

    creditModal.classList.remove("show");
    creditForm.reset();

    showToast("Demo credit issued successfully!");
});


// 8. TOAST NOTIFICATION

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


// 9. SIDEBAR ACTIVE NAVIGATION

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
    link.addEventListener("click", function () {
        navLinks.forEach(item => item.classList.remove("active"));
        this.classList.add("active");
    });
});


// 10. INITIALIZATION

loadCustomers();

console.log("Z-Telecom Agent Console loaded successfully!");
