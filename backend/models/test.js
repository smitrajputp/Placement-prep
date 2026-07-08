const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/db_test');

const test = new mongoose.Schema({
    test_name:String,
     defficuity: {
    type: String,
    enum: ["intro", "intermediate", "advanced"], 
    
    },
   
    due_date:{
        type:Date,
        default:Date.now

    },
    status:{
        type:String,
        enum:["active","over"]
    },
    avg_test:Number,
    exam_type:{
        type:String,
        enum:['Frontend Web technology' , 'Database technology' , 'DSA']
    }
})

module.exports = mongoose.model('test',test)