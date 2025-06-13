import mongoose from "mongoose";

const carSchema = new mongoose.Schema({
    // Specifications
    make: {
        type: String,
        required: true
    },
    model: {
        type: String,
        required: true
    },
    year: {
        type: Number,
        required: true
    },
    kilometers: {
        type: Number,
        required: true
    },
    color: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: false
    },
    feature_desciption: {
        type: String, // A brief description of the car's features
        required: false
    },
    images: [{
        type: String, // URLs or paths to images
        required: false
    }],
})

export default mongoose.model('Car', carSchema);