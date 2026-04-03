const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema({

  quizId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"Quiz"
  },

  userName:{
    type:String,
    required:true
  },

  score:{
    type:Number,
    required:true
  },

  totalQuestions:{
    type:Number
  },

  percentage:{
    type:Number
  },

  createdAt:{
    type:Date,
    default:Date.now
  }

});

module.exports = mongoose.model("Result", resultSchema);