const mongoose = require('mongoose');

const parameterSchema = new mongoose.Schema({
  name: String,
  type: String
});

const testCaseSchema = new mongoose.Schema({
  input: mongoose.Schema.Types.Mixed,
  expectedOutput: String,
  visible: Boolean
});

const exampleSchema = new mongoose.Schema({
  input: String,
  output: String
});

const problemSchema = new mongoose.Schema({
  title: String,
  description: String,
  difficulty: String,

  functionName: String,
  returnType: String,
  marks:Number,

  parameters: [parameterSchema],

  examples: [exampleSchema],

  testCases: [testCaseSchema]
});

const codeSchema = new mongoose.Schema({
  quiz_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "test",
    required: true
  },

  problems: [problemSchema]   
});

module.exports = mongoose.model("code", codeSchema);