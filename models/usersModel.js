const { required } = require('joi')
const mongoose = require('mongoose')

const userSchema = mongoose.Schema({
    email:{
        type: String, 
        required: [true, 'E-mail is required' ],
        trim: true,
        unique: [true, 'E-mail is already registered'],
        minLength: [5, "E-mail too short"],
        lowercase: true,
    },
    password:{
        type: String,
        required: [true, "Password must be provided"],
        trim: true,
        select: false,
    },
    verified:{
        type: Boolean,
        default: false,
    },
    verificationCode: {
        type:String,
        select: false,
    },
    verificationCodeValidation: {
        type:Number,
        select: false,
    },
    forgotPasswordCode: {
        type:String,
        select: false,
    },
    forgotPasswordCodeValidation: {
        type:Number,
        select: false,
    }
},{
    timestamps:true
});

module.exports = mongoose.model("User", userSchema)
