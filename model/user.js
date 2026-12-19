const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique:true
    },
    password: {
        type: String,
        required:true
    },
    sessions:[
        {
            refreshTokenHash: {
                type: String,
                required:true
            },
            device: {
                type: String,
                default:"Unknown"
            }
        }
    ],
    role: {
        type: String,
        default: "user",
        enum:["user","editor","admin"]
    }
});

const User = mongoose.model('User', userSchema);

module.exports = User;