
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


// 1. PLAN CATALOG
const planButtons = document.querySelectorAll(".select-plan");

planButtons.forEach(button => {
    button.addEventListener("click", function () {
        const plan = this.dataset.plan;
        const price = this.dataset.price;

        document.getElementById("newPlan").value = plan;

        showToast(`${plan} selected. Price: ₹${price}`);
        document.getElementById("change").scrollIntoView({
            behavior: "smooth"
        });
    });
});


// 3. PLAN CHANGE
document.getElementById("planChangeForm")
    .addEventListener("submit", function (event) {
        event.preventDefault();

        const selectedPlan = document.getElementById("newPlan").value;

        if (!selectedPlan) {
            showToast("Please select a new plan.");
            return;
        }

        document.getElementById("currentPlan").textContent = selectedPlan;

        showToast("Demo: Plan change request submitted successfully!");
        this.reset();
    });


// 4. ADD-ON PURCHASE
const addonButtons = document.querySelectorAll(".buy-addon");

addonButtons.forEach(button => {
    button.addEventListener("click", function () {
        const addon = this.dataset.addon;
        const price = this.dataset.price;

        showToast(`Demo: ${addon} selected for ₹${price}. No payment was made.`);
    });
});


// 5. SERVICE REQUEST
document.getElementById("serviceForm")
    .addEventListener("submit", function (event) {
        event.preventDefault();

        const requestType = document.getElementById("requestType").value;

        showToast(`Demo: ${requestType} request submitted successfully!`);
        this.reset();
    });


// TICKET STORAGE FOR CURRENT DEMO SESSION
const tickets = {};

let ticketCounter = 1001;


// 6. COMPLAINT REGISTRATION
document.getElementById("complaintForm")
    .addEventListener("submit", function (event) {
        event.preventDefault();

        const category = document.getElementById("complaintCategory").value;
        const description = document.getElementById("complaintDescription").value;

        const ticketId = "TKT" + ticketCounter++;

        tickets[ticketId] = {
            category: category,
            description: description,
            status: "Open"
        };

        showToast(`Complaint registered. Your Ticket ID is ${ticketId}`);

        document.getElementById("ticketInput").value = ticketId;

        document.getElementById("ticketResult").innerHTML =
            `<strong>Ticket ID:</strong> ${ticketId}<br>
             <strong>Category:</strong> ${category}<br>
             <strong>Status:</strong> Open`;

        this.reset();
    });


// TICKET TRACKING
document.getElementById("trackForm")
    .addEventListener("submit", function (event) {
        event.preventDefault();

        const ticketId = document.getElementById("ticketInput")
            .value.trim().toUpperCase();

        const result = document.getElementById("ticketResult");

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


// 7. USAGE ALERT PREFERENCES
document.getElementById("saveAlerts")
    .addEventListener("click", function () {
        const checkboxes = document.querySelectorAll(
            ".toggle-row input[type='checkbox']"
        );

        let enabledCount = 0;

        checkboxes.forEach(checkbox => {
            if (checkbox.checked) {
                enabledCount++;
            }
        });

        showToast(`${enabledCount} usage alert preferences enabled in this demo.`);
    });
