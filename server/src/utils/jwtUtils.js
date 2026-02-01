const jwt = require('jsonwebtoken');

const signToken = (id, expiresIn) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: expiresIn
    });
};

const createSendToken = (user, statusCode, res) => {
    const accessToken = signToken(user._id, process.env.JWT_EXPIRES_IN || '15m');
    const refreshToken = signToken(user._id, process.env.JWT_REFRESH_EXPIRES_IN || '7d');

    const cookieOptions = {
        expires: new Date(
            Date.now() + (parseInt(process.env.JWT_REFRESH_COOKIE_EXPIRES_IN) || 7) * 24 * 60 * 60 * 1000
        ),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
    };

    res.cookie('jwt', refreshToken, cookieOptions);

    // Remove password from output
    user.password = undefined;

    res.status(statusCode).json({
        status: 'success',
        token: accessToken,
        data: {
            user
        }
    });
};

module.exports = {
    signToken,
    createSendToken
};
