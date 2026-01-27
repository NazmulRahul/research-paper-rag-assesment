import express from "express";
import multer from "multer";
import { uploadPaper} from "../controllers/upload.controller.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });


//upload upto 5 pdf files.
/**
 * @swagger
 * /papers/upload:
 *   post:
 *     summary: Upload and process upto 5 research papers PDF
 *     tags: [Papers]
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - in: formData
 *         name: pdfs
 *         type: file
 *         description: The PDF file to upload
 *     responses:
 *       200:
 *         description: Paper uploaded and processed successfully
 */
router.post("/", upload.array("pdfs",5), uploadPaper);
export default router;