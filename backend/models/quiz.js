const mongoose = require("mongoose");

const quizSchema = new mongoose.Schema({

  topic: String,

  timeLimit: Number,

  createdBy: String,

  questions: [

    {
      question: String,
      options: [String],
      answer: String,
      explanation:String

    }

  ]

});

module.exports = mongoose.model("Quiz", quizSchema);