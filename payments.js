/* payments.js
   - Stores transactions and pending payments in localStorage
   - Simulates payment flow and errors
   - Generates receipts and allows printing
*/

const STORAGE_KEY = "insuredge_payments_v1";
const PENDING_KEY = "insuredge_pending_v1";

/* helpers */
const $ = id => document.getElementById(id);
const toast = (txt, t=2200) => {
  const el = $("toast");
  el.textContent = txt; el.style.display = "block";
  setTimeout(()=> el.style.display = "none", t);
};

/* --- Data helpers --- */
function loadPayments() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}
function savePayments(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}
function loadPending() {
  const raw = localStorage.getItem(PENDING_KEY);
  return raw ? JSON.parse(raw) : [];
}
function savePending(list) {
  localStorage.setItem(PENDING_KEY, JSON.stringify(list));
}

/* --- Seed demo pending items --- */
function seedDemoPending() {
  const demo = [
    { policyId: "P-LIFE-001", name:"Life Protect", due:"2025-12-06", base: 4500 },
    { policyId: "P-HEALTH-101", name:"Health Secure", due:"2025-12-20", base: 3200 },
    { policyId: "P-MOTOR-221", name:"Motor Protect", due:"2025-11-25", base: 6700 },
    { policyId: "P-HOME-302", name:"Home Guard Protect", due:"2025-01-27", base: 3750},
    { policyId: "P-TRAVEL-024", name:"TravelSafe Internationalt", due:"2025-04-15", base: 1200 },
    { policyId: "P-MOTOR-221", name:"CropCare Agriculture", due:"2025-07-9", base: 2950 }
  ];
  savePending(demo);
  renderPending();
  toast("Demo pending premiums seeded");
}

/* --- Render pending cards --- */
function renderPending() {
  const list = loadPending();
  const wrap = $("pendingList");
  wrap.innerHTML = "";
  if (!list.length) {
    wrap.innerHTML = `<div style="color:var(--muted)">No pending premiums. All clear!</div>`;
  }
  list.forEach((p, idx) => {
    const card = document.createElement("div");
    card.className = "pending-card";
    const gst = Math.round(p.base * 0.18);
    const total = p.base + gst;
    card.innerHTML = `
      <h4>${p.name}</h4>
      <p><strong>Policy ID:</strong> ${p.policyId}</p>
      <p><strong>Due:</strong> ${p.due}</p>
      <p><strong>Amount:</strong> ₹${total} (incl. GST)</p>
      <button class="payNow" data-idx="${idx}">Pay Now</button>
    `;
    wrap.appendChild(card);
  });
  attachPayNow();
  renderSummary();
}

/* attach pay now handlers */
function attachPayNow() {
  document.querySelectorAll(".payNow").forEach(btn=>{
    btn.onclick = (e)=>{
      const idx = parseInt(btn.dataset.idx,10);
      openPayModal(idx);
    };
  });
}

/* --- Render summary --- */
function renderSummary() {
  const pending = loadPending();
  const payments = loadPayments();
  $("summaryPending").textContent = pending.length;
  const totalPaid = payments.reduce((s,p)=>s + Number(p.amount), 0);
  $("summaryPaid").textContent = "₹" + totalPaid.toLocaleString();
  if (pending.length) {
    $("summaryUpcoming").textContent = pending[0].due;
  } else {
    $("summaryUpcoming").textContent = "—";
  }
}

/* --- Payment history render --- */
function renderHistory(filterDays = 365) {
  const payments = loadPayments();
  const tbody = document.querySelector("#historyTable tbody");
  tbody.innerHTML = "";
  const now = Date.now();
  payments
    .filter(p => {
      if (filterDays === "all" || filterDays === "365") return true;
      const days = Number(filterDays);
      const cutoff = now - days*24*3600*1000;
      return new Date(p.date).getTime() >= cutoff;
    })
    .forEach(p=>{
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${p.txnId}</td>
        <td>${p.policyName} (${p.policyId})</td>
        <td>₹${Number(p.amount).toLocaleString()}</td>
        <td>${p.method}</td>
        <td>${new Date(p.date).toLocaleString()}</td>
        <td><span class="badge ${p.status === 'SUCCESS' ? 'success' : (p.status==='FAILED'?'failed':'pending')}">${p.status}</span></td>
        <td>
          <button class="action-btn" data-txn="${p.txnId}" onclick="downloadReceipt('${p.txnId}')">📄 Receipt</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
}

/* --- Modal logic --- */
let activePendingIndex = null;
function openPayModal(pendingIndex) {
  const pending = loadPending();
  const p = pending[pendingIndex];
  if(!p) return toast("Invalid policy");
  activePendingIndex = pendingIndex;

  $("pmPolicyId").value = p.policyId;
  $("pmPolicyName").value = p.name;
  $("pmBase").value = p.base;
  const gst = Math.round(p.base * 0.18);
  $("pmGst").value = gst;
  $("pmTotal").value = p.base + gst;
  $("modalPolicyTitle").textContent = `Pay Premium — ${p.name}`;

  // reset fields
  $("cardNumber").value = ""; $("cardName").value = ""; $("cardExp").value = ""; $("cardCvv").value = "";
  $("upiId").value=""; $("nbHolder").value=""; $("walletNumber").value = "";
  $("enableEmi").checked = false; $("emiOptions").style.display = "none"; $("emiCalc").textContent = "EMI: ₹0 / month";

  // show modal
  $("payModal").style.display = "flex";
}

/* close modal */
$("closeModal").onclick = $("cancelPay").onclick = ()=> { $("payModal").style.display = "none"; };

/* payment method toggle */
document.querySelectorAll('input[name="payMethod"]').forEach(r=>{
  r.onchange = () => {
    const v = document.querySelector('input[name="payMethod"]:checked').value;
    $("cardFields").style.display = v==='card' ? "block" : "none";
    $("upiFields").style.display = v==='upi' ? "block" : "none";
    $("nbFields").style.display = v==='nb' ? "block" : "none";
    $("walletFields").style.display = v==='wallet' ? "block" : "none";
  };
});

/* EMI toggle */
$("enableEmi").onchange = function(){
  if(this.checked) {
    $("emiOptions").style.display = "block";
    computeEmi();
  } else {
    $("emiOptions").style.display = "none";
    $("emiCalc").textContent = "EMI: ₹0 / month";
  }
};
$("emiTenure").onchange = computeEmi;

function computeEmi(){
  const total = Number($("pmTotal").value) || 0;
  const tenure = Number($("emiTenure").value) || 1;
  // simple interest mock (2% monthly)
  const monthlyRate = 0.02;
  const emi = Math.round((total * monthlyRate) / (1 - Math.pow(1+monthlyRate, -tenure)));
  $("emiCalc").textContent = `EMI: ₹${emi} / month (tenure ${tenure}m)`;
}

/* Luhn check for card */
function luhnCheck(num) {
  const s = num.replace(/\s+/g,'');
  let sum = 0, alt = false;
  for (let i = s.length - 1; i >= 0; i--) {
    let n = parseInt(s.charAt(i), 10);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n; alt = !alt;
  }
  return sum % 10 === 0;
}

/* main pay action */
$("doPay").onclick = function(){
  if (activePendingIndex === null) return toast("No pending selected");
  const pending = loadPending();
  const p = pending[activePendingIndex];
  const method = document.querySelector('input[name="payMethod"]:checked').value;
  const total = Number($("pmTotal").value) || 0;
  const txnId = "RCP-" + Math.floor(100000 + Math.random()*900000);

  // validate fields
  if (method === 'card') {
    const cardNo = $("cardNumber").value.trim();
    const name = $("cardName").value.trim();
    const exp = $("cardExp").value.trim();
    const cvv = $("cardCvv").value.trim();
    if (!cardNo || !name || !exp || !cvv) return toast("Complete card details");
    if (!/^\d{12,19}$/.test(cardNo.replace(/\s/g,'')) || !luhnCheck(cardNo)) return toast("Invalid card number");
    if (!/^\d{2}\/\d{2}$/.test(exp)) return toast("Expiry must be MM/YY");
    if (!/^\d{3,4}$/.test(cvv)) return toast("Invalid CVV");
  } else if (method === 'upi') {
    const upi = $("upiId").value.trim();
    if (!upi || !/@/.test(upi)) return toast("Invalid UPI ID");
  } else if (method === 'nb') {
    if (!$("nbHolder").value.trim()) return toast("Enter account holder name");
  } else if (method === 'wallet') {
    if (!$("walletNumber").value.trim()) return toast("Enter wallet number");
  }

  // simulate payment processing delay
  $("doPay").disabled = true;
  $("doPay").textContent = "Processing...";
  setTimeout(()=>{
    // simulate a random failure ~12%
    const failed = Math.random() < 0.12;
    const status = failed ? "FAILED" : "SUCCESS";
    const statusLabel = failed ? "FAILED" : "SUCCESS";

    // create payment record
    const payments = loadPayments();
    const newRec = {
      txnId,
      policyId: p.policyId,
      policyName: p.name,
      amount: total,
      method: method.toUpperCase(),
      date: (new Date()).toISOString(),
      status: status
    };
    payments.unshift(newRec);
    savePayments(payments);

    // remove pending on success
    if (!failed) {
      pending.splice(activePendingIndex, 1);
      savePending(pending);
      renderPending();
      renderHistory(document.getElementById("historyFilter").value);
      toast("Payment successful — receipt generated");
      // open receipt pop
      openReceipt(newRec);
    } else {
      renderHistory(document.getElementById("historyFilter").value);
      toast("Payment failed. Try again or use another method.");
    }

    $("doPay").disabled = false;
    $("doPay").textContent = "Pay Now";
    $("payModal").style.display = "none";
  }, 1200);
};

/* open printable receipt */
function openReceipt(rec) {
  const html = `
    <html><head><title>Receipt ${rec.txnId}</title>
      <style>
        body{font-family:Poppins,system-ui;padding:24px;color:#062a38}
        .card{border-radius:8px;padding:18px;border:1px solid #ddd}
        h1{margin-top:0}
      </style>
    </head>
    <body>
      <div class="card">
        <h1>Payment Receipt</h1>
        <p><strong>Receipt ID:</strong> ${rec.txnId}</p>
        <p><strong>Policy:</strong> ${rec.policyName} (${rec.policyId})</p>
        <p><strong>Amount:</strong> ₹${rec.amount}</p>
        <p><strong>Method:</strong> ${rec.method}</p>
        <p><strong>Date:</strong> ${new Date(rec.date).toLocaleString()}</p>
        <p style="margin-top:18px">Thank you for using InsurEdge.</p>
      </div>
      <script>setTimeout(()=>{window.print();},350);</script>
    </body></html>
  `;
  const w = window.open("", "_blank", "noopener");
  w.document.write(html);
  w.document.close();
}

/* download receipt by txn */
function downloadReceipt(txnId) {
  const payments = loadPayments();
  const rec = payments.find(r=> r.txnId === txnId);
  if (!rec) return toast("Receipt not found");
  openReceipt(rec);
}

/* history filter */
$("historyFilter").onchange = function(){
  renderHistory(this.value);
};

/* seed & clear handlers */
$("seedDemo").onclick = seedDemoPending;
$("clearAll").onclick = function(){
  if (!confirm("Clear all stored payments & pending items?")) return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(PENDING_KEY);
  renderPending(); renderHistory();
  toast("Cleared storage");
};

/* initialize UI on load */
window.addEventListener("load", ()=>{
  // ensure keys exist
  if (!localStorage.getItem(PENDING_KEY)) savePending([]);
  if (!localStorage.getItem(STORAGE_KEY)) savePayments([]);
  renderPending();
  renderHistory("365");
});
