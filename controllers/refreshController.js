const jwt = require('jsonwebtoken');
const { ACCESS_KEY, REFRESH_KEY } = require("../config/config");
const AppError = require('../utils/AppError');
const crypto = require('crypto');
const User = require("../model/user");
const logEvents = require('../utils/logEvents');


const refreshController = async(req,res) => {
    const refreshToken = req.cookies?.jwt;
    if (!refreshToken) {
        await logEvents("REFRESH FAILED: Missing refresh token");
        throw new AppError("Invalid Credentials", 401);
    }
    let userId;
    try {
        const result = jwt.verify(refreshToken, REFRESH_KEY);
        userId = result.userId;
    } catch (err) {
        await logEvents("REFRESH FAILED: Invalid or expired refresh token");

        throw new AppError("Invalid or expired refresh token", 401);
    }
    if (!userId) {
        await logEvents("REFRESH FAILED: Refresh token contains no user ID");
        throw new AppError("Invalid Refresh Token", 401);
    }

    const foundUser = await User.findById(userId);

    if (!foundUser) {
        await logEvents("REFRESH FAILED: User not found");
        throw new AppError("Invalid or expired refresh token", 401);
    }

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

    let accessToken;

    const session = foundUser.sessions.find(session => {
        return session.refreshTokenHash===refreshTokenHash
    });
    //here session is a ref to the original mongosb

    let newRefreshToken;

    if (session) {
        newRefreshToken = jwt.sign({ userId }, REFRESH_KEY, { expiresIn: "7d" });
        
        const newRefreshTokenHash=crypto.createHash("sha256").update(newRefreshToken).digest("hex");

        session.refreshTokenHash = newRefreshTokenHash;

        await foundUser.save();
        await logEvents(`REFRESH SUCCESS: User ID ${userId}`);

        res.cookie("jwt", newRefreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000
        });

        accessToken = jwt.sign({ userId, role: foundUser.role  }, ACCESS_KEY, { expiresIn: "15m" });
    }
    else {
        await logEvents("REFRESH FAILED: No matching session found");
        throw new AppError("Invalid or expired Refresh Token", 401);
    }
    res.status(200).json({ ACCESS_TOKEN: accessToken });
}

module.exports = refreshController;