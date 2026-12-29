require("dotenv").config({
    path: require("path").join(__dirname, ".env")
});

const express = require("express");
const cors = require("cors");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const PORT = process.env.PORT || 3000;

// =====================================
// WEBSITE FILE LOCATION
// =====================================

// Assumes backend and website HTML files are
// inside the same main exploreindia folder.

const websitePath = path.join(__dirname, "..");

// =====================================
// CORS CONFIGURATION
// =====================================

const allowedOrigins = [
    "https://deepasree0906-art.github.io",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://localhost:3000",
    "http://127.0.0.1:3000"
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    }
}));

app.use(express.json({
    limit: "10kb"
}));

// =====================================
// SUPABASE CONNECTION
// =====================================

if (
    !process.env.SUPABASE_URL ||
    !process.env.SUPABASE_SECRET_KEY ||
    !process.env.ADMIN_USER_ID
) {
    throw new Error(
        "Supabase URL, Secret Key or Admin User ID is missing from .env"
    );
}

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY,
    {
        auth: {
            persistSession: false,
            autoRefreshToken: false
        }
    }
);

// =====================================
// VALIDATION HELPERS
// =====================================

const destinations = [
    "Goa",
    "Manali",
    "Kerala",
    "Jaipur",
    "Ooty",
    "Munnar"
];

function validText(value, maxLength) {
    return (
        typeof value === "string" &&
        value.trim().length > 0 &&
        value.trim().length <= maxLength
    );
}

function validEmail(email) {
    return (
        validText(email, 254) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    );
}

function validDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(value + "T00:00:00Z");

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

function validCount(value) {
    return (
        Number.isInteger(value) &&
        value >= 1 &&
        value <= 30
    );
}

// =====================================
// WEBSITE HTML ROUTES
// =====================================

app.get("/", (req, res) => {
    res.sendFile(path.join(websitePath, "index.html"));
});

app.get("/admin", (req, res) => {
    res.sendFile(path.join(websitePath, "admin.html"));
});

// Serve public website assets.
// Do not expose the backend folder or .env file.

app.use(express.static(websitePath, {
    dotfiles: "deny",
    index: false
}));

// =====================================
// BACKEND STATUS API
// =====================================

app.get("/api/status", (req, res) => {
    res.json({
        success: true,
        message: "Explore India Backend is Running!"
    });
});

// =====================================
// CONTACT API
// =====================================

app.post("/contact", (req, res) => {
    const { name, email, message } = req.body || {};

    if (
        !validText(name, 100) ||
        !validEmail(email) ||
        !validText(message, 2000)
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter valid contact details."
        });
    }

    console.log("New contact form request received.");

    return res.json({
        success: true,
        message: "Contact message received."
    });
});

// =====================================
// HOTEL BOOKING API
// =====================================

app.post("/api/hotel-booking", async (req, res) => {
    const {
        name,
        email,
        destination,
        checkin,
        checkout,
        guests
    } = req.body || {};

    const today = new Date().toISOString().slice(0, 10);

    if (
        !validText(name, 100) ||
        !validEmail(email) ||
        !destinations.includes(destination) ||
        !validDate(checkin) ||
        !validDate(checkout) ||
        checkin < today ||
        checkout <= checkin ||
        !validCount(guests)
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter valid hotel booking details."
        });
    }

    try {
        const { error } = await supabase
            .from("hotel_bookings")
            .insert({
                name: name.trim(),
                email: email.trim(),
                destination,
                checkin,
                checkout,
                guests
            });

        if (error) {
            console.error(
                "Hotel booking error:",
                error.message
            );

            return res.status(500).json({
                success: false,
                message: "Unable to save hotel booking."
            });
        }

        return res.status(201).json({
            success: true,
            message: "Hotel booking request saved successfully!"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
});

// =====================================
// TOURIST GUIDE BOOKING API
// =====================================

app.post("/api/guide-booking", async (req, res) => {
    const {
        name,
        email,
        destination,
        travel_date,
        travellers
    } = req.body || {};

    const today = new Date().toISOString().slice(0, 10);

    if (
        !validText(name, 100) ||
        !validEmail(email) ||
        !destinations.includes(destination) ||
        !validDate(travel_date) ||
        travel_date < today ||
        !validCount(travellers)
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter valid guide booking details."
        });
    }

    try {
        const { error } = await supabase
            .from("guide_bookings")
            .insert({
                name: name.trim(),
                email: email.trim(),
                destination,
                travel_date,
                travellers
            });

        if (error) {
            console.error(
                "Guide booking error:",
                error.message
            );

            return res.status(500).json({
                success: false,
                message: "Unable to save guide booking."
            });
        }

        return res.status(201).json({
            success: true,
            message: "Tourist guide request saved successfully!"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
});

// =====================================
// ADMIN AUTHENTICATION
// =====================================

async function verifyAdmin(req, res, next) {
    try {
        const authorization = req.headers.authorization;

        if (
            !authorization ||
            !authorization.startsWith("Bearer ")
        ) {
            return res.status(401).json({
                success: false,
                message: "Please log in as administrator."
            });
        }

        const token = authorization.substring(7);

        const { data, error } =
            await supabase.auth.getUser(token);

        if (error || !data.user) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired login."
            });
        }

        const adminId =
            process.env.ADMIN_USER_ID.trim();

        if (data.user.id !== adminId) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin only."
            });
        }

        req.admin = data.user;

        next();

    } catch (error) {
        console.error(
            "Admin authentication failed:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Authentication error."
        });
    }
}

// =====================================
// ADMIN - VIEW HOTEL BOOKINGS
// =====================================

app.get(
    "/api/admin/hotel-bookings",
    verifyAdmin,
    async (req, res) => {
        try {
            const { data, error } = await supabase
                .from("hotel_bookings")
                .select("*")
                .order("created_at", {
                    ascending: false
                })
                .limit(100);

            if (error) {
                throw error;
            }

            return res.json({
                success: true,
                bookings: data
            });

        } catch (error) {
            console.error(
                "Hotel bookings error:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Unable to load hotel bookings."
            });
        }
    }
);

// =====================================
// ADMIN - VIEW GUIDE BOOKINGS
// =====================================

app.get(
    "/api/admin/guide-bookings",
    verifyAdmin,
    async (req, res) => {
        try {
            const { data, error } = await supabase
                .from("guide_bookings")
                .select("*")
                .order("created_at", {
                    ascending: false
                })
                .limit(100);

            if (error) {
                throw error;
            }

            return res.json({
                success: true,
                bookings: data
            });

        } catch (error) {
            console.error(
                "Guide bookings error:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Unable to load guide bookings."
            });
        }
    }
);

// =====================================
// START SERVER
// =====================================

app.listen(PORT, "0.0.0.0", () => {
    console.log(
        `Explore India Backend running at http://localhost:${PORT}`
    );
});