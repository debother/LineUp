import React, { useEffect } from 'react';

interface LegalPageProps {
  onNavigateHome: () => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ onNavigateHome }) => {
  useEffect(() => {
    const hash = window.location.hash;
    const path = window.location.pathname.toLowerCase();

    let targetId = '';
    if (hash) {
      targetId = hash.replace('#', '');
    } else if (path.includes('/imprint')) {
      targetId = 'imprint';
    } else if (path.includes('/privacy')) {
      targetId = 'privacy';
    } else if (path.includes('/license')) {
      targetId = 'license';
    }

    if (targetId) {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, []);

  return (
    <div className="legal-shell">
      <header className="legal-header">
        <a
          href="/"
          className="wordmark"
          onClick={e => {
            e.preventDefault();
            onNavigateHome();
          }}
        >
          Line<span>Up</span>
        </a>
        <a
          href="/"
          className="back-link"
          onClick={e => {
            e.preventDefault();
            onNavigateHome();
          }}
        >
          ← Back to LineUp
        </a>
      </header>

      <main className="legal-content" id="main">
        <p className="legal-section-tag">Legal</p>
        <h1 className="legal-title">Legal Information</h1>

        <section id="imprint" className="legal-section" aria-labelledby="imprint-heading">
          <h2 id="imprint-heading">Imprint</h2>
          <h3>Information pursuant to Section 5 DDG</h3>
          <address>
            Florian Hoffarth<br />
            Ringstr. 48<br />
            64807 Dieburg<br />
            Germany
          </address>

          <h3>Contact</h3>
          <p>
            Email:{' '}
            <a href="mailto:botherme@debother.com">botherme@debother.com</a>
          </p>
        </section>

        <section id="privacy" className="legal-section" aria-labelledby="privacy-heading">
          <h2 id="privacy-heading">Privacy</h2>
          <p>
            This privacy notice explains how LineUp handles data and respects your privacy.
          </p>

          <h3>Core Principle</h3>
          <p>
            <strong>Your list stays in your browser.</strong>
          </p>

          <h3>Application Behavior</h3>
          <ul>
            <li>
              <strong>Local processing:</strong> List contents entered into LineUp are processed
              strictly locally in your browser using JavaScript.
            </li>
            <li>
              <strong>No list transmission:</strong> LineUp does not upload, transmit, or store
              your entered text lists on any server.
            </li>
            <li>
              <strong>No accounts:</strong> LineUp does not require or provide user accounts or logins.
            </li>
            <li>
              <strong>No persistent list storage:</strong> LineUp does not intentionally persist list
              contents in localStorage, sessionStorage, IndexedDB, or cookies.
            </li>
            <li>
              <strong>No analytics:</strong> LineUp itself does not use analytics, tracking cookies,
              or marketing pixels.
            </li>
            <li>
              <strong>No third-party runtime assets:</strong> All fonts, styles, and scripts are
              bundled locally with no external CDN requests.
            </li>
          </ul>

          <h3>Hosting and Technical Connection Data</h3>
          <p>
            LineUp is delivered as a static website via GitHub Pages. When you access the website,
            the hosting infrastructure necessarily receives standard technical request metadata
            (such as your IP address, browser user-agent, and HTTP request headers) required to
            deliver static files securely and reliably. LineUp does not transmit pasted list contents
            to GitHub.
          </p>

          <h3>Controller</h3>
          <address>
            Florian Hoffarth<br />
            Ringstr. 48<br />
            64807 Dieburg<br />
            Germany<br />
            Email: <a href="mailto:botherme@debother.com">botherme@debother.com</a>
          </address>

          <h3>Your Rights</h3>
          <p>
            Subject to statutory requirements under the GDPR, you have the right of access (Art. 15 GDPR),
            rectification (Art. 16 GDPR), erasure (Art. 17 GDPR), restriction of processing (Art. 18 GDPR),
            and objection (Art. 21 GDPR). Requests may be sent to{' '}
            <a href="mailto:botherme@debother.com">botherme@debother.com</a>.
          </p>
          <p>
            You also have the right to lodge a complaint with a competent data protection supervisory
            authority (Art. 77 GDPR), including the Hessian Commissioner for Data Protection and Freedom
            of Information (Der Hessische Beauftragte für Datenschutz und Informationsfreiheit, Wiesbaden, Germany).
          </p>
        </section>

        <section id="license" className="legal-section" aria-labelledby="license-heading">
          <h2 id="license-heading">License</h2>
          <p>LineUp is distributed under the terms of the MIT License.</p>
          <pre className="legal-license-pre">{`MIT License

Copyright (c) 2026 Florian Hoffarth

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`}</pre>
        </section>
      </main>

      <footer className="app-footer">
        <div className="footer-left">
          <span>Debother</span>
          <span>·</span>
          <span>LineUp v0.1</span>
        </div>
        <nav className="footer-nav" aria-label="Footer legal links">
          <a
            href="/legal/"
            onClick={e => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Legal
          </a>
        </nav>
      </footer>
    </div>
  );
};