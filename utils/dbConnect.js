import mongoose from "mongoose";
import log from "./logger.js";
const connectDB=async(url)=>{
    try{
        await mongoose.connect(url);
        log.info('Successfully connected to mongodb')
    }catch(error){
        log.error(`Error: ${error}`)
    }
}

export default connectDB