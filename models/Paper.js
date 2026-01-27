import mongoose from "mongoose";
// import cloudinary from "../config/cloudinaryConfig";

const paperSchema = new mongoose.Schema(
  {
    title: { type: String },
    authors: [{ type: String }],
    year: { type: Number },
    fileName:{type:String},
    cloudinaryUrl: { type: String, required: true },
    cloudinaryPublicId:{type:String, required:true},
    numChunks: { type: Number, default: 0 },
    qdrantCollection: { type: String, required: true },
    views:{type:Number,default:0},
    uploadedAt: { type: Date, default: Date.now },
  },
);

export const Paper = mongoose.model("Paper", paperSchema);