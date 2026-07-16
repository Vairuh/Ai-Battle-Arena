import express from "express";
import useGraph from "./services/graph.ai.service.js";
import cors from "cors"

const app = express();
app.use(express.json());
app.use(cors({
    origin:"http://localhost:5173",
    methods:["GET","POST"],
    credentials:true
}))

app.get("/use-graph", async (req, res) => {
    const result = await useGraph("Is porshe the best supercar? Give me 2 points for and against, and then give your recommendation on which side is stronger");
    res.json(result);
});

app.post('/invoke', async (req, res) => {

    const {input} = req.body;
    const result = await useGraph(input);
    res.status(200).json({
        messages: "Graph invoked successfully",
        success: true,
        result
    });
})

export default app;