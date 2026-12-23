const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Contact Form API
app.post("/contact", (req, res) => {

    const { name, email, message } = req.body;

    console.log("New Contact Message:");
    console.log("Name:", name);
    console.log("Email:", email);
    console.log("Message:", message);

    res.json({
        success: true,
        message: "Message received successfully!"
    });

});

// Homepage API
app.get("/", (req, res) => {

    res.send("Welcome to Explore India Backend!");

});

// Server Port
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(`Explore India backend is running on port ${PORT}`);

});
