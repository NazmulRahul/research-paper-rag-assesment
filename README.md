# 📚 Express‑Based RAG System with Semantic Caching

![Node.js](https://img.shields.io/badge/Node.js-18+-green?logo=node.js)
![Express](https://img.shields.io/badge/Express.js-Backend-black?logo=express)
![LangChain](https://img.shields.io/badge/LangChain-RAG-blue)
![Qdrant](https://img.shields.io/badge/Qdrant-Vector%20DB-red)
![Redis](https://img.shields.io/badge/Redis-Cache-red?logo=redis)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb)
![Docker](https://img.shields.io/badge/Docker-Containerized-blue?logo=docker)
![Swagger](https://img.shields.io/badge/Swagger-API%20Docs-green?logo=swagger)
![License](https://img.shields.io/badge/License-MIT-yellow)

> Express.js RAG backend for querying academic PDFs using vector search and LLMs, with semantic caching, citations, and confidence‑scored answers.

---

## 🧠 Overview

This project is a **Retrieval‑Augmented Generation (RAG) backend** built with **Express.js**.  
It enables efficient querying of academic PDFs by combining **vector search (Qdrant)**, **LLMs (via LangChain)**, and **semantic caching (Redis)** to deliver fast, explainable, and citation‑aware answers.

A key feature is **semantic caching**, which allows reuse of responses for paraphrased or semantically similar questions—reducing latency and LLM usage costs.

---

## 🚀 Features

- 📄 Intelligent PDF ingestion with metadata extraction  
- 🧩 Semantic chunking with document structure awareness  
- 🔍 Vector similarity search using Qdrant  
- 🤖 LLM‑powered answer generation (LangChain + OpenAI)  
- ⚡ Semantic query caching with Redis  
- 📚 Citation‑aware responses with confidence scores  
- 📊 Query history, analytics, and topic tracking  
- 📘 Interactive Swagger API documentation   

---

## 🛠 Tech Stack

| Layer | Technology |
|------|------------|
| Backend | Express.js (Node.js) |
| Vector DB | Qdrant |
| LLM / Embeddings | OpenAI + LangChain |
| Cache | Redis |
| Database | MongoDB |
| API Docs | Swagger (OpenAPI) |
| Deployment | Docker & Docker Compose |

---

