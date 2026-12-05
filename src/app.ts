import express from "express";
import globalErrorHandler from "./middleware/globalErrHandler.js";
import createHttpError from "http-errors";
import userRoutes from "./user/userRoutes.js";
import bookRoutes from "./book/bookRoutes.js";
import cors from "cors";
import { config } from "./config/config.js";

const allowedOrigins = config.FRONTEND_ENV ? [config.FRONTEND_ENV] : [];

const app = express();
app.use(cors({origin: allowedOrigins})); 

app.use(express.json()); // Middleware to parse JSON request bodies

app.get("/", (req, res, next) => {
    const error = createHttpError(500, "This is a test error");
    next(error); // This will trigger the global error handler
});

app.use("/api/users",userRoutes);
app.use("/api/books",bookRoutes);
app.use(globalErrorHandler());

export default app; 
