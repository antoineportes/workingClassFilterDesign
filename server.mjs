/*
  ELI5:
  (1)  ——  Open terminal in [root].
  (2)  ——  Type:  node server.mjs
  (3)  ——  Run naked in the woods.
*/
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const root = process.cwd();
const port = 4000;
const host = "0.0.0.0";

const mimeTypes =
{
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
  ".txt": "text/plain; charset=utf-8",
};

http.createServer
(
  (req, res) =>
  {
    const url = new URL( req.url, `http://${req.headers.host}` );
    let relPath = decodeURIComponent(url.pathname);
    if (relPath === "/") relPath = "/index.html";

    const filePath = path.normalize( path.join(root, relPath) );
    if ( !filePath.startsWith(root) )
    {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    fs.stat
    (
      filePath,
      (err, stats) =>
      {
        const target =
        !err && stats.isDirectory() ?
        path.join(filePath, "index.html") :
        filePath;

        fs.stat
        (
          target,
          (statErr, fileStats) =>
          {
            if ( statErr || !fileStats.isFile() )
            {
              res.writeHead
              (
                404,
                { "Content-Type": "text/plain; charset=utf-8" }
              );
              res.end("Not found");
              return;
            }

            const ext = path.extname(target).toLowerCase();
            const contentType = mimeTypes[ext] || "application/octet-stream";
            const fileSize = fileStats.size;
            const rangeHeader = req.headers.range;

            if (rangeHeader)
            {
              const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
              if (match) {
                const start =
                  match[1] ?
                  parseInt(match[1], 10) :
                  0;
                const end =
                  match[2] ?
                  parseInt( match[2], 10 ) :
                  fileSize - 1;

                if ( start <= end && end < fileSize )
                {
                  res.writeHead
                  (
                    206,
                    {
                      "Content-Type": contentType,
                      "Content-Range": `bytes ${start}-${end}/${fileSize}`,
                      "Accept-Ranges": "bytes",
                      "Content-Length": end - start + 1,
                      "Cache-Control": "no-store",
                    }
                  );
                  fs.createReadStream( target, { start, end } ).pipe(res);
                  return;
                }
              }
            }

            res.writeHead
            (
              200,
              {
               "Content-Type": contentType,
               "Accept-Ranges": "bytes",
               "Content-Length": fileSize,
               "Cache-Control": "no-store",
              }
            );
            fs.createReadStream(target).pipe(res);
          }
        );
      }
    );
  }
).listen
(
  port,
  host,
  () =>
  {
    const lanIps = Object.values( os.networkInterfaces() )
      .flat()
      .filter(
        (iface) => iface && iface.family === "IPv4" && !iface.internal
      )

      console.log( `Serving ${root} at http://localhost:${port}` );
      lanIps.forEach(
        (ip) =>
        {
          console.log( `LAN: http://${ip}:${port}` );
        }
      )
  }
);