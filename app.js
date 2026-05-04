

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = 3000;
const visitorsFile = path.join(__dirname, 'visitors.log');
const backupFile = path.join(__dirname, 'backup.log');


if (!fs.existsSync(visitorsFile)) {
    fs.writeFileSync(visitorsFile, '', 'utf8');
}

const server = http.createServer((req, res) => {
    const { method, url } = req;

    
    if (method === 'GET' && url === '/updateUser') {
        const timestamp = new Date().toISOString();
        const logEntry = `Visitor at: ${timestamp}\n`;

        fs.appendFile(visitorsFile, logEntry, (err) => {
            if (err) {
                res.writeHead(500);
                return res.end('Error writing to log file');
            }
            res.writeHead(200);
            res.end('Visitor logged successfully');
        });
    }

    
    else if (method === 'GET' && url === '/userLog') {
        fs.readFile(visitorsFile, 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500);
                return res.end('Error reading log file');
            }
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end(data);
        });
    }

    
    else if (method === 'POST' && url === '/backup') {
        fs.readFile(visitorsFile, 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500);
                return res.end('Error reading visitors file');
            }

            fs.writeFile(backupFile, data, (err) => {
                if (err) {
                    res.writeHead(500);
                    return res.end('Error creating backup');
                }
                res.writeHead(200);
                res.end('Backup created successfully');
            });
        });
    }

    
    else if (method === 'GET' && url === '/clearLog') {
        fs.writeFile(visitorsFile, '', (err) => {
            if (err) {
                res.writeHead(500);
                return res.end('Error clearing log file');
            }
            res.writeHead(200);
            res.end('Log cleared successfully');
        });
    }

    else if (method === 'GET' && url === '/serverinfo') {
        const info = {
            hostname: os.hostname(),
            platform: os.platform(),
            architecture: os.arch(),
            uptime: os.uptime(),
            totalMemory: os.totalmem(),
            freeMemory: os.freemem(),
            cpus: os.cpus().length
        };

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(info, null, 2));
    }

    
    else {
        res.writeHead(404);
        res.end('Route not found');
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});