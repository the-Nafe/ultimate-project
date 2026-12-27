const User = require("../model/user");
const AppError = require("../utils/AppError");
const bcrypt = require("bcrypt");
const logEvents = require("../utils/logEvents");

const changePassword = async (req, res) => {
    const userId = req.user.userId;
    const { currentPassword, newPassword } = req.body;

    if (typeof currentPassword !== "string" || !currentPassword) {
        throw new AppError("Current password is required", 400);
    }

    if (typeof newPassword !== "string" || newPassword.length < 8) {
        throw new AppError("New password must contain at least 8 characters", 400);
    }

    const user = await User.findById(userId).select("+password");

    if (!user) {
        throw new AppError("User not found", 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
        throw new AppError("Current password is incorrect", 401);
    }

    const isSame = await bcrypt.compare(newPassword, user.password);

    if (isSame) {
        throw new AppError("New password must differ from current password", 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;

    user.sessions = [];

    await user.save();

    await logEvents(`PASSWORD CHANGED SUCCESSFULLY: User ID ${userId}`);

    res.clearCookie("jwt", {
        httpOnly: true,
        secure:false,
        sameSite: "strict"
    });

    res.status(200).json({
        message: "Password changed successfully. Please log in again."
    });
};

module.exports = changePassword;