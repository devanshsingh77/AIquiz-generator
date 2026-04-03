const express = require("express");
const router = express.Router();

const quizController = require("../controller/quizController");

router.post("/generate", quizController.generateQuiz);

router.get("/:id", quizController.getQuiz);

router.post("/submit", quizController.submitQuiz);

router.get("/trainer/:trainer", quizController.getTrainerQuizzes);

router.get("/results/:email", quizController.getStudentResults);

router.get("/leaderboard", quizController.getLeaderboard);

module.exports = router;