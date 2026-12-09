
// =====================================
// Z-TELECOM AGENT CONSOLE
// Frontend interaction
// =====================================


// 1. GLOBAL SEARCH

const globalSearch = document.getElementById("globalSearch");

globalSearch.addEventListener("input", function () {
    const searchValue = this.value.toLowerCase();

    // Search service request rows
    document.querySelectorAll("#requestTable tbody tr").forEach(row => {
        row.style.display = row.textContent.toLowerCase()
            .includes(searchValue) ? "" : "none";
    });

    // Highlight customer card visibility
    const customerCard = document.querySelector(".customer-card");
    const customerMatch = customerCard.textContent
        .toLowerCase().includes(searchValue);

    customerCard.style.display =
        searchValue === "" || customerMatch ? "" : "none";
});


// 2. SERVICE REQUEST FILTER

const statusFilter = document.getElementById("statusFilter");

function filterRequests() {
    const selectedStatus = statusFilter.value;

    document.querySelectorAll("#requestTable tbody tr").forEach(row => {
        const status = row.querySelector(".status-select").value;

        row.style.display =
            selectedStatus === "all" || status === selectedStatus
                ? ""
                : "none";
    });
}

statusFilter.addEventListener("change", filterRequests);


// 3. UPDATE REQUEST STATUS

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


// 4. GOODWILL CREDIT MODAL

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


// 5. PROCESS GOODWILL CREDIT

let customerBalance = 250;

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

    // Simulate credit transaction
    customerBalance += amount;

    document.getElementById("balance").textContent =
        "₹" + customerBalance.toLocaleString("en-IN");

    creditModal.classList.remove("show");

    creditForm.reset();

    showToast(
        "₹" + amount + " goodwill credit issued successfully!"
    );
});


// 6. TOAST NOTIFICATION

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


// 7. SIDEBAR ACTIVE NAVIGATION

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
    link.addEventListener("click", function () {
        navLinks.forEach(item => item.classList.remove("active"));
        this.classList.add("active");
    });
});


// 8. INITIALIZATION

console.log("Z-Telecom Agent Console loaded successfully!");
console.log("Customer ID: CUS10245");
console.log("Agent: Arun Kumar");
