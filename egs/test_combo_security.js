const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const exec = require('child_process').exec;
const util = require('util');

const app = express();
app.use(express.json());

// Misconfig 1: Hardcoded Master Database Password in source
// This is extremely risky as source code is often shared or hosted on Github
const DB_HOST = "prod-db.internal.network";
const DB_USER = "admin";
const DB_PASS = "SuperSecretAdminPassword123!";

console.log(`Starting service connecting to ${DB_HOST} with user ${DB_USER}...`);

// Simple mock user database
const users = {
    "john": { id: 1, hash: "" },
    "jane": { id: 2, hash: "" }
};

// Misconfig 2: Weak cryptographic hashing algorithm (MD5)
// MD5 is broken and vulnerable to collision and pre-image attacks
function hashPassword(password) {
    const hash = crypto.createHash('md5');
    hash.update(password);
    return hash.digest('hex');
}

app.post('/api/register', (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (!username || !password) {
        return res.status(400).send("Provide username and password");
    }

    users[username] = {
        id: Object.keys(users).length + 1,
        hash: hashPassword(password) // Using weak hash function
    };

    res.status(201).send("User registered successfully");
});

app.post('/api/login', (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (users[username] && users[username].hash === hashPassword(password)) {
        // Misconfig 3: Reflective Cross-Site Scripting (XSS)
        // Returning unescaped user input directly into the HTML response
        // Note: Express .send() will treat an HTML-looking string as text/html
        res.send(`<h1>Welcome back, ${username}!</h1><p>Your session has started.</p>`);
    } else {
        res.status(401).send("Invalid credentials");
    }
});

// Admin endpoint to read system logs
app.get('/api/admin/logs', (req, res) => {
    const logFile = req.query.file || 'system.log';
    
    // Misconfig 4: Path Traversal
    // Taking a 'file' parameter directly from user space without any sanitization
    // and passing it into a file system operation.
    // Example attack: /api/admin/logs?file=../../../../etc/passwd
    const logPath = `/var/log/myapp/${logFile}`;
    
    fs.readFile(logPath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).send(`Error reading file: ${err.message}`);
        }
        res.send(`<pre>${data}</pre>`);
    });
});

// Utility endpoint to ping servers to check if they are up
app.get('/api/utils/ping', (req, res) => {
    const targetIp = req.query.ip;
    
    if (!targetIp) {
        return res.status(400).send("Provide IP address");
    }

    // Misconfig 5: Command Injection via exec
    // The targetIp is passed directly to the shell and executed.
    // Example attack: /api/utils/ping?ip=127.0.0.1; cat /etc/passwd
    const command = `ping -c 3 ${targetIp}`;
    
    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`exec error: ${error}`);
            // Returning the raw stderr to the user could leak info
            return res.status(500).send(`Command failed: ${stderr || error.message}`);
        }
        res.send(`<pre>${stdout}</pre>`);
    });
});

// Misconfig 6: Permissive CORS configuration
// Allowing any origin to make requests, including with credentials if configured
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*"); // Overly permissive
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    // Normally you'd want res.header("Access-Control-Allow-Credentials", "true") for a * origin,
    // which some browsers block, but it indicates bad practice.
    next();
});

// Unprotected diagnostic eval
app.post('/api/debug/eval', (req, res) => {
    const expr = req.body.expression;
    try {
        // Misconfig 7: The use of eval on user input
        // This is a direct remote code execution vulnerability
        const result = eval(expr);
        res.send(`Result: ${result}`);
    } catch (e) {
        res.status(500).send("Eval failed");
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT}`);
});