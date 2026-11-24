const fs = require('fs');

const html = `<!DOCTYPE html>
<html>
<head>
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/components.css">
</head>
<body data-theme="dark">
  <header class="page-header" id="page-header">
    <section class="home-hero-header">
      <div class="home-hero-text">
        <div class="hero-heading-block">
          <div class="hero-title-prefix">Your road to</div>
          <h1 class="home-hero-title">
            <span class="hero-accent">IIT Bombay</span>
          </h1>
        </div>
      </div>
    </section>
  </header>
  <script>
    const el = document.querySelector('.home-hero-title');
    const span = document.querySelector('.hero-accent');
    const style = window.getComputedStyle(el);
    const spanStyle = window.getComputedStyle(span);
    console.log('fontSize:', style.fontSize);
    console.log('fontWeight:', style.fontWeight);
    console.log('lineHeight:', style.lineHeight);
    console.log('span fontSize:', spanStyle.fontSize);
  </script>
</body>
</html>`;

fs.writeFileSync('test_title_style.html', html, 'utf8');

const { execSync } = require('child_process');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const output = execSync(`"${chromePath}" --headless=new --disable-gpu --dump-dom "file:///${process.cwd().replace(/\\\\/g, '/')}/test_title_style.html"`, { encoding: 'utf8' });
fs.unlinkSync('test_title_style.html');
