const mongoose = require('mongoose');

const subSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  quizId: String,
  totalQuestion: Number,
  attemptedCount: Number,
  totalMarks: Number,
  answers: Array,
});

module.exports = mongoose.model("codeSub", subSchema);