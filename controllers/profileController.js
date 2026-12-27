const AppError = require("../utils/AppError");
const User = require("../model/user");
const mongoose = require('mongoose');
const logEvents = require("../utils/logEvents");

const profileController =async (req, res) => {
    const userId = req.user.userId;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        await logEvents("Invalid user ID");
        throw new AppError("Invalid user id", 400);
    }
    const result = await User.findById(userId);

    if (!result) {
        await logEvents(`USER NOT FOUND:For User ID ${userId}`);
        throw new AppError("User Not Found", 404);
    }
    await logEvents(`PROFILE ACCESS SUCCESSFUL:For User ID ${userId}`)
    res.status(200).json({
        name: result.name,
        email: result.email,
        age: result.age,
        role: result.role,
        _id:userId
    });
}

module.exports = profileController;