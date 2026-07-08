const mongoose = require('mongoose');

const quizschema = new mongoose.Schema({
    quiz_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'test',
         required: true
    },
    questions:[
        {
            question:String,
            options:{
             option1:String,
             option2:String,
             option3:String,
             option4:String,
            },
            difficulty:String,
            q_answer:String,
            q_marks:Number,
            
        }
    ]

})


module.exports = mongoose.model('quiz',quizschema);