
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const logFile = path.resolve(__dirname, '../debug_log.txt');
fs.writeFileSync(logFile, 'Starting Debug...\n');

const log = (msg) => {
    console.log(msg);
    fs.appendFileSync(logFile, msg + '\n');
};

log('Testing Route Loading...');

const modules = [
    './routes/authRoutes',
    './routes/watchlistRoutes',
    './routes/instrumentRoutes',
    './routes/orderRoutes',
    './routes/portfolioRoutes'
];

modules.forEach(mod => {
    try {
        require(mod);
        log(`✅ ${mod} Loaded Successfully`);
    } catch (error) {
        log(`❌ ${mod} FAILED:`);
        log(error.stack || error.toString());
    }
});
