import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Paper } from "../models/Paper.js";
import { generateEmbeddingsAndStore } from "./vector.service.js";
import cloudinary from "../config/cloudinaryConfig.js";
import log from "../utils/logger.js";
import { CleanTitleAndAuthors,ExtractTitleAndAuthors,extractYear } from "../utils/utils.js";

export async function processPDF(filePath,filename) {

    const loader = new PDFLoader(filePath, { splitPages: true });
    const docs = await loader.load();

    // Combine all pages’ text to extract metadata
    const allText = docs.map((d) => d.pageContent).join("\n");
    //Extract paper year
    const { year } = extractYear(allText);
    //Extract title and author names of the paper
    const gptRes=await ExtractTitleAndAuthors(allText)
    const {title,authors}=CleanTitleAndAuthors(gptRes);
    log.info({"title":title})
    log.info({"authors":authors})
   

    // Split Into Chunks (semantic context)
    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 200,
    });
    const chunks = await splitter.splitDocuments(docs);

    //Add extra metadata (page nums, etc.)
    const chunksWithMeta = chunks.map((chunk, i) => ({
        ...chunk,
        metadata: {
            ...chunk.metadata,
            page: chunk.metadata.loc?.pageNumber || Math.floor(i / 3) + 1,
        },
    }));
    //Upload pdf to cloudinary 
    const cloudinaryRes = await cloudinary.uploader.upload(filePath, {
        resource_type: "raw",
        folder: "research-papers", 
        use_filename: true,
        unique_filename: false,
    });
    const cloudinaryUrl = cloudinaryRes.secure_url;
    // log.info(cloudinaryRes)
    log.info(cloudinaryUrl)
    //CloudinaryPublicId to delete pdf later
    const cloudinaryPublicId = cloudinaryRes.public_id;
   
    // Save base paper info in MongoDB
    const fileName=filename
    const paper = await Paper.create({
        title,
        authors,
        year,
        fileName,
        cloudinaryUrl,
        cloudinaryPublicId,
        numChunks: chunksWithMeta.length,
        qdrantCollection: "research_papers",
    });

    //Store vectors in Qdrant
    await generateEmbeddingsAndStore(chunksWithMeta, paper,filename);

    return paper;
}
