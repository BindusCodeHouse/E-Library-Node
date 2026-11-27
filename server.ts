import app from "./src/app.js";
import { config } from "./src/config/config.js";

function startServer() {
    console.log(`Server is running on port ${config.PORT}`);
}

startServer();

