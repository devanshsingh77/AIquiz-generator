require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const quizRoutes = require("./routes/quizRoutes");

const app = express();

app.use(cors());
app.use(express.json());   // IMPORTANT

mongoose.connect("mongodb://127.0.0.1:27017/aiquiz")
.then(()=> console.log("MongoDB Connected"))
.catch(err => console.log(err));

app.use("/api/quiz", quizRoutes);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});