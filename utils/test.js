import { z } from "zod";
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";

// 1. Define the schema of exactly what you want back
const ExtractSchema = z.object({
  title: z.string().describe("The title of the document"),
  authors: z.array(z.string()).describe("A list of author names extracted from the text"),
});

export async function ExtractTitleAndAuthors(metadata) {
    // 2. Initialize model with structured output
    const model = new ChatOpenAI({ 
        model: "gpt-4o-mini",
        temperature: 0 // Keep it deterministic for extraction
    }).withStructuredOutput(ExtractSchema);

    const systemTemplate = `Extract the title and author names from the provided text. 
    If you cannot find a specific field, return an empty string or empty list respectively.`;

    const promptTemplate = ChatPromptTemplate.fromMessages([
        ["system", systemTemplate],
        ["user", "{text}"],
    ]);

    try {
        const chain = promptTemplate.pipe(model);
        const response = await chain.invoke({ text: metadata });
        
        // response is now a validated JS object: { title: "...", authors: [...] }
        return response; 
    } catch (error) {
        console.error("Extraction Error:", error);
        throw new Error("Failed to extract metadata");
    }
}