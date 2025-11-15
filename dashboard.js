// -----------------------------
// DASHBOARD.JS
// -----------------------------

// Load policy data from localStorage
function loadPolicies() {
    return JSON.parse(localStorage.getItem("policies")) || [];
}

// Count policies by status
function countPolicies(policies) {
    let counts = {
        total: policies.length,
        active: 0,
        pending: 0,
        approved: 0,
        denied: 0
    };

    policies.forEach(p => {
        if (p.status === "Active") counts.active++;
        if (p.status === "Pending") counts.pending++;
        if (p.status === "Approved") counts.approved++;
        if (p.status === "Denied") counts.denied++;
    });

    return counts;
}

// Update dashboard numbers
function updateDashboard() {
    const policies = loadPolicies();
    const c = countPolicies(policies);

    document.getElementById("totalPolicies").textContent = c.total;
    document.getElementById("activePolicies").textContent = c.active;
    document.getElementById("pendingPolicies").textContent = c.pending;
    document.getElementById("approvedPolicies").textContent = c.approved;
    document.getElementById("deniedPolicies").textContent = c.denied;
}

// Card Redirects
document.getElementById("addNewPolicyCard").addEventListener("click", () => {
    window.location.href = "policy-management.html";
});

document.getElementById("myPoliciesCard").addEventListener("click", () => {
    window.location.href = "policy-management.html";
});

document.getElementById("activePoliciesCard").addEventListener("click", () => {
    window.location.href = "policy-management.html";
});

document.getElementById("pendingPolicyCard").addEventListener("click", () => {
    window.location.href = "policy-management.html";
});

document.getElementById("approvedPolicyCard").addEventListener("click", () => {
    window.location.href = "policy-management.html";
});

document.getElementById("deniedPolicyCard").addEventListener("click", () => {
    window.location.href = "policy-management.html";
});

// Initialize dashboard
updateDashboard();
