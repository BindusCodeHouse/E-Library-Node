import type { NextFunction, Request, Response } from "express";
import { config } from "../config/config.js";
import type { HttpError } from "http-errors";

const globalErrorHandler = () => {
    return (err: HttpError, req: Request, res: Response, _next: NextFunction) => {
        const statusCode = err.status || 500;
        const message = err.message || "Internal Server Error";
        const errorDetails = config.NODE_ENV === "development" ? err.stack : '';
        res.status(statusCode).json({ error: message, errorStack: errorDetails });
    };
};

export default globalErrorHandler;