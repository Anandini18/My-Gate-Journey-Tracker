/**
 * build_website.js - Data Synchronizer
 * Replaced template literal generation with modular architecture:
 * /index.html, /css/tokens.css, /css/base.css, /css/components.css,
 * /js/state.js, /js/render.js, /js/excel.js, /js/app.js
 */

const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, 'courses_data.json');
const rawData = fs.readFileSync(dataFile, 'utf8');
fs.writeFileSync(path.join(__dirname, 'courses_data.js'), 'window.COURSE_DATA = ' + rawData + ';', 'utf8');

console.log('courses_data.js synchronized from courses_data.json.');
console.log('Modular application files are in /index.html, /css, and /js.');
