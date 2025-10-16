const express = require('express');
const http = require('http');

const path = require('path');
// const compression = require('compression');

const app = express();
const server = http.createServer(app);

// CORS headers
app.use(function (req, res, next) {
  res.header('Access-Control-Allow-Origin', '*');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept',
  );

  // Cache policy:
  //  - HTML (including index.html) should NOT be cached => ensures new bundles are picked up
  //  - Static assets (js/css/images) can be cached aggressively (hashed filenames)
  if (req.path.endsWith('.html') || req.headers.accept?.includes('text/html')) {
    res.setHeader(
      'Cache-Control',
      'no-store, no-cache, must-revalidate, proxy-revalidate',
    );
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  }
  next();
});

// Ensure index.html is not cached explicitly
app.get('/index.html', function (req, res, next) {
  res.setHeader(
    'Cache-Control',
    'no-store, no-cache, must-revalidate, proxy-revalidate',
  );
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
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
