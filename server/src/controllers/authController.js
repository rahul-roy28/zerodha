const authService = require('../services/authService');
const { createSendToken } = require('../utils/jwtUtils');
const catchAsync = require('../utils/catchAsync');

const register = catchAsync(async (req, res, next) => {
    try {
        const newUser = await authService.registerUser(req.body);
        createSendToken(newUser, 201, res);
    } catch (err) {
        console.error('REGISTER ERROR:', err);
        throw err;
    }
});

const login = catchAsync(async (req, res, next) => {
    const { email, password } = req.body;
    const user = await authService.loginUser(email, password);
    createSendToken(user, 200, res);
});

const logout = (req, res) => {
    res.cookie('jwt', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });
    res.status(200).json({ status: 'success' });
};

module.exports = {
    register,
    login,
    logout
};
