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
    
    /*
    // Optimize delivery by resizing and applying auto-format and auto-quality
    const optimizeUrl = cloudinary.url('shoes', {
        fetch_format: 'auto',
        quality: 'auto'
    });
    
    console.log(optimizeUrl);
    
    // Transform the image: auto-crop to square aspect_ratio
    const autoCropUrl = cloudinary.url('shoes', {
        crop: 'auto',
        gravity: 'auto',
        width: 500,
        height: 500,
    });
    
    console.log(autoCropUrl);  
    */  
})();

export default cloudinary;