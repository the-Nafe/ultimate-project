const dotenv = require('dotenv');
dotenv.config();

const PORT = process.env.PORT || 8000;
const MONGO_URI = process.env.MONGO_URI;
const ACCESS_KEY = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_KEY = process.env.REFRESH_TOKEN_SECRET;

module.exports = { PORT,MONGO_URI,ACCESS_KEY,REFRESH_KEY };``