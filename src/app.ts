import express, { Express } from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import path from "path";
import { logger } from "./middleware/logger";
import { errorHandler } from "./middleware/errorHandler";
import userRoutes from "./routes/userRoutes";
import transactionRoutes from "./routes/transactionRoutes";
import summaryRoutes from "./routes/summaryRoutes";

const app: Express = express();

const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 100, // limit each IP to 100 requests per windowMs
	message: "Too many requests from this IP, please try again later.",
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "public")));
app.use(logger);
app.use(limiter);

app.get("/health", (_req, res) => {
	res.status(200).json({
		success: true,
		message: "Server is running",
		timestamp: new Date().toISOString(),
	});
});

app.use("/users", userRoutes);
app.use("/transactions", transactionRoutes);
app.use("/summary", summaryRoutes);

app.use(errorHandler);

export default app;
