
const loginForm = document.getElementById("loginForm");
const otpForm = document.getElementById("otpForm");

let mobileNumber = "";
let balance = Number(localStorage.getItem("zBalance")) || 549;
let billPaid = localStorage.getItem("zBillPaid") === "true";

let transactions = JSON.parse(
    localStorage.getItem("zTransactions") || "[]"
);

function saveData() {
    localStorage.setItem("zBalance", balance);
    localStorage.setItem("zBillPaid", billPaid);
    localStorage.setItem(
        "zTransactions",
        JSON.stringify(transactions)
    );
}

function addTransaction(name, amount) {
    transactions.unshift({
        date: new Date().toLocaleDateString(),
        name,
        amount
    });
    saveData();
    updateTransactions();
}

// LOGIN WITH MOBILE NUMBER
// LOGIN WITH MOBILE NUMBER
loginForm.addEventListener("submit", async function(e) {
    e.preventDefault();

    mobileNumber = document.getElementById("mobile").value;

    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
        alert("Enter a valid 10-digit mobile number");
        return;
    }

    try {
        const response = await fetch(
            "http://localhost:5000/api/customers/generate-otp",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    mobile_number: mobileNumber
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        loginForm.classList.add("hidden");
        otpForm.classList.remove("hidden");

        document.getElementById("loginMessage").innerText =
            "OTP generated successfully. Check backend terminal.";

    } catch (error) {
        alert("Cannot connect to backend. Check whether your server is running.");
    }
});

// OTP VERIFICATION
// OTP VERIFICATION
otpForm.addEventListener("submit", async function(e) {
    e.preventDefault();

    const enteredOTP = document.getElementById("otp").value;

    try {
        const response = await fetch(
            "http://localhost:5000/api/customers/verify-otp",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    mobile_number: mobileNumber,
                    otp: enteredOTP
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        document.getElementById("loginPage").classList.add("hidden");
        document.getElementById("dashboard").classList.remove("hidden");

        document.getElementById("userMobile").innerText =
            "+91 " + mobileNumber;
// Fetch customer dashboard from backend
const dashboardResponse = await fetch(
    `http://localhost:5000/api/customers/dashboard/${mobileNumber}`
);

const dashboardData = await dashboardResponse.json();

if (!dashboardResponse.ok) {
    alert(dashboardData.message);
    return;
}

const customer = dashboardData.dashboard;

// Display actual customer details
document.getElementById("balance").innerText =
    "₹" + customer.balance;

document.getElementById("accountType").innerText =
    customer.account_type + " Account";

document.getElementById("dataUsed").innerText =
    customer.data_used_gb + " GB";

document.getElementById("dataTotal").innerText =
    customer.data_total_gb;

const percentage = customer.data_total_gb > 0
    ? (customer.data_used_gb / customer.data_total_gb) * 100
    : 0;

document.getElementById("dataProgress").style.width =
    Math.min(percentage, 100) + "%";
    // Fetch Postpaid Bill Details
const billsResponse = await fetch(
    `http://localhost:5000/api/customers/bills/${mobileNumber}`
);

const billsData = await billsResponse.json();

if (billsResponse.ok && billsData.bills.length > 0) {

    const latestBill = billsData.bills[0];

    document.getElementById("billAmount").innerText =
        "₹" + latestBill.bill_amount;

    document.getElementById("billStatus").innerText =
        latestBill.payment_status === "Paid"
            ? "Paid"
            : "Due: " + new Date(latestBill.due_date).toLocaleDateString();

} else {
    document.getElementById("billAmount").innerText = "No Bill";
    document.getElementById("billStatus").innerText = "No pending bills";
}
        alert("Login successful!");

    } catch (error) {
        alert("Cannot connect to backend.");
    }
});

// PAGE NAVIGATION
function showPage(pageId, clickedLink) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    document.getElementById(pageId).classList.remove("hidden");

    document.querySelectorAll(".sidebar nav a").forEach(link => {
        link.classList.remove("active");
    });

    if (clickedLink) {
        clickedLink.classList.add("active");
    } else {
        document.querySelectorAll(".sidebar nav a").forEach(link => {
            if (link.getAttribute("onclick").includes(pageId)) {
                link.classList.add("active");
            }
        });
    }

    if (pageId === "usage") {
        updateTransactions();
    }
}

// PREPAID RECHARGE
function recharge(amount) {
    if (!confirm("Confirm recharge of ₹" + amount + "?")) {
        return;
    }

    balance += amount;

    document.getElementById("balance").innerText =
        "₹" + balance;

    addTransaction("Prepaid Recharge", "+₹" + amount);

    saveData();
    alert("Recharge successful!");
}

function customRecharge() {
    let amount = Number(
        document.getElementById("customAmount").value
    );

    if (amount < 10 || amount > 5000 || !Number.isInteger(amount)) {
        alert("Enter a whole amount between ₹10 and ₹5000");
        return;
    }

    recharge(amount);
    document.getElementById("customAmount").value = "";
}

// POSTPAID BILL PAYMENT
function payBill() {
    if (billPaid) {
        alert("Your bill is already paid!");
        return;
    }

    if (confirm("Pay your postpaid bill of ₹499?")) {
        billPaid = true;

        addTransaction("Postpaid Bill Payment", "₹499");
        updateBill();

        alert("Bill payment successful!");
    }
}

function updateBill() {
    document.getElementById("billAmount").innerText =
        billPaid ? "₹0" : "₹499";

    document.getElementById("billPageAmount").innerText =
        billPaid ? "₹0" : "₹499";

    document.getElementById("billStatus").innerText =
        billPaid ? "Payment Successful" : "Due: 15 Dec 2026";

    document.getElementById("payButton").innerText =
        billPaid ? "Paid ✓" : "Pay Now";

    document.getElementById("payButton").disabled = billPaid;
}

// TRANSACTION HISTORY
function updateTransactions() {
    let rows = transactions.map(t => `
        <tr>
            <td>${t.date}</td>
            <td>${t.name}</td>
            <td>${t.amount}</td>
            <td class="success">Successful</td>
        </tr>
    `).join("");

    document.getElementById("transactionList").innerHTML =
        rows || "<tr><td colspan='4'>No transactions yet</td></tr>";

    document.getElementById("usageTransactions").innerHTML =
        rows || "<tr><td colspan='4'>No transactions yet</td></tr>";
}

// CUSTOMER SUPPORT
document.getElementById("supportForm")
    .addEventListener("submit", function(e) {
        e.preventDefault();

        const type = document.getElementById("complaintType").value;
        const message = document.getElementById("complaintMessage").value;

        alert(
            "Complaint submitted successfully!\n" +
            "Type: " + type + "\n" +
            "Message: " + message
        );

        this.reset();
    });

// LOGOUT
function logout() {
    document.getElementById("dashboard").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");

    loginForm.reset();
    otpForm.reset();

    loginForm.classList.remove("hidden");
    otpForm.classList.add("hidden");

    document.getElementById("loginMessage").innerText = "";
}
