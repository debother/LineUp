import fs from 'node:fs';

const template = (url) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="refresh" content="0; url=${url}" />
    <link rel="canonical" href="${url}" />
    <title>Redirecting...</title>
    <script>location.replace("${url}");</script>
  </head>
  <body>
    <p>Redirecting to <a href="${url}">${url}</a>...</p>
  </body>
</html>
`;

const redirects = {
  imprint: 'https://debother.com/impressum/',
  privacy: 'https://debother.com/datenschutz/',
  license: 'https://github.com/debother/LineUp/blob/main/LICENSE',
  legal: 'https://debother.com/datenschutz/',
};

for (const [route, target] of Object.entries(redirects)) {
  fs.mkdirSync(`dist/${route}`, { recursive: true });
  fs.writeFileSync(`dist/${route}/index.html`, template(target), 'utf8');
}

fs.writeFileSync('dist/404.html', template('https://debother.com/datenschutz/'), 'utf8');
console.log('Legacy compatibility redirects generated successfully.');