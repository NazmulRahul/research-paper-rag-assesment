import { processPDF } from "../services/upload.service.js";
import fs from "fs";
import log from "../utils/logger.js";

export async function uploadPaper(req, res) {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: "No PDF files uploaded." });
        }

        const uploadPromises = req.files.map(async (file) => {
            const localFilePath = file.path;
            try {
                const filename=file.originalname
                //processPDF create chunks, generate embeddings, upload to cloudinary, uploads to mongodb and qdrant.
                const paperInfo = await processPDF(localFilePath,filename);
                return { success: true, paper: paperInfo };
            } catch (err) {
                log.error(`Error processing ${file.originalname}:`, err);
                return {
                    success: false,
                    filename: file.originalname,
                    error: err.message,
                };
            }
        });

        // Run all uploads + embeddings in parallel
        const results = await Promise.all(uploadPromises);
        // const results = [];

        // for (const file of req.files) {
        //     try {
        //         const paperInfo = await processPDF(
        //             file.path,
        //             file.originalname
        //         );
        //         results.push({ success: true, paper: paperInfo });
        //     } catch (err) {
        //         results.push({
        //             success: false,
        //             filename: file.originalname,
        //             error: err.message,
        //         });
        //     }
        // }

        const processed = results.filter((r) => r.success).length;
        const failed = results.filter((r) => !r.success);

        res.status(200).json({
            message: `Batch completed: ${processed} processed, ${failed.length} failed.`,
            results,
        });
    } catch (error) {
        log.error("File Upload Error:", error);
        res.status(500).json({ error: error.message });
    } finally {
        req.files.map((file) => fs.unlinkSync(file.path));
    }
}
