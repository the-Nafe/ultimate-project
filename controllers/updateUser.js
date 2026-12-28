const User = require("../model/user");
const AppError = require("../utils/AppError");
const mongoose = require("mongoose");
const logEvents = require("../utils/logEvents");

const updateUser = async (req, res) => {
    const userId = req.params.id;
    const role = req.user.role;
    const authId = req.user.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        await logEvents("Invalid user ID");
        throw new AppError("Invalid user userId", 400);
    }

    const isOwner = userId === authId;
    const isPrivileged = ["editor", "admin"].includes(role);

    if (!isOwner && !isPrivileged) {
        throw new AppError("Forbidden: You cannot update this user", 403);
    }
    
    const result = await User.findById(userId);

    if (!result) {
        await logEvents(`USER NOT FOUND:For ID ${userId}`);
        throw new AppError("User not found", 404);
    }

    if (result.role === "admin" && !isOwner) {
        throw new AppError("FORBIDDEN: You cant edit an admins profile", 403);
    }

    let name = result.name;

    if (req.body.name !== undefined) {
        if (typeof req.body.name !== "string") {
            throw new AppError("Username must be a string", 400);
        }

        name = req.body.name.trim();

        if (!name) {
            throw new AppError("Username cannot be empty", 400);
        }
    }

    let age = result.age;

    if (req.body.age !== undefined) {
        if (!Number.isFinite(req.body.age) || req.body.age <= 0) {
            throw new AppError("Age is invalid", 400);
        }

        age = req.body.age;
    }

    let email = result.email;

    if (req.body.email !== undefined) {
        if (typeof req.body.email !== "string") {
            throw new AppError("Invalid email", 400);
        }

        email = req.body.email.trim();

        if (!email.includes("@") || !email.includes(".")) {
            throw new AppError("Invalid email", 400);
        }
    }

    try {
        result.name = name;
        result.age = age;
        result.email = email;

        await result.save();
    } catch (err) {
        if (err.code === 11000) {
            await logEvents("PROFILE UPDATE FAILURE: DUPLICATE EMAIL");
            throw new AppError("Email already exists", 409);
        }
        else {
            throw err;
        }
    }
    await logEvents(`SUCCESSFUL UPDATE: User ID ${result._id}`);
    res.status(200).json({
        message: "User updated successfully",
        user:{
        name: result.name,
        age: result.age,
        email: result.email,
        _id: result._id
    }});
};

module.exports = updateUser;
