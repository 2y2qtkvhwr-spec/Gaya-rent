import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import ownerRoutes from "./routes/ownerRoutes.js";
import tenantRoutes from "./routes/tenantRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import propertyRoutes from "./routes/propertyRoutes.js";

dotenv.config();

const nodeEnv = process.env.NODE_ENV || "development";
const isProduction = nodeEnv === "production";
const port = process.env.PORT || 8000;
const app = express();

if (isProduction) {
  app.set("trust proxy", 1);
}

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map((origin) => origin.trim()).filter(Boolean)
  : null;

app.use(
  helmet({
    crossOriginResourcePolicy: false,
  }),
);
app.use(
  cors({
    origin: isProduction && allowedOrigins?.length ? allowedOrigins : true,
    credentials: true,
  }),
);
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests, please try again later.",
});
if (isProduction) {
  app.use("/api", limiter);
}

app.get("/", (req, res) => {
  res.json({
    status: "success",
    message: "GayaRent API Server is running!",
    environment: nodeEnv,
  });
});

app.get("/api/status", (req, res) => {
  res.json({
    status: "success",
    message: "API Server is running!",
    environment: nodeEnv,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/owner", ownerRoutes);
app.use("/api/tenant", tenantRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/properties", propertyRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    status: "error",
    message: err.message || "Internal Server Error",
    ...(isProduction ? {} : { stack: err.stack }),
  });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`> 🚀 API Server running on http://localhost:${port}`);
  console.log(`> 🌍 Environment: ${nodeEnv}`);
});
