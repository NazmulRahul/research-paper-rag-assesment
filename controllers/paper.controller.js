import { Paper } from "../models/Paper.js";
import log from "../utils/logger.js";
import cloudinary from "../config/cloudinaryConfig.js";
import { QdrantClient } from "@qdrant/js-client-rest";

export async function getAllPapers(req, res) {
    try {
        log.info("Fetching Papers");
        const papers = await Paper.find(
            {},
            "title authors year fileName cloudinaryUrl"
        );
        if (!papers) {
            log.error("No paper found");
            res.status(404).json({ error: "Papers not found" });
        }
        res.status(200).json({
            total_papers: papers.length,
            papers,
        });
    } catch (error) {
        log.error("Error fetching papers", error);
        res.status(500).json({ error: "Failed to get papers" });
    }
}
export async function getPaper(req, res) {
    log.info('Fetching paper')
    const { id } = req.params;
    log.info(id);
    if (!id) {
        log.error("Id no found");
        res.status(404).json({ error: "Paper not found" });
    }
    try {
        // const objectId =new mongoose.Types.ObjectId(id);
        let paper = await Paper.findById(id);
        if (!paper) {
            log.error("No paper found");
            res.status(404).json({ error: "Paper not found" });
        }
        paper.views += 1;
        await paper.save();

        res.status(200).json({
            title: paper.title,
            authors: paper.authors,
            year: paper.year,
            downloadLink: paper.cloudinaryUrl,
            views: paper.views,
            uploadedAt: paper.uploadedAt,
        });
    } catch (error) {
        log.error(error);
        res.status(500).json({ error: "Failed to get paper" });
    }
}

export async function deletePaper(req, res) {
    const { id } = req.params;
    if (!id) {
        log.error("Id no found");
        res.status(404).json({ error: "Paper not found" });
    }
    try {
        const paper = await Paper.findById(id);
        if (!paper) return res.status(404).json({ error: "Paper not found" });
        const fileName = paper.fileName;
        log.info(fileName);
        // Delete from Cloudinary
        await cloudinary.uploader.destroy(paper.cloudinaryPublicId);
        log.info("Deleted from cloudinary");
        // Delete from Qdrant
        try {
            const client = new QdrantClient({
                url: process.env.QDRANT_URL,
                apiKey: process.env.QDRANT_API_KEY,
            });

            // Delete all points where metadata.fileName matches
            const response = await client.deletePoints("research_papers", {
                filter: {
                    must: [{ key: "fileName", match: { value: fileName } }],
                },
            });
        } catch (err) {
           
        }
        log.info("Deleted from Qdrant");
        // Delete from MongoDB
        await Paper.findByIdAndDelete(id);
        log.info("Deleted from MongoDb");
        res.json({ success: true, message: "Paper deleted successfully" });
    } catch (err) {
        console.log(err);
        log.error("Error deleting paper:", err);
        res.status(500).json({ error: "Failed to delete paper" });
    }
}

export async function getStats(req, res) {
    const { id } = req.params;
    if (!id) return res.status(404).json({ error: "Paper not found" });
    try {
        // const objectId =new mongoose.Types.ObjectId(id);
        let paper = await Paper.findById(id);
        if (!paper) {
            log.error("No paper found");
            res.status(404).json({ error: "Paper not found" });
        }
        res.json({ success: true, views: paper.views });
    } catch (error) {
        log.error("Error getting stats");
        res.status(500).json({ error: "could not fetch error" });
    }
}
