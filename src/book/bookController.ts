import type { Request, Response, NextFunction } from "express";
import cloudinary from "../config/cloudinary.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bookModels from "./bookModels.js";
import fs from "node:fs";
import createHttpError from "http-errors";


const __dirname = path.dirname(fileURLToPath(import.meta.url));
 
const addBook = async (req: Request, res: Response, next: NextFunction) => {
    try{
        // Upload an image
        const {title,description,genre} = req.body;
        const files = req.files as {[fieldName:string]: Express.Multer.File[]};
        const coverImageMimeType = files.coverImage[0].mimetype.split('/').at(-1);
        const fileName = files.coverImage[0].filename;
        const filePath = path.resolve(__dirname,'../../public/data/uploads', fileName); 
        const uploadResult = await cloudinary.uploader
        .upload(filePath,{
                filename_override:fileName,
                folder:"book-covers",
                format:coverImageMimeType
            }
        )

        //  Upload pdfs
        const bookFileName = files.file[0].filename;
        const bookFilePath = path.resolve(__dirname,'../../public/data/uploads', bookFileName); 
        
        const bookFileUploadResult = await cloudinary.uploader
        .upload(bookFilePath,{
                filename_override:bookFileName,
                folder:"book-pdfs",
                format:"pdf"
            }
        )

        const _req = req as AuthRequest;

        const newBook = await bookModels.create({
            title,
            description,
            genre,
            author: _req.userId,
            file: bookFileUploadResult.secure_url,
            coverImage: uploadResult.secure_url, 

        })

        // delete temp file
        try{
            await fs.promises.unlink(filePath);
            await fs.promises.unlink(bookFilePath);
        } catch (err) {
            console.log(err);
            return next(createHttpError(500,'internal server error'));
        }     
        return res.status(201).json({ id: newBook._id });
        // console.log("upload result: ",uploadResult);
        // console.log("upload result: ",bookFileUploadResult);
        
    } catch (err) {
        console.log(err);
        return next(createHttpError(500,'Error while uploading image.'));
    }
    
};

export { addBook };