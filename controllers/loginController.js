const AppError = require("../utils/AppError");
const User = require("../model/user");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { ACCESS_KEY,REFRESH_KEY } = require("../config/config");
const crypto = require('crypto');
const logEvents = require('../utils/logEvents');


const loginController = async (req, res) => {
    if (!req.body) {
        throw new AppError("Invalid Request", 400);
    }
    let password = req.body.password;
    let email = req.body.email;

     if (!email || typeof email !== "string" || !email.trim()) {
            throw new AppError("Email Field is Empty", 400);
        }
        email = email.trim();
        if (!email.includes("@") || !email.includes(".")) {
            throw new AppError("Invalid email", 400);
        }
        
        if (!password || typeof password !=="string" || !password.trim()) {
            throw new AppError("Password Field is Empty", 400);
    }
    
    const foundUser = await User.findOne({ email: email });
    if (!foundUser) {
        await logEvents(`LOGIN FAILED: Invalid credentials for ${email}`);

        throw new AppError("Invalid email or password", 401);
    }

    const isTrue = await bcrypt.compare(password, foundUser.password);

    if (!isTrue) {
        await logEvents(`LOGIN FAILED: Invalid credentials for ${email}`);
        throw new AppError("Invalid email or password", 401);
    }
    const accessToken = jwt.sign({userId:foundUser._id,role:foundUser.role},ACCESS_KEY,{expiresIn : "15m"})
    const refreshToken = jwt.sign(
        { userId: foundUser._id },
        REFRESH_KEY,
        { expiresIn: "7d" });
    
    
    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

    foundUser.sessions.push({
        refreshTokenHash,
    });
    await foundUser.save();
    await logEvents(`LOGIN SUCCESS: User ID ${foundUser._id}`);
    
    res.cookie("jwt", refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
    
    res.status(200).json({
        message: "Login successful",
        accessToken:accessToken
    });
}

module.exports = loginController;