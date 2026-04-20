import { useEffect, useState } from 'react';
import Scene from './components/Scene';
import { ArrowRight, Beaker, Cpu, Monitor, Plug, Box, Layers, Printer, Scissors, Settings, Zap, Repeat, Package, LayoutTemplate, MapPin, Phone, Mail, Globe } from 'lucide-react';
import './index.css';

const services = [
  { title: "Research & Development", icon: Beaker },
  { title: "Robotics & IoT Projects", icon: Cpu },
  { title: "Electronics & Hardware", icon: Monitor },
  { title: "Arduino Projects", icon: Plug },
  { title: "Components & Prototyping", icon: Layers },
  { title: "3D Designing", icon: Box },
  { title: "3D Printing", icon: Printer },
  { title: "Laser Cutting", icon: Scissors },
  { title: "PCB Designing", icon: Settings },
  { title: "PCB Printing", icon: LayoutTemplate },
  { title: "Soldering", icon: Zap },
  { title: "Reverse Engineering", icon: Repeat },
  { title: "Packaging Designing", icon: Package },
  { title: "Web Designing", icon: Globe }
];

function App() {
  const [scrollY, setScrollY] = useState(0);

  const handleServiceClick = (serviceName: string) => {
    const message = encodeURIComponent(`hey i want know more about ${serviceName}`);
    window.open(`https://wa.me/918318988670?text=${message}`, '_blank');
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="hero-container">
      {/* 3D Canvas Background */}
      <div className="canvas-container">
        <Scene scrollY={scrollY} />
      </div>

      {/* HTML Overlay */}
      <div className="overlay-content">
        {/* Hero Section */}
        <section className="hero-section">
          <div className="branding">Bringing Ideas to Life in 3D</div>
          <h1 className="hero-title">
            <span>3D Printing &</span>
            <span>Project Wala</span>
          </h1>
          <p className="hero-subtitle">
            Pioneering the future of prototyping and hardware engineering. We specialize in transforming concepts into tangible, precision-engineered realities.
          </p>
          <button className="cta-button">
            Initialize Sequence <ArrowRight size={20} />
          </button>

          <div className="scroll-indicator">
            <div className="mouse"></div>
            Scroll to explore
          </div>
        </section>

        {/* Services Section */}
        <section className="services-section">
          <div className="section-header">
            <div className="section-badge">OUR SERVICES</div>
            <h2 className="hero-title" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>Core Capabilities</h2>
          </div>

          <div className="services-grid">
            {services.map((service, index) => (
              <div 
                key={index} 
                className="service-card glass-panel"
                onClick={() => handleServiceClick(service.title)}
                style={{ cursor: 'pointer' }}
              >
                <service.icon className="service-icon" size={24} />
                <h3 className="service-title">{service.title}</h3>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Footer */}
        <footer className="footer-section">
          <div className="contact-card glass-panel">
            <div className="contact-item">
              <MapPin className="contact-icon" size={28} />
              <div className="contact-text">
                <h4>Address</h4>
                <p>77 S/S Barra-7 Kanpur Nagar<br /><span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Near By Mukteshwara Dham Mandir</span><br /><span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>Pincode 208027</span></p>
              </div>
            </div>

            <div className="contact-item">
              <Phone className="contact-icon" size={28} />
              <div className="contact-text">
                <h4>Contact Us</h4>
                <p>8318988670<br />9453941617</p>
              </div>
            </div>

            <div className="contact-item">
              <Globe className="contact-icon" size={28} />
              <div className="contact-text">
                <h4>Website</h4>
                <p><a href="https://www.ogdeck.com" target="_blank" rel="noreferrer">www.ogdeck.com</a></p>
              </div>
            </div>

            <div className="contact-item">
              <Mail className="contact-icon" size={28} />
              <div className="contact-text">
                <h4>Email</h4>
                <p><a href="mailto:theogdeck@gmail.com">theogdeck@gmail.com</a></p>
              </div>
            </div>
          </div>

          <div className="footer-tagline">
            INNOVATION • QUALITY • PRECISION
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
