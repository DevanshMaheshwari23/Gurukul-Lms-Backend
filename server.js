require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

// Routes
const authRoutes = require("./routes/auth-routes");
const mediaRoutes = require("./routes/instructor-routes/media-routes");
const instructorCourseRoutes = require("./routes/instructor-routes/course-routes");
const studentViewCourseRoutes = require("./routes/student-routes/course-routes");
const studentViewOrderRoutes = require("./routes/student-routes/order-routes");
const studentCoursesRoutes = require("./routes/student-routes/student-courses-routes");
const studentCourseProgressRoutes = require("./routes/student-routes/course-progress-routes");

const app = express();
const PORT = process.env.PORT || 5000;

// ==========================
// 🔐 SECURITY + MIDDLEWARE
// ==========================

// Trust proxy (important for Render / Vercel deployments)
app.set("trust proxy", 1);

// CORS configuration (STRICT + PRODUCTION SAFE)
const allowedOrigins =
  (process.env.CLIENT_URL &&
    process.env.CLIENT_URL.split(",")
      .map((o) => o.trim())
      .filter(Boolean)) ||
  ["https://gurukul-lms-frontend.vercel.app", "http://localhost:5173"];

const corsOptions = {
  origin: function (origin, callback) {
    // allow requests with no origin (like Postman)
    if (!origin) return callback(null, true);

    const isAllowed =
      allowedOrigins.includes(origin) ||
      (() => {
        try {
          const { hostname } = new URL(origin);
          return hostname.endsWith(".vercel.app");
        } catch (_) {
          return false;
        }
      })();

    if (isAllowed) {
      return callback(null, true);
    } else {
      return callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
};

app.use(cors(corsOptions));

// ✅ Handle preflight (CRITICAL)
app.options("*", cors(corsOptions));

// Body parser
app.use(express.json());

// ==========================
// 📦 DATABASE CONNECTION
// ==========================

mongoose
  .connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 5000
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });

// ==========================
// 🚀 ROUTES
// ==========================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Gurukul LMS Backend Running"
  });
});

// Route mounting
app.use("/auth", authRoutes);
app.use("/media", mediaRoutes);
app.use("/instructor/course", instructorCourseRoutes);
app.use("/student/course", studentViewCourseRoutes);
app.use("/student/order", studentViewOrderRoutes);
app.use("/student/courses-bought", studentCoursesRoutes);
app.use("/student/course-progress", studentCourseProgressRoutes);

// ==========================
// ❌ 404 HANDLER
// ==========================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

// ==========================
// ⚠️ GLOBAL ERROR HANDLER
// ==========================

app.use((err, req, res, next) => {
  console.error("🔥 Error:", err.message);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error"
  });
});

// ==========================
// 🟢 SERVER START
// ==========================

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
