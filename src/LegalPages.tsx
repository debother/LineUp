import React from 'react';

interface LegalLayoutProps {
  title: string;
  section: string;
  onNavigateHome: () => void;
  children: React.ReactNode;
}

export const LegalLayout: React.FC<LegalLayoutProps> = ({
  title,
  section,
  onNavigateHome,
  children,
}) => {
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
        <p className="legal-section-tag">{section}</p>
        <h1 className="legal-title">{title}</h1>
        {children}
      </main>

      <footer className="app-footer">
        <div className="footer-left">
          <span>Debother</span>
          <span>·</span>
          <span>LineUp v0.1</span>
        </div>
        <nav className="footer-nav" aria-label="Footer legal links">
          <a
            href="/imprint/"
            onClick={e => {
              e.preventDefault();
              window.history.pushState(null, '', '/imprint/');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
          >
            Imprint
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/privacy/"
            onClick={e => {
              e.preventDefault();
              window.history.pushState(null, '', '/privacy/');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
          >
            Privacy
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/license/"
            onClick={e => {
              e.preventDefault();
              window.history.pushState(null, '', '/license/');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
          >
            License
          </a>
        </nav>
      </footer>
    </div>
  );
};

export const ImprintPage: React.FC<{ onNavigateHome: () => void }> = ({ onNavigateHome }) => {
  return (
    <LegalLayout title="Imprint" section="Legal" onNavigateHome={onNavigateHome}>
      <p>
        This page is provided as an English convenience translation of the German
        version. The German version is authoritative and prevails in case of discrepancies.
      </p>

      <h2>Information pursuant to Section 5 DDG</h2>
      <address>
        Florian Hoffarth<br />
        Ringstr. 48<br />
        64807 Dieburg<br />
        Germany
      </address>

      <h2>Contact</h2>
      <p>
        Email:{' '}
        <a href="mailto:botherme@debother.com">botherme@debother.com</a>
      </p>
    </LegalLayout>
  );
};

export const PrivacyPage: React.FC<{ onNavigateHome: () => void }> = ({ onNavigateHome }) => {
  return (
    <LegalLayout title="Privacy" section="Legal" onNavigateHome={onNavigateHome}>
      <p>
        This privacy notice explains how LineUp handles data and respects your privacy.
      </p>

      <h2>Core Principle</h2>
      <p>
        <strong>Your list stays in your browser.</strong>
      </p>

      <h2>Application Behavior</h2>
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
          or marketing pixels for its core functionality.
        </li>
        <li>
          <strong>No third-party runtime assets:</strong> All fonts, styles, and scripts are
          bundled locally with no external CDN requests.
        </li>
      </ul>

      <h2>Hosting & Technical Connection Data</h2>
      <p>
        When you access LineUp in your web browser, the hosting server infrastructure
        delivering the website automatically receives standard technical request metadata
        (such as your IP address, browser user-agent, and HTTP request headers) necessary
        to deliver the static files securely and reliably.
      </p>

      <h2>Controller</h2>
      <address>
        Florian Hoffarth<br />
        Ringstr. 48<br />
        64807 Dieburg<br />
        Germany<br />
        Email: <a href="mailto:botherme@debother.com">botherme@debother.com</a>
      </address>

      <h2>Your Rights</h2>
      <p>
        Subject to statutory requirements under the GDPR, you have the right of access (Art. 15 GDPR),
        rectification (Art. 16 GDPR), erasure (Art. 17 GDPR), restriction of processing (Art. 18 GDPR),
        and objection (Art. 21 GDPR). Requests may be sent to{' '}
        <a href="mailto:botherme@debother.com">botherme@debother.com</a>.
      </p>
      <p>
        You also have the right to lodge a complaint with a data protection supervisory authority
        (Art. 77 GDPR), including the Hessian Commissioner for Data Protection and Freedom of
        Information (Der Hessische Beauftragte für Datenschutz und Informationsfreiheit, Wiesbaden, Germany).
      </p>
    </LegalLayout>
  );
};

export const LicensePage: React.FC<{ onNavigateHome: () => void }> = ({ onNavigateHome }) => {
  return (
    <LegalLayout title="License" section="Legal" onNavigateHome={onNavigateHome}>
      <p>
        LineUp is distributed under the terms of the MIT License.
      </p>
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
    </LegalLayout>
  );
};