import {config as conf} from "dotenv";
conf();

const _config = {
    PORT: process.env.PORT || 5000,
    MONGODB_URI: process.env.MONGODB_URI || "mongodb://localhost:27017/e-library",
    NODE_ENV: process.env.NODE_ENV || "development"
};

export const config = Object.freeze(_config);