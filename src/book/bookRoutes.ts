import express from "express";
import { addBook, updateBook, listBooks, singleBook, deleteBook } from "./bookController.js";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import authenticate from "../middleware/authenticate.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const bookRoutes = express.Router();
const upload = multer({
    dest: path.resolve(__dirname,"../../public/data/uploads"),
    limits: {fileSize: 3e7}
}) 

bookRoutes.post("/addBook", authenticate,
    upload.fields([
    {name: 'coverImage', maxCount: 1},
    {name: 'file', maxCount: 1},]),
    addBook);

bookRoutes.patch("/:bookId", authenticate,
    upload.fields([
    {name: 'coverImage', maxCount: 1},
    {name: 'file', maxCount: 1},]),
    updateBook);

bookRoutes.get("/", authenticate, listBooks);

bookRoutes.get("/:bookId", authenticate, singleBook);

bookRoutes.delete("/:bookId", authenticate, deleteBook);

export default bookRoutes;
