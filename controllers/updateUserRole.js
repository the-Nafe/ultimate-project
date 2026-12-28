const User = require("../model/user");
const AppError = require("../utils/AppError");
const mongoose = require("mongoose");
const logEvents = require("../utils/logEvents");


const updateUserRole = async (req, res) => {
    const userId = req.params.id;
    const newRole = req.body.role;
    const adminId = req.user.userId;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
        await logEvents("Invalid user ID");
        throw new AppError("Invalid user id", 400);
    }
    

    if (String(userId) === String(adminId)) {
        throw new AppError("You cannot change your own role", 403);
    }

    if (
    typeof newRole !== "string" ||
    !["user", "editor", "admin"].includes(newRole)
    ) {
        throw new AppError("Invalid role", 400);
    }

    const result = await User.findById(userId);

    if (result.role == "admin") {
        throw new AppError("You cant change an admins role", 403);
    }

    if (!result) {
        await logEvents(`USER NOT FOUND:For User ID ${userId}`);
        throw new AppError("User not found", 404);
    }
    const previousRole = result.role;
    result.role = newRole;
    await result.save();
    await logEvents(
        `ROLE UPDATE SUCCESS: Admin ${adminId} changed user ${userId} from ${previousRole} to ${newRole}`
    );

    res.status(200).json({message :"Role updated successfuly"});
}

module.exports = updateUserRole;