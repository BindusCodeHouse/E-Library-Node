import {config as conf} from "dotenv";
conf();

const _config = {
    PORT: process.env.PORT,
    MONGODB_URI: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/e-library",
    NODE_ENV: process.env.NODE_ENV,
    JWT_SECRET: process.env.JWT_SECRET
};

export const config = Object.freeze(_config);