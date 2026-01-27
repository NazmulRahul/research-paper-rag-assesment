import { TopicList } from "../models/Topics.js";
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { gptArrayResponseCleaner } from "../utils/utils.js";
import log from "../utils/logger.js";

export async function getSemanticTopics() {
    log.info('Get topicList')
    let topicDoc = await TopicList.findOne({});
    if (!topicDoc) throw new Error("Topic list not found");
    const topicList = topicDoc.TopicList;
    // log.info(topicList);
    const model = new ChatOpenAI({ model: "gpt-4o-mini" });
    const systemTemplate =
        "From the given topic list of 100 topics provide the 5 most popular topics. Do semantic search on the topiclist and consider similar topics as part of the same topic increase their popularity. Provide a javascript list similar to user input list of the 5 most popular topic groups. ";

    const promptTemplate = ChatPromptTemplate.fromMessages([
        ["system", systemTemplate],
        ["user", "{topicList}"],
    ]);
    log.info('Make llm call to extract popular topics')
    try {
        const promptValue = await promptTemplate.invoke({
            topicList: topicList,
        });
        const response = await model.invoke(promptValue);
        if (response) {
            // log.info(response.content);
            let topics = [];
            try {
              //Make sure the response in a valid list
                let content = gptArrayResponseCleaner(response.content)
                // content = content
                //     .replace(/```(?:json|javascript)?/gi, "")
                //     .replace(/```/g, "")
                //     .trim();
                // const arrayMatch = content.match(/\[[\s\S]*?\]/);
                // // log.info(content);
                // if (arrayMatch) {
                //     content = arrayMatch[0].trim();
                // }
                topics = JSON.parse(content); // convert JSON string to JS array
            } catch (error) {
                log.error("Invalid JSON format in response.content");
            }
            return topics;
        }
    } catch (error) {
        log.error(error);
        return error;
    }
}
