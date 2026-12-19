const AppError = require("../utils/AppError");
const User = require("../model/user");
const mongoose = require('mongoose');
const logEvents = require("../utils/logEvents");



const userById = async (req, res) => {
    const userId = req.params.id;
    const role = req.user.role;
    const authId = req.user.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        await logEvents("USER LOOKUP FAILED: INVALID ID");
        throw new AppError("Invalid user Id", 400);
    }

    const isOwner = String(userId) === String(authId);
    const isPrivileged = ["editor", "admin"].includes(role);
    
    if (!isOwner && !isPrivileged) {
        throw new AppError("Forbidden: You cannot view this user", 403);
    }

    const result = await User.findById(userId).select("name age email");
    if (result) {
        await logEvents(`SUCCESSFUL LOOKUP: For User ID ${userId}`);
        res.json(result);
    } else {
        await logEvents(`USER NOT FOUND:For User ID ${userId}`);
        throw new AppError("User not found", 404);
    }
}


module.exports = userById;