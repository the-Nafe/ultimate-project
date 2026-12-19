const cors = require('cors');
const allowedOrigins = require("./config/allowedOrigins");
const express = require('express');
const app = express();
const { PORT } = require("./config/config");
const path = require('path');
const userRouter = require("./routes/userRouter");
const errorHandler = require("./middleware/errorHandler");
const connectDB = require("./config/dbConn");
const authRouter = require("./routes/authRouter");
const cookieParser = require("cookie-parser");
const logEvents = require("./utils/logEvents");

const startServer = async () => {
    try {
        await connectDB();
        await logEvents("MONGODB CONNECTION SUCCESSFUL");

        app.listen(PORT, async () => {
            try {
                await logEvents("SERVER STARTUP SUCCESSFUL");
                console.log("Server is running on", PORT);
            } catch (logErr) {
                console.error("Server startup logging failed:", logErr);
            }
        });

    } catch (err) {
        try {
            await logEvents(
                `STARTUP FAILURE: ERROR STACK: ${err.stack}, ERROR MESSAGE: ${err.message}`
            );
        } catch (logErr) {
            console.error("Logging failed:", logErr);
        }

        console.error(err);
        process.exit(1);
    }
};

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
};

app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());

app.get('/', (req, res) => {
    console.log(req.method);
    console.log(req.url);
    res.status(200).sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.use('/auth', authRouter);
app.use('/users', userRouter);

app.get('/search', (req, res) => {
    const name = req.query.name;
    res.json({ name });
});

app.use(errorHandler);

startServer();
