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

const updateBook = async (req: Request, res: Response, next: NextFunction) => {
    const {title, description, genre} = req.body;
    console.log(req.body);
    const {bookId} = req.params;

    const book = await bookModels.findById(bookId);

    if(!book){
        return next(createHttpError(404, 'Book not found'));
    }
    const _req = req as AuthRequest;

    if(book.author.toString() !== _req.userId){
        return next(createHttpError(403, 'Forbidden'));
    }

    let completeCoverImage = "";
    const files = req.files as {[fieldName:string]: Express.Multer.File[]};
    if(files && files.coverImage){
        const fileName = files.coverImage[0].filename;
        const coverMimeType = files.coverImage[0].mimetype.split('/').at(-1);
        const filePath = path.resolve(__dirname,'../../public/data/uploads', fileName); 
        completeCoverImage = `${fileName}.${coverMimeType}`;
        const uploadResult = await cloudinary.uploader.upload(filePath,{
                filename_override:completeCoverImage,
                folder:"book-covers",
            }
        )
        completeCoverImage = uploadResult.secure_url;
        await fs.promises.unlink(filePath);
    }

    let completeFileName = "";
    if(files && files.file){
        const bookFileName = files.file[0].filename;
        const bookFilePath = path.resolve(__dirname,'../../public/data/uploads', bookFileName);
        completeFileName = `${bookFileName}.pdf`;
        const bookFileUploadResult = await cloudinary.uploader.upload(bookFilePath,{
                filename_override:completeFileName,
                folder:"book-pdfs",
            }
        )
        completeFileName = bookFileUploadResult.secure_url;
        await fs.promises.unlink(bookFilePath);
    }

    const updatedBook = await bookModels.findOneAndUpdate(
        {_id: bookId},
        {
            title: title,
            description: description,
            genre: genre,
            coverImage: completeCoverImage ? completeCoverImage : book.coverImage,
            file: completeFileName ? completeFileName : book.file
        },
        {new: true}
    );

    return res.status(200).json({message: 'Book updated successfully', book: updatedBook});
}

const listBooks = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const books = await bookModels.find();
        return res.status(200).json({books});
    } catch (error) {
        console.error('Error fetching books:', error);
        return next(createHttpError(500, 'Internal Server Error'));
    }
}

const singleBook = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { bookId } = req.params;
        const book = await bookModels.findById(bookId);
        if (!book) {
            return next(createHttpError(404, 'Book not found'));
        }
        return res.status(200).json({book});
    } catch (error) {
        console.error('Error fetching book:', error);
        return next(createHttpError(500, 'Internal Server Error'));
    }
}

const deleteBook = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const { bookId } = req.params;
        const book = await bookModels.findById(bookId);

        console.log(book);

        if (!book) {
            return next(createHttpError(404, 'Book not found'));
        }
        const _req = req as AuthRequest;

        if(book.author.toString() !== _req.userId){
            return next(createHttpError(403, 'Forbidden'));
        }

        const coverImageSplit = book.coverImage.split('/');
        const coverImagePublicId = coverImageSplit.at(-2) + '/' + coverImageSplit.at(-1)?.split('.').at(0); // Remove the file extension for Cloudinary public ID
        console.log('Cover Image Public ID:', coverImagePublicId);
        const bookFileSplit = book.file.split('/');
        const bookFilePublicId = bookFileSplit.at(-2) + '/' + bookFileSplit.at(-1)?.split('.').at(0); // Remove the file extension for Cloudinary public ID
        console.log('Book File Public ID:', bookFilePublicId);

        try {
            await cloudinary.uploader.destroy(coverImagePublicId);
            await cloudinary.uploader.destroy(bookFilePublicId);
        } catch (error) {
            console.error('Error deleting files from Cloudinary:', error);
            return next(createHttpError(500, 'Internal Server Error'));
        }

        await bookModels.findByIdAndDelete(bookId);
        return res.status(200).json({message: 'Book deleted successfully'});
    } catch (error) {
        console.error('Error deleting book:', error);
        return next(createHttpError(500, 'Internal Server Error'));
    }
}

export { addBook, updateBook, listBooks, singleBook, deleteBook };