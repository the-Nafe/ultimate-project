const fs = require('fs');
const path = require('path');

let writeQueue = Promise.resolve();

const logEvents = async (message) => {
    const dateTime = new Date().toISOString();

    const logItem = {
        message,
        dateTime
    };

    const logFilePath = path.join(__dirname, "..", "logs", "events.json");

    const dir = path.dirname(logFilePath);

    const currentOperation = writeQueue.then(async () => {
        await fs.promises.mkdir(dir, {
            recursive: true
        });

        let logs;

        try {
            const data = await fs.promises.readFile(logFilePath, 'utf8');

            logs = JSON.parse(data);

            if (!Array.isArray(logs)) {
                throw new Error("Invalid log file format");
            }
        } catch (err) {
            if (err.code !== 'ENOENT') {
                throw err;
            }

            logs = [];
        }

        logs.push(logItem);

        await fs.promises.writeFile(
            logFilePath,
            JSON.stringify(logs, null, 2)
        );
    });

    writeQueue = currentOperation.catch(() => {});

    await currentOperation;
};

module.exports = logEvents;