import { StateSchema, MessagesValue, ReducedValue, StateGraph, START, END ,type GraphNode } from "@langchain/langgraph";
import { HumanMessage, SystemMessage, AIMessage } from "@langchain/core/messages";
import { z } from "zod";
import { cohereModel, mistralModel, geminimodel } from "./models.service.js";
import { createAgent, providerStrategy } from "langchain"

function getMessageContent(message: { content?: unknown; text?: unknown }) {
    if (typeof message?.content === "string") {
        return message.content;
    }

    if (typeof message?.text === "string") {
        return message.text;
    }

    return "";
}

const State = new StateSchema({
    messages: MessagesValue,
    solution_1: new ReducedValue(z.string().default(""), {
        reducer: (current, next) => {
            return next
        }
    }),
    solution_2: new ReducedValue(z.string().default(""), {
        reducer: (current, next) => {
            return next
        }
    }),
    judge_recommendation: new ReducedValue(z.object({
        solution_1_score: z.number().min(0).max(10),
        solution_2_score: z.number().min(0).max(10),
        solution_1_reasoning: z.string().default(""),
        solution_2_reasoning: z.string().default(""),
    }).default({
        solution_1_score: 0,
        solution_2_score: 0,
        solution_1_reasoning: "",
        solution_2_reasoning: "",
    })
        , {
            reducer: (current, next) => {
                return next
            }
        }
    )
})

const solutionNode: GraphNode<typeof State> = async (state) => {

    console.log(state)
    
    const [mistral_solution, cohere_solution] = await Promise.all([
        cohereModel.invoke(state.messages),
        mistralModel.invoke(state.messages),
    ])

    return {
        solution_1: getMessageContent(mistral_solution),
        solution_2: getMessageContent(cohere_solution),
    }
}

const judgeNode: GraphNode<typeof State> = async (state) => {

    console.log('Invoking judge with state',state)

    const prompt = getMessageContent(state.messages[0])

    const judge = createAgent({
        model: geminimodel,
        tools: [],
        responseFormat: providerStrategy(z.object({
            solution_1_score: z.number().min(0).max(10),
            solution_2_score: z.number().min(0).max(10),
            solution_1_reasoning: z.string(),
            solution_2_reasoning: z.string(),
        })),
        systemPrompt: `You are a judge tasked with evaluating two solutions to the following problem: ${prompt}. The first solution is: ${state.solution_1}. The second solution is: ${state.solution_2}. Please provide a score out of 10 for each solution based on its quality, correctness, and creativity. Also provide reasoning for each score.`
    })

    const judgeResponse  = await judge.invoke({
       messages:[
         new HumanMessage(`You are a judge tasked with evaluating two solutions to the following problem: ${prompt}. The first solution is: ${state.solution_1}. The second solution is: ${state.solution_2}. Please provide a score out of 10 for each solution based on its quality, correctness, and creativity. Also provide reasoning for each score.`)
        ]
    })

    const result = judgeResponse.structuredResponse

    return {
        judge_recommendation: result
    }
}



const graph = new StateGraph(State)
    .addNode("solution", solutionNode)
    .addNode("judge", judgeNode)
    .addEdge(START, "solution")
    .addEdge("solution", "judge")
    .addEdge("judge", END)
    .compile()

export default async function (userMessages: string) {
    const result = await graph.invoke({
        messages: [
            new HumanMessage(userMessages)
        ]
    })

    console.log(result)

    return {
        prompt: userMessages,
        solution_1: result.solution_1,
        solution_2: result.solution_2,
        judge_recommendation: result.judge_recommendation,
    }
}


