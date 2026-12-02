import type { User } from "../user/userTypes.js";

export interface Book {
    _id: string;
    title: string;
    author: User;
    description: string;
    genre: string;
    file: string;
    coverImage: string;
}   