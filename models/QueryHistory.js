import mongoose from "mongoose";

const queryHistorySchema = new mongoose.Schema({
    question: { type: String, required: true },
    answer: { type: String },
    citations: [
        {
            paperTitle: String,
            page: Number,
            relevanceScore: Number,
        },
    ],
    sourcesUsed: [{ type: String }],
    confidence: { type: Number },
    responseTimeMs: { type: Number },
    paperIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Paper" }],
    //user feed back
    rating: {
        type: Number,
        min: 1,
        max: 5,
        default: null, // null → not yet rated
    },
    topic:[{type:String}],

    createdAt: { type: Date, default: Date.now },
});

export const QueryHistory = mongoose.model("QueryHistory", queryHistorySchema);
