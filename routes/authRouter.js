const express = require("express");
const router = express.Router();

const loginController = require("../controllers/loginController");
const refreshController = require("../controllers/refreshController");
const logoutController = require("../controllers/logoutController");

router.post("/login", loginController);
router.post("/logout", logoutController);
router.post("/refresh", refreshController);

module.exports = router;