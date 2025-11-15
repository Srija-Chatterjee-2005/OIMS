// Auto generate ID
document.getElementById("ticketId").value = "TID-" + Math.floor(100000 + Math.random()*900000);

// Submit Ticket
document.getElementById("submitTicket").onclick = () => {
    let id = ticketId.value;
    let name = ticketName.value;
    let desc = ticketDesc.value;
    let status = ticketStatus.value;

    if (!name || !desc) {
        alert("Please fill all fields!");
        return;
    }

    let box = document.createElement("div");
    box.className = "ticket-box";

    box.innerHTML = `
      <strong>${id}</strong><br>
      ${name}<br>
      <em>${desc}</em><br>
      <span class="status ${status}">Status: ${status}</span>
    `;

    document.getElementById("ticketList").appendChild(box);
};

// Open chatbot
function openChat(){
    document.getElementById("chatbot").style.display = "block";
}

// Chatbot Smart Answers
function sendMessage() {
    let input = document.getElementById("chatInput");
    let msg = input.value.trim();
    if (!msg) return;

    appendUser(msg);
    input.value = "";

    setTimeout(() => {
        appendBot(getAnswer(msg.toLowerCase()));
    }, 500);
}

function appendUser(text){
    chatBody.innerHTML += `<div class="user">${text}</div>`;
    chatBody.scrollTop = chatBody.scrollHeight;
}

function appendBot(text){
    chatBody.innerHTML += `<div class="bot">${text}</div>`;
    chatBody.scrollTop = chatBody.scrollHeight;
}

function getAnswer(q) {

    if (q.includes("claim")) return "To claim a policy, go to the *Claims Management* page.";
    if (q.includes("policies")) return "You can view all available policies on the Policies page.";
    if (q.includes("profile")) return "Update your personal details in the My Profile section.";
    if (q.includes("dashboard")) return "Your active policy counts and summaries are shown in your Dashboard.";
    if (q.includes("payment")) return "Payments can be managed in the Payments section.";
    if (q.includes("renew")) return "To renew a policy, open Dashboard → Renew Policy.";
    if (q.includes("ticket")) return "You can create a new ticket above using the form.";
    if (q.includes("help")) return "Visit the Help section for tutorials and FAQs.";

    return "I'm here to assist! Try asking about claims, policies, dashboard, profile, or payments.";
}
