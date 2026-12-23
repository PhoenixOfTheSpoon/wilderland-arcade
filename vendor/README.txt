Libraries kept in the repo (no CDN), loaded only when Tailspin Battery opens.
- three.module.min.js: three.js r160 (0.160.0), MIT, see three.LICENSE.txt. https://threejs.org
- cannon-es.min.js: cannon-es 0.20.0, MIT, see cannon-es.LICENSE.txt, minified from dist/cannon-es.js with esbuild. https://github.com/pmndrs/cannon-es
- wlz.min.js: a small synchronous gzip (fflate 0.8.2, MIT, see fflate.LICENSE.txt) for the copy of the save kept on the device; loaded by the main page.
react.production.min.js, react-dom.production.min.js: React 18.3.1 (MIT), the same files support.js used to load from unpkg.com
