// --------------------------------
// POLICY-MANAGEMENT.JS
// --------------------------------

// Load policies
function loadPolicies() {
    return JSON.parse(localStorage.getItem("policies")) || [];
}

// Save policies
function savePolicies(policies) {
    localStorage.setItem("policies", JSON.stringify(policies));
}

// Add new policy
function addPolicy() {
    const name = document.getElementById("policyName").value.trim();
    const type = document.getElementById("policyType").value.trim();
    const premium = document.getElementById("policyPremium").value.trim();
    const status = document.getElementById("policyStatus").value;

    if (!name || !type || !premium) {
        alert("Please fill all fields.");
        return;
    }

    const newPolicy = {
        id: "POL" + Math.floor(Math.random() * 90000 + 10000),
        name,
        type,
        premium,
        status
    };

    const policies = loadPolicies();
    policies.push(newPolicy);
    savePolicies(policies);

    renderPolicies();
    alert("Policy Added Successfully ✔");

    // Clear inputs
    document.getElementById("policyName").value = "";
    document.getElementById("policyType").value = "";
    document.getElementById("policyPremium").value = "";
    document.getElementById("policyStatus").value = "Active";
}

// Delete a policy
function deletePolicy(id) {
    let policies = loadPolicies();
    policies = policies.filter(p => p.id !== id);
    savePolicies(policies);
    renderPolicies();
}

// Render policy table
function renderPolicies() {
    const policies = loadPolicies();
    const list = document.getElementById("policyList");

    if (!list) return;

    list.innerHTML = `
        <table class="policyTable">
            <tr>
                <th>Policy ID</th>
                <th>Name</th>
                <th>Type</th>
                <th>Premium</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>

            ${policies.map(p => `
                <tr>
                    <td>${p.id}</td>
                    <td>${p.name}</td>
                    <td>${p.type}</td>
                    <td>₹${p.premium}</td>
                    <td class="${p.status.toLowerCase()}">${p.status}</td>
                    <td>
                        <button class="deleteBtn" onclick="deletePolicy('${p.id}')">Delete</button>
                    </td>
                </tr>
            `).join("")}
        </table>
    `;
}

// Initialize
renderPolicies();
