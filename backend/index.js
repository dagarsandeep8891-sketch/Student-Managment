const buffer = require("buffer");
// Node 25+ removed SlowBuffer, which buffer-equal-constant-time (via jsonwebtoken) still accesses.
if (!buffer.SlowBuffer) {
  buffer.SlowBuffer = buffer.Buffer;
}

const connectToMongo = require("./Database/db");
const express = require("express");
const app = express();
const path = require("path");
const cors = require("cors");

const port = process.env.PORT || 4000;
const allowedOrigins = new Set(
  [
    ...(process.env.FRONTEND_API_LINK
      ? process.env.FRONTEND_API_LINK.split(",")
      : []),
    "https://student-managment-qkqk.vercel.app",
    "http://localhost:3000",
  ]
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean)
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json()); //to convert request data to json

app.get("/", (req, res) => {
  res.send("Hello 👋 I am Working Fine 🚀");
});

app.use("/media", express.static(path.join(__dirname, "media")));

app.use(async (req, res, next) => {
  try {
    await connectToMongo();
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

app.use("/api/admin", require("./routes/details/admin-details.route"));
app.use("/api/faculty", require("./routes/details/faculty-details.route"));
app.use("/api/student", require("./routes/details/student-details.route"));

app.use("/api/branch", require("./routes/branch.route"));
app.use("/api/subject", require("./routes/subject.route"));
app.use("/api/notice", require("./routes/notice.route"));
app.use("/api/timetable", require("./routes/timetable.route"));
app.use("/api/material", require("./routes/material.route"));
app.use("/api/exam", require("./routes/exam.route"));
app.use("/api/marks", require("./routes/marks.route"));

if (!process.env.VERCEL) {
  connectToMongo().catch(() => {});
  app.listen(port, () => {
    console.log(`Server Listening On http://localhost:${port}`);
  });
}

module.exports = app;
