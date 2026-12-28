const User = require("../model/user");
const AppError = require("../utils/AppError");
const logEvents = require("../utils/logEvents");

const userInfo = async (req, res) => {
    const result = await User.find().select("name age email role");

    if (result.length > 0) {
        await logEvents(`USER INFO SUCCESS: ${result.length} users retrieved`);

        res.status(200).json(result);
    } else {
        await logEvents("USER INFO FAILED: No users found");
        throw new AppError("No Users", 404);
    }
};

module.exports = userInfo;