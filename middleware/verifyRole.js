const AppError = require("../utils/AppError");

const verifyRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            throw new AppError("Forbidden", 403);
        }

        next();
    };
};

module.exports = verifyRoles;