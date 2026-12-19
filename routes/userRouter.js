const express = require('express');
const router = express.Router();
const userById = require("../controllers/userById");
const userInfo = require("../controllers/userController");
const createUser = require("../controllers/createUser");
const updateUser = require("../controllers/updateUser");
const deleteUser = require("../controllers/deleteUser");
const asyncHandler = require("../utils/asyncHandler");
const verifyJWT = require("../middleware/authHandler");
const profileController = require("../controllers/profileController");
const verifyRoles = require("../middleware/verifyRole");
const updateUserRole = require("../controllers/updateUserRole");


router.get('/',verifyJWT,verifyRoles("admin","editor"), asyncHandler(userInfo));

router.patch('/:id/role', verifyJWT, verifyRoles("admin"), asyncHandler(updateUserRole));

router.get('/profile',verifyJWT,asyncHandler(profileController));

router.get('/:id',verifyJWT, asyncHandler(userById)); 

router.post('/', asyncHandler(createUser));

router.put('/:id', verifyJWT,asyncHandler(updateUser));

router.delete('/:id',verifyJWT,verifyRoles("admin"), asyncHandler(deleteUser));


module.exports = router;