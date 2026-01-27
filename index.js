import express from "express";
import log from "./utils/logger.js";
import connectDB from "./utils/dbConnect.js";
import queryRoute from "./routes/query.route.js";
import uploadRoute from "../research-paper-rag2/routes/upload.route.js";
import analyticsRoute from "./routes/analytics.route.js";
import paperRoute from "./routes/paper.route.js";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.js";
import "dotenv/config";

const app = express();
const PORT = process.env.PORT;
const MONGODB_URI = process.env.MONGODB_URI;

//middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//api docs

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
//routes

app.use("/api/upload", uploadRoute);
app.use("/api/query", queryRoute);
app.use("/api/analytics/popular", analyticsRoute);
app.use("/api/paper/", paperRoute);

//Start the server
app.listen(PORT, 0.0, async () => {
    log.info(`Server is running on port ${PORT}`);
    try {
        await connectDB(MONGODB_URI);
    } catch (e) {
        log.error(e);
    }
});
