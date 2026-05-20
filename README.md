# Tic Tac Toe

A clean and responsive Tic Tac Toe game built with React. The game supports two-player matches, a computer opponent, score tracking, move history, sound effects, and quick round resets.

## Features

- Play with a friend or against the computer
- Automatic win and draw detection
- Highlighted winning combination
- Scoreboard for X, O, and draws
- Editable player names
- Move history for each round
- Sound effects with mute control
- Responsive layout for desktop and mobile screens

## Tech Stack

- HTML
- CSS
- React
- JavaScript

## How to Run

Open `index.html` in a browser, or run a local server from the project folder:

```bash
node -e "const http=require('http'),fs=require('fs'),path=require('path');const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mp3':'audio/mpeg','.gif':'image/gif'};http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');let p=path.join(process.cwd(),decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});res.end(d)})}).listen(8000,'127.0.0.1',()=>console.log('Serving http://127.0.0.1:8000'));"
```

Then visit:

```text
http://127.0.0.1:8000
```

## Project Structure

```text
tic tac toe/
+-- index.html
+-- script.js
+-- style.css
+-- excited.gif
+-- gameover.mp3
+-- music.mp3
+-- ting.mp3
```

## Description

This project is a complete browser-based Tic Tac Toe game created with React. It includes a polished interface, local gameplay, computer mode, score tracking, move history, and sound effects.
