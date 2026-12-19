const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { ACCESS_KEY } = require("../config/config");
const AppError = require("../utils/AppError");

const verifyJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new AppError("Token Not Found", 401);
    }

    const access_token = authHeader.split(" ")[1];

    if (!access_token) {
        throw new AppError("Token Not Found", 401);
    }

    let payLoad;

    try {
        payLoad = jwt.verify(access_token, ACCESS_KEY);
    } catch (err) {
        throw new AppError("Invalid Token", 401);
    }

    if (
        !payLoad ||
        typeof payLoad !== "object" ||
        !mongoose.Types.ObjectId.isValid(payLoad.userId) ||
        !["user", "editor", "admin"].includes(payLoad.role)
    ) {
        throw new AppError("Invalid Token Payload", 401);
    }

    req.user = payLoad;
    next();
};

module.exports = verifyJWT;