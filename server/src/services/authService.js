const User = require('../models/User');
const { AppError } = require('../middlewares/errorMiddleware');

// Register User Logic
const registerUser = async (userData) => {
    const { name, email, password } = userData;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw new AppError('Email already in use', 400);
    }

    // Create user
    const newUser = await User.create({
        name,
        email,
        password
    });

    return newUser;
};

// Login User Logic
const loginUser = async (email, password) => {
    // 1) Check if email and password exist
    if (!email || !password) {
        throw new AppError('Please provide email and password', 400);
    }

    // 2) Check if user exists && password is correct
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.correctPassword(password, user.password))) {
        throw new AppError('Incorrect email or password', 401);
    }

    return user;
};

module.exports = {
    registerUser,
    loginUser
};
