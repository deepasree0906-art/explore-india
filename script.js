const searchInput = document.getElementById("search");

const cards = document.querySelectorAll(".card");

const noResults = document.getElementById("no-results");

searchInput.addEventListener("input", function () {

    const searchText = searchInput.value.toLowerCase().trim();

    let visibleCount = 0;

    cards.forEach(function (card) {

        const placeName = card.querySelector("h3")
            .textContent.toLowerCase();

        if (placeName.includes(searchText)) {

            card.style.display = "";
            visibleCount++;

        } else {

            card.style.display = "none";

        }

    });

    noResults.hidden = visibleCount !== 0;

});
document.getElementById("contactForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const data = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        message: document.getElementById("message").value
    };

    const response = await fetch(
        "http://localhost:3000/contact",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        }
    );

    const result = await response.json();

    document.getElementById("response").innerText =
        result.message;

});
document.addEventListener("DOMContentLoaded", function () {

    const contactForm = document.getElementById("contactForm");

    if (contactForm) {

        contactForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const name = document.getElementById("name").value;
            const email = document.getElementById("email").value;
            const message = document.getElementById("message").value;

            try {
                const response = await fetch("http://localhost:3000/contact", {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: name,
                        email: email,
                        message: message
                    })
                });

                const result = await response.json();

                document.getElementById("response").innerText =
                    result.message;

                contactForm.reset();

            } catch (error) {
                document.getElementById("response").innerText =
                    "Unable to connect to the backend!";
                console.log(error);
            }

        });
    }

});
const contactForm = document.getElementById("contactForm");

contactForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const message = document.getElementById("message").value;

    try {
        const response = await fetch("http://localhost:3000/contact", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                email: email,
                message: message
            })
        });

        const data = await response.json();

        document.getElementById("response").textContent = data.message;

        contactForm.reset();

    } catch (error) {
        document.getElementById("response").textContent =
            "Unable to send message. Please try again.";
    }

});