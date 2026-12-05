import { v2 as cloudinary } from 'cloudinary';
import {config} from './config.js';

(async function() {

    const { CLOUD_NAME, API_KEY, API_SECRET } = config;

    if (!CLOUD_NAME || !API_KEY || !API_SECRET) {
        throw new Error("Missing required Cloudinary environment variables");
    }

    cloudinary.config({
        cloud_name: CLOUD_NAME,
        api_key: API_KEY,
        api_secret: API_SECRET,
    });
})();

export default cloudinary;