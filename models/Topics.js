import mongoose from "mongoose";

const topicSchema=new mongoose.Schema({
    TopicList:[{type:String}]
})

export const TopicList = mongoose.model("TopicList", topicSchema);