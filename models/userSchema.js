const mongoose = require('mongoose');
const addressSchema = new mongoose.Schema({
    street :{
        type: String,
    },
    city : {
        type: String,
    },
    state : {
        type: String,
    },
    zipcode : {
        type: Number,
    },
    country: {
        type: String,
    }
})
const userSchema = new mongoose.Schema({
    name: {
        type: String,
    },
    email: {
        type: String,
        unique: true,
        index : true
    },
    password : {
        type: String,

    },
    role: {
        type: String,
        enum: ['admin', 'user'],
    },
    address: addressSchema,
     createdAt: {
        type: Date,
        default: Date.now,
    },
    // timestamps: true,
});
module.exports = mongoose.model('User', userSchema);