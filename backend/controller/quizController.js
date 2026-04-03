const Quiz = require("../models/Quiz");
const Result = require("../models/Result");

const sendResultEmail = require("../utils/sendEmail");

const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-1.5-pro"
});



// ==============================
// GENERATE AI QUIZ
// ==============================

exports.generateQuiz = async (req, res) => {

  try {

    const { topic, numQuestions, timeLimit } = req.body;

    const prompt = `Generate ${numQuestions} MCQ questions on ${topic}.

Return ONLY JSON in this format:

[
 { "question": "", "options": ["","","",""], "answer": "" }
]`;

const result = await model.generateContent(prompt);

const aiText = result.response.text();

  let content = aiText;

    // remove code block if AI sends ```json
    content = content.replace(/```json/g, "").replace(/```/g, "");

    const questions = JSON.parse(content);

    const quiz = new Quiz({
      topic,
      timeLimit,
      questions
    });

    await quiz.save();

    res.json({
      message: "Quiz created successfully",
      quiz
    });

 } catch (error) {

  console.log("FULL ERROR:", error);

  res.status(500).json({
    message: "AI quiz generation failed",
    error: error.message
  });

}

};


// ==============================
// FETCH QUIZ
// ==============================

exports.getQuiz = async (req, res) => {

  try {

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        message: "Quiz not found"
      });
    }

    res.json(quiz);

  } catch (error) {

    console.log("Fetch Quiz Error:", error);

    res.status(500).json({
      message: "Error fetching quiz"
    });

  }

};



// ==============================
// SUBMIT QUIZ
// ==============================

exports.submitQuiz = async (req, res) => {

  try {

    const { quizId, answers, studentEmail } = req.body;

    if (!quizId || !answers || !studentEmail) {
      return res.status(400).json({
        message: "quizId, answers and studentEmail required"
      });
    }

    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        message: "Quiz not found"
      });
    }

    let score = 0;

    const detailedResult = [];

    quiz.questions.forEach((question, index) => {

      const isCorrect = answers[index] === question.answer;

      if (isCorrect) score++;

      detailedResult.push({
        question: question.question,
        correctAnswer: question.answer,
        studentAnswer: answers[index],
        explanation: question.explanation,
        isCorrect
      });

    });

    const percentage = (score / quiz.questions.length) * 100;

    const result = new Result({

      quizId,
      studentEmail,
      score,
      totalQuestions: quiz.questions.length,
      percentage

    });

    await result.save();

    // send result email
    await sendResultEmail(studentEmail, score, quiz.questions.length);

    res.json({

      message: "Quiz submitted successfully",

      score: `${score}/${quiz.questions.length}`,

      percentage,

      detailedResult

    });

  } catch (error) {

    console.log("Submit Quiz Error:", error);

    res.status(500).json({
      message: "Error submitting quiz"
    });

  }

};



// ==============================
// TRAINER DASHBOARD
// ==============================

exports.getTrainerQuizzes = async (req, res) => {

  try {

    const trainer = req.params.trainer;

    const quizzes = await Quiz.find({
      createdBy: trainer
    });

    res.json(quizzes);

  } catch (error) {

    console.log("Trainer Dashboard Error:", error);

    res.status(500).json({
      message: "Error fetching trainer quizzes"
    });

  }

};



// ==============================
// STUDENT RESULT HISTORY
// ==============================

exports.getStudentResults = async (req, res) => {

  try {

    const email = req.params.email;

    const results = await Result.find({
      studentEmail: email
    }).populate("quizId");

    res.json(results);

  } catch (error) {

    console.log("Student Result Error:", error);

    res.status(500).json({
      message: "Error fetching student results"
    });

  }

};



// ==============================
// LEADERBOARD SYSTEM
// ==============================

exports.getLeaderboard = async (req, res) => {

  try {

    const leaderboard = await Result.find()
      .sort({ percentage: -1 })
      .limit(10)
      .populate("quizId");

    res.json(leaderboard);

  } catch (error) {

    console.log("Leaderboard Error:", error);

    res.status(500).json({
      message: "Error fetching leaderboard"
    });

  }

};