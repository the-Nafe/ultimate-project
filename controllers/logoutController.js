const User = require("../model/user");
const jwt = require('jsonwebtoken');
const {REFRESH_KEY } = require("../config/config");
const crypto = require("crypto");
const logEvents = require('../utils/logEvents');


const logoutController = async (req, res) => {
    const cookieOptions = {
    httpOnly: true,
    secure: false,
    sameSite: "strict"
    };
    const refreshToken = req.cookies?.jwt;
    if (!refreshToken) {
        await logEvents("LOGOUT: No refresh token provided");
        res.clearCookie("jwt", cookieOptions);
        return res.status(200).json("Logout successful");
    }
    let userId;
    try {
        const result = jwt.verify(refreshToken, REFRESH_KEY);
        userId = result.userId;
    } catch (err) {
        await logEvents("LOGOUT: Invalid or expired refresh token");
        res.clearCookie("jwt", cookieOptions);
        return res.status(200).json("Logout successful");
    }
    if (!userId) {
        await logEvents("LOGOUT: Refresh token contains no user ID");
        res.clearCookie("jwt", cookieOptions);
        return res.status(200).json("Logout successful");
    }

    const foundUser = await User.findById(userId);

    if (!foundUser) {
        await logEvents("LOGOUT: User not found");
        res.clearCookie("jwt", cookieOptions);
        return res.status(200).json("Logout successful");
    }

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

    const previousSessionCount = foundUser.sessions.length;

    foundUser.sessions = foundUser.sessions.filter(session => session.refreshTokenHash !== refreshTokenHash);

    await foundUser.save();
    
    if (foundUser.sessions.length < previousSessionCount) {
        await logEvents(`LOGOUT SUCCESS: User ID ${userId}`);
    } else {
        await logEvents(`LOGOUT: No matching session found for User ID ${userId}`);
    }

    res.clearCookie("jwt", cookieOptions);

    res.status(200).json("Logout successful");
}

module.exports = logoutController;