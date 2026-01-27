import swaggerJsdoc from "swagger-jsdoc";

export const swaggerOptions = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "RAG Research Assistant API",
            version: "1.0.0",
            description:
                "Comprehensive API documentation for the Research Assistant backend built with Express, LangChain, Qdrant, Redis, and MongoDB.",
        },
        servers: [
            {
                url: "http://localhost:5000/api",
                description: "Local development server",
            },
        ],
    },
    apis: ["./routes/*.js"], 
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);
