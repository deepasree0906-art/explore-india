const API_URL = "https://explore-india-backend.onrender.com";

// SEARCH FUNCTIONALITY
const searchInput = document.getElementById("search");
const cards = document.querySelectorAll(".card");
const noResults = document.getElementById("no-results");

if (searchInput) {
    searchInput.addEventListener("input", function () {
        const searchText = searchInput.value.toLowerCase().trim();
        let visibleCount = 0;

        cards.forEach(function (card) {
            const heading = card.querySelector("h3");
            const placeName = heading
                ? heading.textContent.toLowerCase()
                : "";

            if (placeName.includes(searchText)) {
                card.style.display = "";
                visibleCount++;
            } else {
                card.style.display = "none";
            }
        });

        if (noResults) {
            noResults.hidden = visibleCount !== 0;
        }
    });
}

// CONTACT FORM
document.addEventListener("DOMContentLoaded", function () {
    const contactForm = document.getElementById("contactForm");

    if (!contactForm) return;

    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const responseElement = document.getElementById("response");

        const data = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            message: document.getElementById("message").value.trim()
        };

        try {
            const response = await fetch(`${API_URL}/contact`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Contact request failed.");
            }

            responseElement.textContent = result.message;
            contactForm.reset();

        } catch (error) {
            responseElement.textContent =
                "Unable to send message. Please try again.";

            console.error("Contact error:", error);
        }
    });
});