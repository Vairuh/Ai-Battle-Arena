import { ChatGoogle } from "@langchain/google"
import config from "../config/config.js";
import { ChatMistralAI } from "@langchain/mistralai";
import { ChatCohere } from "@langchain/cohere";

export const geminimodel = new ChatGoogle({
    model:"gemini-flash-latest",
    apiKey:config.GOOGLE_API_KEY
})

export const mistralModel = new ChatMistralAI({
    model:"mistral-medium-latest",
    apiKey:config.MISTRAL_API_KEY
})

export const cohereModel = new ChatCohere({
    model:"command-a-03-2025",
    apiKey:config.COHERE_API_KEY
})