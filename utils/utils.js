import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import log from "./logger.js";

export async function ExtractTitleAndAuthors(metadata) {
    const model = new ChatOpenAI({ model: "gpt-4o-mini" });
    const systemTemplate =
        "Extract title and author names from the the provided text. Provide an object with the title and author names. The title and author names should be directly accessible with javascript wihout any cleaning. So, you must not add any ``` before the object";
    const promptTemplate = ChatPromptTemplate.fromMessages([
        ["system", systemTemplate],
        ["user", "{text}"],
    ]);
    try {
        const promptValue = await promptTemplate.invoke({
            text: metadata,
        });
        const response = await model.invoke(promptValue);
        if (response) {
            return response.content;
        }
    } catch (error) {
        log.error(error);
        return error;
    }
}
export async function ExtractTopicList(metadata, question) {
    const model = new ChatOpenAI({ model: "gpt-4o-mini" });
    const systemTemplate =
        "The context is {context}. Based on this context the question given by the user, provide a list of topics that the question is related to. Each topic should consist of two words. The list should be directly accessible with javascript wihout any cleaning. So, you must not add any ``` before the objecta and only provide the list.";
    const promptTemplate = ChatPromptTemplate.fromMessages([
        ["system", systemTemplate],
        ["user", "{text}"],
    ]);
    try {
        const promptValue = await promptTemplate.invoke({
            context: metadata,
            text: question,
        });
        const response = await model.invoke(promptValue);
        if (response) {
            let topics = [];
            try {
                let content = gptArrayResponseCleaner(response.content)
                // content = content
                //     .replace(/```(?:json|javascript)?/gi, "")
                //     .replace(/```/g, "")
                //     .trim();
                // // log.info(content);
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

export function gptArrayResponseCleaner(input) {
    let content = input
        .replace(/```(?:json|javascript)?/gi, "")
        .replace(/```/g, "")
        .trim();
    const arrayMatch = content.match(/\[[\s\S]*?\]/);
    // log.info(content);
    if (arrayMatch) {
        content = arrayMatch[0].trim();
    }
    return content;
}
export function CleanTitleAndAuthors(input) {
    let data;
    if (typeof input === "object") {
        data = input;
    } else if (typeof input === "string") {
        // Fix loose JS-like syntax (unquoted keys)
        const jsonLike = input.replace(
            /([{,]\s*)([a-zA-Z0-9_]+)\s*:/g,
            '$1"$2":'
        );
        try {
            data = JSON.parse(jsonLike);
        } catch (err) {
            console.error("Invalid input format:", err);
            return null;
        }
    } else {
        console.error("Unsupported input type");
        return null;
    }

    const title = data.title || null;
    const authors = data.authors || [];

    return { title, authors };
}

export function extractYear(text) {
    const firstPage = text.split("\n").slice(0, 30).join(" ");
    const yearMatch = firstPage.match(/(19|20)\d{2}/);
    const year = yearMatch ? parseInt(yearMatch[0]) : new Date().getFullYear();

    return { year };
}
