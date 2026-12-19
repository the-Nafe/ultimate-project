const User = require("../model/user");
const AppError = require("../utils/AppError");
const mongoose = require("mongoose");
const logEvents = require("../utils/logEvents");


const deleteUser = async (req, res) => {
    const userId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        await logEvents("Invalid user ID");
        throw new AppError("Invalid user id", 400);
    }

    const result = await User.findById(userId);

    if (!result) {
        await logEvents(`USER NOT FOUND:For User ID ${userId}`);
        throw new AppError("User not found", 404);
    }
    await result.deleteOne();
    await logEvents(`DELETETION SUCCESSFUL:For User ID ${userId}`)
    res.status(200).json("User deleted successfuly");

}

module.exports = deleteUser;