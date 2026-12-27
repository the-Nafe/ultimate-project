
const allowedOrigins = [];
//console.log(process.env.NODE_ENV);
if (process.env.NODE_ENV === "development") {
    allowedOrigins.push("http://localhost:5173");
} else if (process.env.NODE_ENV === "production") {
    if (process.env.FRONTEND_URL) {
        allowedOrigins.push(process.env.FRONTEND_URL);
    }
}
//console.log(allowedOrigins);

module.exports = allowedOrigins;