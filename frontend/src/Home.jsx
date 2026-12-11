
import './App.css';
import {
  MapPin,
  ShieldCheck,
  ClipboardList,
  ArrowRight,
  Menu,
  CheckCircle2,
  Clock3,
  Users,
  Building2
} from 'lucide-react';

function App() {
  return (
    <div className="app">
      <nav className="navbar">
        <a href="/" className="brand">
          <span className="brand-icon"><MapPin size={23} /></span>
          <span>Civic<span className="brand-highlight">Pulse</span></span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          <a href="/login" className="login-link">Login</a>
          <a href="/register" className="nav-button">Get Started <ArrowRight size={16} /></a>
        </div>

        <button className="mobile-menu" aria-label="Open menu">
          <Menu />
        </button>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="pulse-dot"></span>
              SMARTER CITIES START HERE
            </div>

            <h1>
              Make Your City<br />
              <span>Better, Together.</span>
            </h1>

            <p className="hero-description">
              Report civic issues, track their progress, and help build
              cleaner, safer and smarter communities. Your voice can
              make a difference.
            </p>

            <div className="hero-actions">
              <a href="/register" className="primary-button">
                Report an Issue <ArrowRight size={18} />
              </a>
              <a href="#features" className="secondary-button">
                Explore Features
              </a>
            </div>

            <div className="hero-trust">
              <ShieldCheck size={19} />
              <span>Transparent reporting. Accountable action.</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-card">
              <div className="visual-header">
                <div>
                  <span className="small-label">CIVIC OVERVIEW</span>
                  <h3>Community Activity</h3>
                </div>
                <span className="live-label">● LIVE</span>
              </div>

              <div className="visual-map">
                <div className="map-road road-one"></div>
                <div className="map-road road-two"></div>
                <div className="map-road road-three"></div>
                <div className="map-block block-one"></div>
                <div className="map-block block-two"></div>
                <div className="map-block block-three"></div>
                <div className="map-pin pin-one"><MapPin size={19} /></div>
                <div className="map-pin pin-two"><MapPin size={19} /></div>
                <div className="map-pin pin-three"><MapPin size={19} /></div>
                <div className="map-caption">
                  <MapPin size={14} /> Community issue locations
                </div>
              </div>

              <div className="activity-stats">
                <div className="activity-item">
                  <span className="stat-icon teal"><ClipboardList size={18} /></span>
                  <div><strong>Report</strong><small>Raise an issue</small></div>
                </div>
                <div className="activity-item">
                  <span className="stat-icon blue"><Clock3 size={18} /></span>
                  <div><strong>Track</strong><small>Follow progress</small></div>
                </div>
                <div className="activity-item">
                  <span className="stat-icon green"><CheckCircle2 size={18} /></span>
                  <div><strong>Resolve</strong><small>See the impact</small></div>
                </div>
              </div>
            </div>

            <div className="floating-card">
              <span className="floating-icon"><CheckCircle2 size={21} /></span>
              <div>
                <strong>Every report matters</strong>
                <small>Be part of the change</small>
              </div>
            </div>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span className="section-label">HOW CIVICPULSE WORKS</span>
            <h2>Small Actions. <span>Big Impact.</span></h2>
            <p>A simple way for citizens and local authorities to work together.</p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-icon teal"><MapPin /></div>
              <h3>Report Issues</h3>
              <p>Report potholes, garbage, broken streetlights and other civic problems in your area.</p>
            </article>

            <article className="feature-card">
              <div className="feature-icon blue"><ClipboardList /></div>
              <h3>Track Progress</h3>
              <p>Follow your complaint from submission to assignment and resolution.</p>
            </article>

            <article className="feature-card">
              <div className="feature-icon green"><Users /></div>
              <h3>Community Driven</h3>
              <p>Connect citizens, municipal administrators and field workers in one platform.</p>
            </article>

            <article className="feature-card">
              <div className="feature-icon purple"><Building2 /></div>
              <h3>Better Governance</h3>
              <p>Help authorities prioritize issues and improve public infrastructure.</p>
            </article>
          </div>
        </section>

        <section className="bottom-cta" id="about">
          <div>
            <span className="section-label">YOUR CITY. YOUR VOICE.</span>
            <h2>Let's make our communities better.</h2>
            <p>Start by reporting an issue that needs attention.</p>
          </div>
          <a href="/register" className="primary-button">
            Join CivicPulse <ArrowRight size={18} />
          </a>
        </section>
      </main>

      <footer className="footer">
        <a href="/" className="brand">
          <span className="brand-icon"><MapPin size={20} /></span>
          <span>Civic<span className="brand-highlight">Pulse</span></span>
        </a>
        <p>Report it. Track it. Resolve it.</p>
        <span>© 2026 CivicPulse. Building better communities.</span>
      </footer>
    </div>
  );
}

export default App;
