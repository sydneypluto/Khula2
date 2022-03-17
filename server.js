const express = require('express');
const http = require('http');

const path = require('path');
// const compression = require('compression');

const app = express();
const server = http.createServer(app);

app.use(function (req, res, next) {
  // res.header('Cache-Control', 'private, no-cache, no-store, must-revalidate');
  // res.header('Expires', '-1');
  // res.header('Pragma', 'no-cache');
  res.header('Cache-Control', 'public, max-age=31536000');
  res.header('Access-Control-Allow-Origin', '*');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept',
  );
  next();
});

app.get('index.html', function (req, res, next) {
  res.header('Cache-Control', 'no-cache');
  next();
});

app.get('*.js', function (req, res, next) {
  res.setHeader('Content-Type', 'text/javascript');
  // req.url = req.url + '.gz';
  // res.set('Content-Encoding', 'gzip');
  next();
});

app.use(express.static(path.join(__dirname, 'build')));

// send all requests to index.html so browserHistory in React Router works
app.get('*', function (req, res) {
  res.setHeader('Content-Type', 'text/html');
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

const PORT = process.env.PORT || 8888;

/* Start server */
server.listen(PORT, function () {
  console.log('Production Express server running at localhost:' + PORT);
});

module.exports = app;
