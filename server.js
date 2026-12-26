
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method === "POST" && req.url === "/api/chat") {
    if (!process.env.GEMINI_API_KEY) {
      res.writeHead(500);
      return res.end(JSON.stringify({ error: "API key not configured." }));
    }

    try {
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 20000) {
          res.writeHead(413);
          return res.end(JSON.stringify({ error: "Message too large." }));
        }
      }

      const { message } = JSON.parse(body);

      if (typeof message !== "string" || !message.trim()) {
        res.writeHead(400);
        return res.end(JSON.stringify({ error: "Enter a message." }));
      }

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": process.env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            model: "gemini-3.8-flash",
            input: message.trim(),
            store: false
          })
        }
      );

      const data = await response.json();

if (!response.ok) {
  console.error("Gemini API error:", response.status, data);

  res.writeHead(502, {
    "Content-Type": "application/json"
  });

  return res.end(JSON.stringify({
    error: data.error?.message || "Gemini API request failed.",
    status: response.status
  }));
}

      const answer = data.steps
        ?.filter(step => step.type === "model_output")
        .flatMap(step => step.content || [])
        .filter(item => item.type === "text")
        .map(item => item.text)
        .join("\n") || "";

      res.writeHead(200, {
        "Content-Type": "application/json"
      });

      return res.end(JSON.stringify({ reply: answer }));

    } catch (error) {
      res.writeHead(500);
      return res.end(JSON.stringify({
        error: "Something went wrong. Please try again."
      }));
    }
  }

  if (req.method === "GET") {
    const file = req.url === "/" ? "index.html" : req.url.slice(1);
    const filePath = path.join(__dirname, file);

    if (!filePath.startsWith(__dirname + path.sep)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }

    const types = {
      ".html": "text/html",
      ".css": "text/css",
      ".js": "text/javascript"
    };

    fs.readFile(filePath, (error, content) => {
      if (error) {
        res.writeHead(404);
        return res.end("Not found");
      }

      res.writeHead(200, {
        "Content-Type": types[path.extname(filePath)] || "text/plain"
      });
      res.end(content);
    });

    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

server.listen(PORT, () => {
  console.log(`SmartAI Assistant running on port ${PORT}`);
});
