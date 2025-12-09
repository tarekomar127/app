const http = require('node:http');
const fs=require("node:fs");
const path=require('node:path');
const { json } = require('node:stream/consumers');
let port = 3000;
const usersFile=path.resolve('./index.json')
const server = http.createServer((req, res) => {
    const { method, url } = req;
    console.log({ method, url });

 if (method === "GET" && url === '/') {
        res.writeHead(200, {'Content-Type': 'text/html'});
        res.write("<h1>hiiiiiiii</h1>");
        res.end();
    } 
    // 1
   else if (method === "POST" && url.trim() === '/user')
 {
    let body = '';

    req.on('data', chunk => {
        body += chunk;
    });

    req.on('end', () => {
       try{
        const { email, password } = JSON.parse(body);
        console.log({ email, password });

            let users = [];
                if (fs.existsSync(usersFile)) {
                    users = JSON.parse(fs.readFileSync(usersFile, 'utf-8'));
                }

        const checkUser = users.find(user =>
             user.email === email
            );

        if (checkUser) {
            res.writeHead(409, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: "email exists" }));
        } else {

            users.push({
                id: Date.now(),
                email,
                password
            });
             fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: "user created successfully" }));
        }
    }catch (err) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: "Invalid JSON" }));
            }
    
    });
}
// 2
else if (method === "PATCH" && req.url.startsWith("/user/")) {

    const id = parseInt(req.url.split("/")[2]);

    let body = "";
    req.on("data", chunk => 
        body += chunk
    );

    req.on("end", () => {
        try {
            const newdata = JSON.parse(body); // { age: 30 }

            const users = JSON.parse(fs.readFileSync(usersFile, { encoding: "utf-8" }));

            const index = users.findIndex(u => u.id === id);
// بنشوف اصلا IDده موجودولا لاااااااا

            if (index === -1) {
                res.writeHead(404, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({ message: "User ID not found." }));
            }

            users[index] = { ...users[index], ...newdata };

            fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

            res.writeHead(200, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ message: "User updated successfully." }));

        } catch (err) {
            res.writeHead(400, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ message: "Invalid JSON" }));
        }
    });
}
// 3
 else if (method === "DELETE" && req.url.startsWith("/user/")) {
    const id = parseInt(req.url.split("/")[2]); // ناخد الـ ID من URL

    try {
        const users = JSON.parse(fs.readFileSync(usersFile, { encoding: "utf-8" }));

        const index = users.findIndex(u => u.id === id); 
        if (index === -1) {
            res.writeHead(404, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ message: "User ID not found." }));
        }

        
        users.splice(index, 1);

        
        fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "User deleted successfully." }));

    } catch (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "Server error" }));
    }
}
// 4
else if (method === "GET" && req.url === "/user") {

    
    const users = JSON.parse(fs.readFileSync(usersFile, { encoding: "utf-8" }));

   
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(users));
}
// 5
else if (method === "GET" && req.url.startsWith("/user/")) {

    const id = parseInt(req.url.split("/")[2]); // ناخد الـ Iidبناعنا من اللينك

    const users = JSON.parse(fs.readFileSync(usersFile, { encoding: "utf-8" }));

    const user = users.find(u => u.id === id); // ندور على اليوزر نفسه


    if (!user) {
        res.writeHead(404, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "User ID not found." }));
    }

   
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(user));
}

});

server.listen(port, () => {
    console.log(`The server is running at port:::${port}`);
});

server.on('error', (error) => {
    console.log({ error });
    if (error.code === "EADDRINUSE") {
        ++port;
        server.listen(port, () => {
            console.log(`The server is running at port:::${port}`);
        });
    } else {
        server.close();
    }
});
