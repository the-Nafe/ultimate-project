const express = require("express");
const router = express.Router();
const changePassword = require("../controllers/changePassword");
const loginController = require("../controllers/loginController");
const refreshController = require("../controllers/refreshController");
const logoutController = require("../controllers/logoutController");
const verifyJWT = require("../middleware/authHandler");

router.post("/login", loginController);
router.post("/logout", logoutController);
router.post("/refresh", refreshController);
router.put("/change-password",verifyJWT, changePassword);
module.exports = router;