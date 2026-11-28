import type { Request, Response, NextFunction } from "express";
import createHttpError from "http-errors";
import userModel from "./userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";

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

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await new userModel({ name, email, password: hashedPassword });

        // Token Generation
        if (!config.JWT_SECRET) {
            throw createHttpError(500, "JWT_SECRET is not configured");
        }
        const token = jwt.sign({ id: newUser._id }, config.JWT_SECRET as string, { expiresIn: "1h" });

        // await newUser.save();

        res.status(201).json({ message: "User created successfully", token });
    } catch (error) {
        _next(error); // Pass the error to the global error handler

    }
};

export { createUser };