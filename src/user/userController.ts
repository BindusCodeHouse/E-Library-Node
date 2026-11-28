import type { Request, Response, NextFunction } from "express";
import createHttpError from "http-errors";
import userModel from "./userModel.js";

const createUser = async(req: Request, res: Response, _next: NextFunction) => {
    try {
        // Simulate user creation logic
        const { name, email, password } = req.body;
        if(!name || !email || !password) {
            const error = createHttpError(400, "fields are required");
            _next(error);
            return;
        }
        const user = await userModel.findOne({ email });
        if(user) {
            const error = createHttpError(409, "User already exists");
            _next(error);
            return;
        }
        res.status(201).json({ message: "User created successfully"});
    } catch (error) {
        _next(error); // Pass the error to the global error handler

    }
};

export { createUser };