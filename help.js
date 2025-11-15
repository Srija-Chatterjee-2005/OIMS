// Accordion logic
document.querySelectorAll(".faq-question").forEach(btn => {
    btn.addEventListener("click", () => {
        const answer = btn.nextElementSibling;

        answer.style.display =
            answer.style.display === "block" ? "none" : "block";
    });
});

// Search filter
document.getElementById("searchInput").addEventListener("keyup", function () {
    let filter = this.value.toLowerCase();
    let items = document.querySelectorAll(".faq-item");

    items.forEach(item => {
        let text = item.querySelector(".faq-question").innerText.toLowerCase();
        item.style.display = text.includes(filter) ? "block" : "none";
    });
});
