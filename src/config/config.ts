import {config as conf} from "dotenv";
conf();

const _config = {
    PORT: process.env.PORT,
    MONGODB_URI: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/e-library",
    NODE_ENV: process.env.NODE_ENV,
    JWT_SECRET: process.env.JWT_SECRET,
    API_SECRET:process.env.CLOUDINARY_API_SECRET,
    API_KEY:process.env.CLOUDINARY_API_KEY,
    CLOUD_NAME:process.env.CLOUDINARY_CLOUD_NAME,
    FRONTEND_ENV:process.env.FRONTEND_URL
};

export const config = Object.freeze(_config);