const mongoose = require('mongoose');
const { MONGO_URI } = require("./config");
const logEvents = require("../utils/logEvents");



const connectDB = async () => {

    mongoose.connection.on("disconnected",async () => {
        try {
            await logEvents("MONGODB DISCONNECTED");
        } catch (logErr) {
            console.log("Mongodb disconnection logging failed", logErr);
        }
    });

    mongoose.connection.on("error",async (err) => {
        try {
            await logEvents(`MONGODB CONNECTION ERROR: ${err.message}`);
        } catch (logErr) {
            console.log("Mongodb connection failure logging failed", logErr);
        }
    });
    
    await mongoose.connect(MONGO_URI);
}
    

module.exports = connectDB;
