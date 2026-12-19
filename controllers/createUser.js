const AppError = require("../utils/AppError");
const User = require("../model/user");
const bcrypt = require('bcrypt');
const logEvents = require("../utils/logEvents");

const createUser = async (req, res) => {
    if (!req.body || typeof req.body.name !== "string") {
        throw new AppError("Username must be a string", 400);
    }

    const name = req.body.name.trim();
    const age = Number(req.body.age);
    let email =req.body.email;
    const password = req.body.password;

    if (!name) {
        throw new AppError("Username Doesn't Exist", 400);
    }

    if (!Number.isFinite(age) || age <= 0) {
        throw new AppError("Age Is Invalid", 400);
    }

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
    let newUser;
    const hashedPwd =await bcrypt.hash(password, 10);
    try{
        newUser =
        await User.create({
            name,
            age,
            email,
            password: hashedPwd
        });
    } catch (err) {
        if (err.code === 11000) {
            await logEvents("REGISTRATION FAILURE: DUPLICATE EMAIL");
            throw new AppError("Email already exists", 409);
        }
        else {
            throw err;
        }
    }
    await logEvents(`USER CREATED SUCCESSFULY:For User ID ${newUser._id}`);
    res.status(201).json({message:"User created successfully"})
};

module.exports = createUser;