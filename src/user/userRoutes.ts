import express from "express";
import { createUser } from "./userController.js";


const userRoutes = express.Router();

userRoutes.post("/register", createUser);

export default userRoutes;
