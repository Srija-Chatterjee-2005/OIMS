// Load saved claims from localStorage
let claims = JSON.parse(localStorage.getItem("claimsData")) || [];

// Save all claims permanently
function saveToStorage() {
  localStorage.setItem("claimsData", JSON.stringify(claims));
}

function openClaimForm() {
  document.getElementById("claimForm").classList.remove("hidden");
}

function closeClaimForm() {
  document.getElementById("claimForm").classList.add("hidden");
}

function saveClaim() {
  const claim = {
    id: document.getElementById("claimId").value,
    name: document.getElementById("claimName").value,
    type: document.getElementById("claimType").value,
    status: document.getElementById("claimStatus").value,
    date: document.getElementById("claimDate").value,
    amount: document.getElementById("claimAmount").value,
    desc: document.getElementById("claimDesc").value
  };

  if (!claim.id || !claim.name || !claim.type) {
    alert("Please fill all required fields.");
    return;
  }

  claims.push(claim);

  saveToStorage();   // ✅ Store permanently
  renderClaims();
  updateStats();
  closeClaimForm();

  // Clear form inputs
  document.getElementById("claimId").value = "";
  document.getElementById("claimName").value = "";
  document.getElementById("claimType").value = "";
  document.getElementById("claimStatus").value = "";
  document.getElementById("claimDate").value = "";
  document.getElementById("claimAmount").value = "";
  document.getElementById("claimDesc").value = "";
}

function renderClaims() {
  const list = document.getElementById("claimList");
  list.innerHTML = "";

  claims.forEach((c) => {
    const div = document.createElement("div");
    div.className = "claim-box";

    div.innerHTML = `
      <strong>${c.name}</strong> - <em>${c.status}</em>
      <br><small>${c.type}</small>
    `;

    div.addEventListener("click", () => toggleDetails(div, c));
    list.appendChild(div);
  });
}

function toggleDetails(div, claim) {
  const existing = div.querySelector(".claim-details");
  if (existing) {
    existing.remove();
    return;
  }

  const d = document.createElement("div");
  d.className = "claim-details";

  d.innerHTML = `
      <div>Claim ID: ${claim.id}</div>
      <div>Type: ${claim.type}</div>
      <div>Status: ${claim.status}</div>
      <div>Date: ${claim.date}</div>
      <div>Amount: ₹${claim.amount}</div>
      <div>Description: ${claim.desc}</div>
  `;

  div.appendChild(d);
}

function updateStats() {
  document.getElementById("pendingCount").textContent =
    claims.filter((c) => c.status === "Pending").length;

  document.getElementById("validatedCount").textContent =
    claims.filter((c) => c.status === "Validated").length;

  document.getElementById("approvedCount").textContent =
    claims.filter((c) => c.status === "Approved").length;

  document.getElementById("rejectedCount").textContent =
    claims.filter((c) => c.status === "Rejected").length;
}

// 🚀 Load existing data on first open
renderClaims();
updateStats();
