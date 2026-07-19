import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"


const app = express()

app.use(cors({
    origin : process.env.CORS_ORIGIN,
    credentials : true
}))
app.use(express.json({limit : "16kb"}))
app.use(express.urlencoded({extended : true, limit : "16kb" }))
app.use(express.static("public"))
app.use(cookieParser())

//routes


import userRouter from "./routes/user.routes.js"
// route decelaration
app.use("/api/v1/users", userRouter)
// group routes 
import groupRouter from "./routes/group.routes.js";
app.use("/api/v1/groups", groupRouter);
//expenseroutes
import expenseRouter from "./routes/expense.routes.js";
app.use("/api/v1/expenses", expenseRouter);
// settlement routes 
import settlementRouter from "./routes/settlement.routes.js";
app.use("/api/v1/settlements", settlementRouter);
export { app }