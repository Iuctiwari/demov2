'use client';

export default function AboutPage() {
  return (
    <>
      {/* ========== HERO ========== */}
      <div className="about-hero-wrap">
        <div className="about-hero">
          <div className="hero-copy">
            <p className="kicker">About Us</p>
            <h1>About <span>Megatex</span></h1>
            <p className="lede">Megatex Protective Fabrics Pvt. Ltd. is a trusted manufacturer of high-performance protective fabrics, packaging solutions, and industrial materials serving global markets with quality, innovation, and customer satisfaction.</p>
            <div className="hero-btns">
              <a href="/contact" className="btn-primary">Get a Quote</a>
              <a href="/products" className="btn-outline">Explore Products</a>
            </div>
          </div>
          <div className="hero-art">
            <div className="dot-field"></div>
            <div className="hero-main-photo">
              <div className="img-placeholder">Manufacturing Facility</div>
            </div>
            <div className="hero-circle-1">
              <div className="img-placeholder">FIBC</div>
            </div>
            <div className="hero-circle-2">
              <div className="img-placeholder">Pond</div>
            </div>
            <div className="hero-rect">
              <div className="img-placeholder">Rolls</div>
            </div>
          </div>
        </div>
      </div>

      {/* ========== STATS ========== */}
      <div className="stats-band">
        <div className="stats-grid">
          {/* Employees */}
          <div className="stat-card">
            <div className="stat-icon" style={{color:'#6d28d9'}}>
              <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
            </div>
            <div className="stat-divider"></div>
            <div>
              <p className="stat-val" style={{color:'#6d28d9'}}>75+</p>
              <p className="stat-label">Employees</p>
            </div>
          </div>
          {/* Capacity */}
          <div className="stat-card">
            <div className="stat-icon" style={{color:'#078a28'}}>
              <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
            </div>
            <div className="stat-divider"></div>
            <div>
              <p className="stat-val" style={{color:'#078a28'}}>550T+</p>
              <p className="stat-label">Monthly Capacity</p>
            </div>
          </div>
          {/* Countries */}
          <div className="stat-card">
            <div className="stat-icon" style={{color:'#f97316'}}>
              <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
            </div>
            <div className="stat-divider"></div>
            <div>
              <p className="stat-val" style={{color:'#f97316'}}>25+</p>
              <p className="stat-label">Countries</p>
            </div>
          </div>
          {/* ISO */}
          <div className="stat-card">
            <div className="stat-icon" style={{color:'#0b55ff'}}>
              <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
            </div>
            <div className="stat-divider"></div>
            <div>
              <p className="stat-val" style={{color:'#0b55ff',fontSize:'16px',letterSpacing:'-.01em'}}>ISO 9001:2015</p>
              <p className="stat-label">Certified</p>
            </div>
          </div>
          {/* Experience */}
          <div className="stat-card">
            <div className="stat-icon" style={{color:'#f43f73'}}>
              <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>
            </div>
            <div className="stat-divider"></div>
            <div>
              <p className="stat-val" style={{color:'#f43f73'}}>30+</p>
              <p className="stat-label">Years of Experience</p>
            </div>
          </div>
        </div>
      </div>

      {/* ========== OUR STORY ========== */}
      <div className="story-section">
        <div className="story-inner">
          <div className="story-copy">
            <p className="kicker">Our Story</p>
            <h2 className="section-title">Three decades of trust in protective fabrics</h2>
            <p><strong>Megatex Protective Fabrics Pvt. Ltd.</strong> (formerly known as Megatex Packaging Industries) was established in 2009 with a clear vision — to deliver reliable, high-quality packaging, waterproofing, and protective fabric solutions across diverse industries.</p>
            <p>Backed by over three decades of industry experience, Megatex has grown into one of India's trusted manufacturers of <strong>FIBC Bulk Bags, PVC Coated Tarpaulins, HDPE Pond Liners, Industrial Protective Covers</strong> and Commercial Packaging Solutions.</p>
            <p>We also specialise in innovative agricultural and eco-friendly solutions such as <strong>Fish Farming Tanks, PVC Jivamixt Compost Maker Tubes, HDPE Vermi Beds</strong> and <strong>HDPE Acolla Cultivation Beds</strong>, designed to support modern farming practices and sustainable growth.</p>
            <p>The company was formed by <strong>Mr. Padmakar Todkar</strong>, whose vision, dedication, and entrepreneurial leadership transformed a small manufacturing unit into a well-recognised and reputed brand in the protective fabrics industry.</p>
            <p>Our journey began in <strong>Pune, Maharashtra</strong>, inspired by the need for waterproofing solutions during unpredictable monsoon seasons. At Megatex, we focus on <strong>innovation, quality, and customer satisfaction</strong>. Our commitment to <strong>timely deliveries, competitive pricing</strong>, and customised solutions has made us a preferred partner for clients nationwide.</p>
          </div>
          <div className="story-images">
            <div className="story-img-main">
              <div className="img-placeholder">Factory Floor — Fabric Rolls</div>
            </div>
            <div className="story-img-sm">
              <div className="img-placeholder">Building Exterior</div>
            </div>
            <div className="story-img-sm">
              <div className="img-placeholder">Machinery Detail</div>
            </div>
          </div>
        </div>
      </div>



      {/* ========== COMPANY SNAPSHOT ========== */}
      <div className="snapshot-section">
        <div className="snapshot-inner">
          <div className="snapshot-header">
            <p className="kicker" style={{display:'block',textAlign:'center',paddingBottom:'16px'}}>Company Snapshot</p>
            <h2 className="section-title">A professionally managed organization</h2>
            <p className="section-sub" style={{margin:'0 auto',textAlign:'center'}}>Megatex Protective Fabrics Private Limited is committed to delivering high-quality protective fabric and packaging solutions across India and global markets.</p>
          </div>

          <div className="snapshot-grid">
            {/* Corporate Information */}
            <div className="snap-card">
              <div className="snap-card-title">
                <svg fill="none" stroke="#2249B8" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                Corporate Information
              </div>
              <div className="snap-row"><span className="snap-row-label">Legal Name</span><span className="snap-row-val">Megatex Protective Fabrics Private Limited</span></div>
              <div className="snap-row"><span className="snap-row-label">Ownership Type</span><span className="snap-row-val">Private Limited Company</span></div>
              <div className="snap-row"><span className="snap-row-label">Legal Status</span><span className="snap-row-val">Private Company, Limited by Shares</span></div>
              <div className="snap-row"><span className="snap-row-label">Nature of Business</span><span className="snap-row-val">Manufacturer, Supplier, Trader &amp; Exporter</span></div>
              <div className="snap-row"><span className="snap-row-label">Date of Incorporation</span><span className="snap-row-val">20 December 2022</span></div>
              <div className="snap-row"><span className="snap-row-label">CIN</span><span className="snap-row-val" style={{fontSize:'12.5px'}}>U17100PN2022PTC217199</span></div>
            </div>

            {/* Business Highlights */}
            <div className="snap-card">
              <div className="snap-card-title">
                <svg fill="none" stroke="#09831e" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                Business Highlights
              </div>
              <div className="biz-highlights">
                <div className="biz-hl">
                  <svg fill="none" stroke="#6d28d9" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                  <div>
                    <div className="biz-hl-val">75–100</div>
                    <div className="biz-hl-label">Employee Strength</div>
                  </div>
                </div>
                <div className="biz-hl">
                  <svg fill="none" stroke="#078a28" strokeWidth="2.2" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
                  <div>
                    <div className="biz-hl-val">~550 Tonnes</div>
                    <div className="biz-hl-label">Monthly Production</div>
                  </div>
                </div>
                <div className="biz-hl">
                  <svg fill="none" stroke="#f97316" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16"/><path d="M1 21h22"/></svg>
                  <div>
                    <div className="biz-hl-val">1</div>
                    <div className="biz-hl-label">Production Units</div>
                  </div>
                </div>
                <div className="biz-hl">
                  <svg fill="none" stroke="#0b55ff" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                  <div>
                    <div className="biz-hl-val">ISO 9001:2015</div>
                    <div className="biz-hl-label">Quality Certification</div>
                  </div>
                </div>
              </div>

              <div className="snap-blue-card" style={{marginTop:'18px'}}>
                <h4>
                  <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" style={{width:'16px',height:'16px'}}><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                  Registered Head Office
                </h4>
                <p>Ground Floor, G. No. 445, Sarswad, Indapur Akuj-Rasad Sarswad Road, Indapur – 413105, Pune, Maharashtra, India</p>
                <div style={{height:'10px'}}></div>
                <h4>
                  <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" style={{width:'16px',height:'16px'}}><path d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                  Corporate Sales Office
                </h4>
                <p>The Capitol, Office no. 126, First Floor, Pune Solapur Road, Hadapsar, Pune, Maharashtra 411013</p>
              </div>
            </div>
          </div>

          {/* Statutory + Financial */}
          <div className="snap-row-pair" style={{marginBottom:'24px'}}>
            <div className="snap-card">
              <div className="snap-card-title">
                <svg fill="none" stroke="#f97316" strokeWidth="2.2" viewBox="0 0 24 24" style={{width:'20px',height:'20px'}}><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                Statutory Details
              </div>
              <div className="snap-row"><span className="snap-row-label">PAN Number</span><span className="snap-row-val">AAQCM4898P</span></div>
              <div className="snap-row"><span className="snap-row-label">GST Number</span><span className="snap-row-val">27AAQCM4898P1Z9</span></div>
            </div>
            <div className="snap-card">
              <div className="snap-card-title">
                <svg fill="none" stroke="#09831e" strokeWidth="2.2" viewBox="0 0 24 24" style={{width:'20px',height:'20px'}}><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                Financial &amp; Banking
              </div>
              <div className="snap-row"><span className="snap-row-label">Bankers</span><span className="snap-row-val">HDFC &amp; ICICI</span></div>
              <div className="snap-row"><span className="snap-row-label">Authorised Capital</span><span className="snap-row-val">₹50,00,000</span></div>
              <div className="snap-row"><span className="snap-row-label">Paid-up Capital</span><span className="snap-row-val">₹30,00,000</span></div>
            </div>
          </div>

          {/* Evolution cards */}
          <div className="evol-grid">
            <div className="evol-card">
              <svg fill="none" stroke="#2249B8" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
              <h4>Our Evolution</h4>
              <p>Over the years, Megatex has combined technical expertise, innovation, and customer-centric values to achieve excellence in manufacturing durable, weather-resistant, and eco-friendly protective fabrics. From humble beginnings to modern industrial production, our growth reflects our continuous commitment to quality and performance.</p>
            </div>
            <div className="evol-card">
              <svg fill="none" stroke="#09831e" strokeWidth="2.2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
              <h4>Our Presence</h4>
              <p>Today, Megatex stands as a pioneer and leading manufacturer catering to diverse industries — including agriculture, aquaculture, logistics, construction, packaging and infrastructure. Our state-of-the-art manufacturing unit, advanced R&amp;D setup, and experienced workforce ensure every product meets global quality standards.</p>
            </div>
            <div className="evol-card">
              <svg fill="none" stroke="#f43f73" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
              <h4>Our Commitment</h4>
              <p>At Megatex, we believe in building lasting relationships based on trust, integrity, and innovation. We continue to expand our footprint across India and global markets, staying true to our mission.</p>
            </div>
          </div>
        </div>
      </div>

      {/* ========== OPERATIONS ========== */}
      <div className="ops-section">
        <div className="ops-inner">
          <p className="kicker">Nature of Business</p>
          <div className="ops-grid">
            <div className="ops-copy">
              <h2 className="section-title">Operations that span industries</h2>
              <div className="ops-bullet">
                <div className="ops-bullet-dot"></div>
                <div><strong>Core business:</strong> Manufacturer, Supplier, Trader &amp; Exporter of tarpaulin and related protective fabric products — including PVC coated tarpaulin, HDPE pond-liners, fish-farming tanks, vermi-compost bags, grow bags and FIBC jumbo bags.</div>
              </div>
              <div className="ops-bullet">
                <div className="ops-bullet-dot"></div>
                <div><strong>Industry segment:</strong> Textiles / coated fabrics / technical fabrics — NIC Code 171 (Spinning, weaving and finishing of textiles).</div>
              </div>
            </div>
            <div>
              <div className="products-grid">
                <div className="prod-chip">
                  <svg fill="none" stroke="#2249B8" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"/></svg>
                  Tarpaulins
                </div>
                <div className="prod-chip">
                  <svg fill="none" stroke="#f97316" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8"/></svg>
                  PVC Coated Fabric
                </div>
                <div className="prod-chip">
                  <svg fill="none" stroke="#09831e" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 13l2-2m0 0l7-7 7 7M5 11v10a1 1 0 001 1h4m4 0h4a1 1 0 001-1V11m-5 11V16h-4v5m9-5H5"/></svg>
                  Fish Farm Tanks
                </div>
                <div className="prod-chip">
                  <svg fill="none" stroke="#6d20df" strokeWidth="2" viewBox="0 0 24 24"><path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                  Pond Liners
                </div>
                <div className="prod-chip">
                  <svg fill="none" stroke="#12a31e" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 3C7 8 4 13 4 17a8 8 0 0016 0c0-4-3-9-8-14z"/></svg>
                  Vermi Compost Beds
                </div>
                <div className="prod-chip">
                  <svg fill="none" stroke="#f43f73" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
                  FIBC Jumbo Bags
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========== ENGINEERING EXCELLENCE ========== */}
      <div className="eng-section">
        <div className="eng-inner">
          <div className="eng-header">
            <p className="kicker" style={{display:'block',textAlign:'center',paddingBottom:'16px'}}>Quality, Technology &amp; Market Presence</p>
            <h2 className="section-title">Built on engineering excellence</h2>
          </div>

          <div className="eng-grid">
            <div className="eng-card">
              <svg fill="none" stroke="#2249B8" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
              <h4>Quality Certification</h4>
              <p>ISO 9001:2015 certified manufacturing operations ensuring consistent quality.</p>
            </div>
            <div className="eng-card">
              <svg fill="none" stroke="#09831e" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>
              <h4>R&amp;D &amp; Infrastructure</h4>
              <p>Ultra-modern R&amp;D wing and state-of-the-art manufacturing facility.</p>
            </div>
            <div className="eng-card">
              <svg fill="none" stroke="#f97316" strokeWidth="2.2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
              <h4>Export Markets</h4>
              <p>Active export presence in 25+ countries worldwide with strong global partnerships.</p>
            </div>
            <div className="eng-card">
              <svg fill="none" stroke="#6d20df" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/></svg>
              <h4>Product Features</h4>
              <p>Waterproof, weather-resistant, puncture-resistant, UV-stable coated fabrics for industrial, agricultural and aquaculture applications.</p>
            </div>
          </div>

          {/* Strategic Focus + Strengths + Considerations */}
          <div className="sfc-grid">
            {/* Strategic Focus */}
            <div className="sfc-card">
              <div className="sfc-kicker" style={{color:'#2249B8'}}>
                <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                Strategic Focus &amp; Values
              </div>
              <h4>Mission:</h4>
              <p>To build and sustain a high-quality organisation with the customer as our primary focus.</p>
              <h4>Core Values:</h4>
              <div className="values-chips" style={{marginBottom:'12px'}}>
                <span className="chip">Team-work</span>
                <span className="chip">Responsibility</span>
                <span className="chip">Integrity</span>
                <span className="chip">Passion</span>
              </div>
              <h4>Sustainability:</h4>
              <p style={{marginTop:'6px'}}>Eco-friendly product series including recycled yarn fabrics and energy-saving practices.</p>
            </div>

            {/* Strengths */}
            <div className="sfc-card strengths">
              <div className="sfc-kicker" style={{color:'#09831e'}}>
                <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                Strengths
              </div>
              <div className="sfc-item"><div className="sfc-dot green"></div><div>Niche specialisation in high-performance coated fabrics for agri, aquaculture and industrial sectors.</div></div>
              <div className="sfc-item"><div className="sfc-dot green"></div><div>Combination of manufacturing plus R&amp;D positioning.</div></div>
              <div className="sfc-item"><div className="sfc-dot green"></div><div>Export orientation gives potential for global growth.</div></div>
            </div>

            {/* Considerations */}
            <div className="sfc-card considerations">
              <div className="sfc-kicker" style={{color:'#f97316'}}>
                <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                Considerations
              </div>
              <div className="sfc-item"><div className="sfc-dot orange"></div><div>Registered relatively recently (Dec 2022) — current entity new while referencing 2 decades of industry experience.</div></div>
              <div className="sfc-item"><div className="sfc-dot orange"></div><div>Turnover and capitalisation levels are modest; further diligence advisable for large-scale partnerships.</div></div>
              <div className="sfc-item"><div className="sfc-dot orange"></div><div>Verification recommended for certifications, export credentials and production claims.</div></div>
            </div>
          </div>
        </div>
      </div>

      {/* ========== VISION & MISSION ========== */}
      <div className="vimis-section">
        <div className="vimis-inner">
          <div className="vimis-grid">
            {/* Vision */}
            <div className="vision-card">
              <div className="vc-head">
                <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                <h3>Our Vision</h3>
              </div>
              <p className="vc-lead">To become a leading provider of innovative and sustainable protective fabric and packaging solutions in India and beyond.</p>
              <ul className="vc-points">
                <li>To be recognised as the most preferred brand by delivering quality products and services at the best price.</li>
                <li>To attain and maintain leadership status in our chosen field of manufacturing tarpaulins and allied products.</li>
                <li>To continuously work towards improving our processes, products and people — all aimed towards one goal: total customer satisfaction.</li>
                <li>To build trust where people can come and discover anything that can protect their material from rain and sun.</li>
                <li>We are in business to manufacture great products. We are constantly focusing on innovating to create new products and improve existing ones, leveraging new technologies to improve product quality and reduce cost.</li>
              </ul>
            </div>

            {/* Mission */}
            <div className="mission-card">
              <div className="mc-head">
                <svg fill="none" stroke="#e53e6a" strokeWidth="2.2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                <h3>Our Mission</h3>
              </div>
              <p>To deliver high-performance, cost-effective, and durable products that consistently exceed customer expectations.</p>
            </div>
          </div>
        </div>
      </div>

      {/* ========== BANK PARTNERS ========== */}
      <div className="banks-section">
        <div className="banks-inner">
          <p className="kicker" style={{display:'block',paddingBottom:'14px'}}>Bank Partners</p>
          <h2 className="section-title">Trusted by leading banks</h2>
          <div className="banks-logos">
            <div className="bank-logo-card hdfc">
              <svg viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="8" fill="#004C8F"/><text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle" fill="white" fontFamily="Poppins,sans-serif" fontWeight="550" fontSize="11">HDFC</text></svg>
              <span>HDFC BANK</span>
            </div>
            <div className="bank-logo-card icici">
              <svg viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="8" fill="#B02A30"/><text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle" fill="white" fontFamily="Poppins,sans-serif" fontWeight="550" fontSize="10">ICICI</text></svg>
              <span>ICICI Bank</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========== INFRASTRUCTURE ========== */}
      <div className="infra-section">
        <div className="infra-inner">
          <div className="infra-header">
            <p className="kicker" style={{display:'block',textAlign:'center',paddingBottom:'16px'}}>Our Infrastructure</p>
            <h2 className="section-title">Built for scale, engineered for quality</h2>
          </div>
          <div className="infra-grid">
            <div className="infra-card">
              <div className="infra-img">
                <div className="img-placeholder">Manufacturing Facility — Sarwad, Indapur</div>
              </div>
              <div className="infra-text">
                <h4>Manufacturing Facility</h4>
                <p>State-of-the-art production unit at Sarwad, Indapur — engineered for high-volume, consistent output.</p>
              </div>
            </div>
            <div className="infra-card">
              <div className="infra-img">
                <div className="img-placeholder">Modern Circular Loom Machinery</div>
              </div>
              <div className="infra-text">
                <h4>Modern Machinery</h4>
                <p>Advanced circular loom and coating lines that ensure precision, durability and superior fabric quality.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Styles */}
      <style jsx>{`
        :root {
          --blue: #2249B8;
          --blue-dark: #0b34a0;
          --blue-light: #3b6ef5;
          --green: #09831e;
          --orange: #ff7b00;
          --purple: #6d20df;
          --pink: #f43f73;
          --text: #0f172a;
          --muted: #64748b;
          --border: #e7edf7;
          --bg: #f8faff;
        }

        /* ── SECTION COMMON ── */
        .section { padding: 60px 28px; max-width: 1320px; margin: 0 auto; }
        .section-full { padding: 60px 28px; }
        .section-full > .inner { max-width: 1320px; margin: 0 auto; }

        .kicker {
          position: relative;
          display: inline-block;
          color: var(--blue);
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          margin-bottom: 22px;
          padding-bottom: 14px;
        }
        .kicker::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0;
          width: 55px; height: 3px;
          border-radius: 99px;
          background: var(--blue);
        }

        .section-title {
          font-size: clamp(1.7rem, 3vw, 2.5rem);
          font-weight: 550;
          letter-spacing: -0.03em;
          line-height: 1.15;
          color: var(--text);
          margin-bottom: 10px;
        }
        .section-title span { color: var(--blue); }
        .section-sub {
          color: var(--muted);
          font-size: 15px;
          line-height: 1.75;
          max-width: 60ch;
        }

        /* ── HERO ── */
        .about-hero-wrap {
          background:
            radial-gradient(circle at 70% 10%, rgba(82,150,255,0.14), transparent 30%),
            linear-gradient(180deg, #ffffff 0%, #f4f9ff 60%, #ffffff 100%);
          padding: 40px 28px 0;
          overflow: hidden;
        }
        .about-hero {
          max-width: 1320px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          align-items: center;
          min-height: 340px;
        }
        .hero-copy { position: relative; z-index: 3; }
        .hero-copy h1 {
          font-size: clamp(2rem, 3.5vw, 3.2rem);
          font-weight: 550;
          letter-spacing: -0.04em;
          line-height: 1.12;
          margin-bottom: 18px;
        }
        .hero-copy h1 span { color: var(--blue); }
        .hero-copy p.lede {
          color: var(--muted);
          font-size: 15px;
          line-height: 1.8;
          max-width: 52ch;
          margin-bottom: 28px;
        }
        .hero-btns { display: flex; gap: 12px; flex-wrap: wrap; }
        .btn-primary {
          background: var(--blue);
          color: #fff;
          border: none;
          border-radius: 9px;
          padding: 11px 24px;
          font-size: 13.5px;
          font-weight: 700;
          font-family: 'Poppins', sans-serif;
          cursor: pointer;
          text-decoration: none;
          transition: background .2s, transform .15s;
        }
        .btn-primary:hover { background: var(--blue-dark); transform: translateY(-1px); }
        .btn-outline {
          background: transparent;
          color: var(--blue);
          border: 2px solid var(--blue);
          border-radius: 9px;
          padding: 9px 22px;
          font-size: 13.5px;
          font-weight: 700;
          font-family: 'Poppins', sans-serif;
          cursor: pointer;
          text-decoration: none;
          transition: all .2s;
        }
        .btn-outline:hover { background: var(--blue); color: #fff; }

        .hero-art {
          position: relative;
          height: 370px;
        }
        .hero-main-photo {
          position: absolute;
          top: -10px; right: 60px;
          width: 680px; height: 300px;
          background: #dbeafe;
          border-radius: 0 0 170px 170px;
          border: 6px solid #fff;
          box-shadow: 0 18px 40px rgba(18,78,170,0.18);
          overflow: hidden;
          transform: rotate(-1deg);
        }
        .hero-main-photo img { width: 100%; height: 100%; object-fit: cover; }
        .hero-circle-1 {
          position: absolute;
          top: 75px; right: 130px;
          width: 175px; height: 175px;
          border-radius: 50%;
          border: 6px solid #fff;
          box-shadow: 0 12px 28px rgba(15,23,42,0.2);
          overflow: hidden;
          background: #e0f2fe;
          z-index: 4;
          animation: floatAlt 4s ease-in-out infinite alternate;
        }
        .hero-circle-2 {
          position: absolute;
          right: 275px; bottom: 10px;
          width: 140px; height: 140px;
          border-radius: 50%;
          border: 6px solid #fff;
          box-shadow: 0 12px 28px rgba(15,23,42,0.2);
          overflow: hidden;
          background: #e0f2fe;
          z-index: 5;
          animation: floatAlt 3.5s ease-in-out infinite alternate-reverse;
        }
        .hero-rect {
          position: absolute;
          right: -14px; bottom: -14px;
          width: 290px; height: 176px;
          border-radius: 50% 0 0 50%;
          border: 6px solid #fff;
          box-shadow: 0 12px 28px rgba(15,23,42,0.14);
          overflow: hidden;
          background: #e0f2fe;
          z-index: 2;
          animation: floatAlt 5s ease-in-out infinite alternate;
        }
        .hero-circle-1 img,
        .hero-circle-2 img,
        .hero-rect img { width:100%; height:100%; object-fit:cover; }
        .dot-field {
          position: absolute;
          left: 0; top: 0;
          width: 200px; height: 160px;
          opacity: 0.5;
          background-image: radial-gradient(#2d7cff 2px, transparent 2.5px);
          background-size: 16px 16px;
          mask-image: radial-gradient(circle at 80% 20%, #000 0 50%, transparent 75%);
          pointer-events: none;
        }
        @keyframes floatAlt {
          from { transform: translateY(0px); }
          to   { transform: translateY(-10px); }
        }

        /* ── STATS ── */
        .stats-band {
          background: #fff;
          padding: 20px 28px 30px;
        }
        .stats-grid {
          max-width: 1320px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 16px;
        }
        .stat-card {
          display: grid;
          grid-template-columns: 40px 1px 1fr;
          column-gap: 14px;
          align-items: center;
          padding: 18px 16px;
          border: 1px solid var(--border);
          border-radius: 14px;
          background: #fff;
          box-shadow: 0 5px 16px rgba(15,23,42,0.08);
          transition: transform .2s, box-shadow .2s;
        }
        .stat-card:hover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(15,23,42,0.13); }
        .stat-icon svg { width: 36px; height: 36px; }
        .stat-divider { height: 50px; background: #d4dceb; width: 1px; }
        .stat-val {
          font-size: clamp(1.2rem, 1.8vw, 1.75rem);
          font-weight: 550;
          letter-spacing: -0.04em;
          line-height: 1;
          margin-bottom: 4px;
        }
        .stat-label {
          font-size: 12.5px;
          font-weight: 700;
          color: var(--text);
          line-height: 1.3;
        }

        /* ── OUR STORY ── */
        .story-section {
          padding: 64px 28px;
          background: #fff;
        }
        .story-inner {
          max-width: 1320px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 56px;
          align-items: start;
        }
        .story-copy .section-title { margin-bottom: 18px; }
        .story-copy p {
          color: var(--muted);
          font-size: 14.5px;
          line-height: 1.85;
          margin-bottom: 14px;
        }
        .story-copy p strong { color: var(--text); font-weight: 550; }
        .story-images {
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-template-rows: auto auto;
          gap: 14px;
        }
        .story-img-main {
          grid-column: 1 / -1;
          height: 230px;
          border-radius: 14px;
          overflow: hidden;
          background: #dbeafe;
          box-shadow: 0 10px 24px rgba(15,23,42,0.1);
        }
        .story-img-sm {
          height: 155px;
          border-radius: 12px;
          overflow: hidden;
          background: #dbeafe;
          box-shadow: 0 6px 16px rgba(15,23,42,0.08);
        }
        .story-img-main img, .story-img-sm img {
          width: 100%; height: 100%; object-fit: cover;
        }

        /* ── WHO WE ARE CARDS ── */
        .cards-section {
          background: var(--bg);
          padding: 64px 28px;
        }
        .cards-inner { max-width: 1320px; margin: 0 auto; }
        .cards-header { text-align: center; margin-bottom: 40px; }
        .cards-header .section-sub { margin: 0 auto; }
        .cards-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 22px;
        }
        .info-card {
          background: #fff;
          border: 1.5px solid var(--border);
          border-radius: 16px;
          padding: 26px 24px;
          box-shadow: 0 6px 18px rgba(15,23,42,0.06);
          transition: transform .2s, box-shadow .2s;
        }
        .info-card:hover { transform: translateY(-4px); box-shadow: 0 14px 32px rgba(15,23,42,0.1); }
        .card-head {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 14px;
        }
        .card-icon-wrap {
          width: 52px; height: 52px;
          border-radius: 999px;
          display: flex; align-items: center; justify-content: center;
          color: #fff;
          flex-shrink: 0;
          box-shadow: 0 8px 18px rgba(15,23,42,0.12);
        }
        .card-icon-wrap svg { width: 24px; height: 24px; }
        .card-title-block h3 {
          font-size: 16.5px;
          font-weight: 550;
          letter-spacing: -0.02em;
          margin-bottom: 6px;
          line-height: 1.2;
        }
        .card-line {
          display: block;
          width: 44px; height: 3px;
          border-radius: 99px;
        }
        .card-body {
          color: var(--muted);
          font-size: 14px;
          line-height: 1.8;
        }
        .card-list {
          list-style: none;
          display: grid;
          gap: 6px;
        }
        .card-list li {
          position: relative;
          padding-left: 18px;
          color: var(--muted);
          font-size: 14px;
          line-height: 1.8;
        }
        .card-list li::before {
          content: '';
          position: absolute;
          left: 0; top: .6em;
          width: 7px; height: 7px;
          border-radius: 50%;
          background: var(--dotColor, #ff7900);
        }

        /* ── COMPANY SNAPSHOT ── */
        .snapshot-section {
          padding: 64px 28px;
          background: #fff;
        }
        .snapshot-inner { max-width: 1320px; margin: 0 auto; }
        .snapshot-header { text-align: center; margin-bottom: 42px; }
        .snapshot-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          margin-bottom: 24px;
        }
        .snap-card {
          border: 1.5px solid var(--border);
          border-radius: 16px;
          padding: 28px 26px;
          background: #fff;
          box-shadow: 0 4px 14px rgba(15,23,42,0.05);
        }
        .snap-card-title {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 15.5px;
          font-weight: 700;
          color: var(--text);
          margin-bottom: 20px;
        }
        .snap-card-title svg { width: 20px; height: 20px; }
        .snap-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 12px;
          font-size: 13.5px;
        }
        .snap-row-label {
          color: var(--muted);
          min-width: 130px;
          font-size: 12.5px;
          font-weight: 550;
          text-transform: uppercase;
          letter-spacing: .5px;
          line-height: 1.5;
        }
        .snap-row-val {
          color: var(--text);
          font-weight: 550;
          font-size: 13.5px;
          line-height: 1.5;
        }
        .biz-highlights {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .biz-hl {
          background: var(--bg);
          border-radius: 10px;
          padding: 14px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .biz-hl svg { width: 22px; height: 22px; flex-shrink: 0; }
        .biz-hl-val {
          font-size: 17px;
          font-weight: 550;
          color: var(--text);
          line-height: 1;
          margin-bottom: 3px;
        }
        .biz-hl-label { font-size: 12px; color: var(--muted); font-weight: 550; }
        .snap-blue-card {
          background: linear-gradient(135deg, #1a3fae 0%, #2d6be8 100%);
          border-radius: 14px;
          padding: 20px 22px;
          color: #fff;
          margin-top: 16px;
        }
        .snap-blue-card h4 {
          font-size: 14px;
          font-weight: 700;
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .snap-blue-card p { font-size: 13px; line-height: 1.6; opacity: .9; }
        .snap-row-pair {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .snap-mini { border: 1.5px solid var(--border); border-radius: 12px; padding: 16px 18px; }
        .snap-mini-label { font-size: 11.5px; color: var(--muted); font-weight: 550; letter-spacing: .5px; text-transform: uppercase; margin-bottom: 6px; }
        .snap-mini-val { font-size: 14px; font-weight: 700; color: var(--text); }

        /* ── EVOLUTION CARDS ── */
        .evol-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 22px;
          margin-top: 8px;
        }
        .evol-card {
          border: 1.5px solid var(--border);
          border-radius: 14px;
          padding: 24px 22px;
          background: #fff;
          box-shadow: 0 4px 14px rgba(15,23,42,0.05);
          transition: transform .2s;
        }
        .evol-card:hover { transform: translateY(-3px); }
        .evol-card svg { width: 28px; height: 28px; margin-bottom: 12px; }
        .evol-card h4 { font-size: 15px; font-weight: 700; margin-bottom: 10px; }
        .evol-card p { font-size: 13.5px; color: var(--muted); line-height: 1.75; }

        /* ── OPERATIONS ── */
        .ops-section {
          padding: 64px 28px;
          background: var(--bg);
        }
        .ops-inner { max-width: 1320px; margin: 0 auto; }
        .ops-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 36px;
          align-items: start;
        }
        .ops-copy .section-title { margin-bottom: 20px; }
        .ops-bullet {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 14px;
          font-size: 14px;
          color: var(--muted);
          line-height: 1.7;
        }
        .ops-bullet-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          background: var(--green);
          flex-shrink: 0;
          margin-top: 7px;
        }
        .ops-bullet strong { color: var(--text); font-weight: 550; }
        .products-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
        }
        .prod-chip {
          background: #fff;
          border: 1.5px solid var(--border);
          border-radius: 12px;
          padding: 16px 14px;
          text-align: center;
          font-size: 13px;
          font-weight: 550;
          color: var(--text);
          box-shadow: 0 3px 10px rgba(15,23,42,0.05);
          transition: all .2s;
        }
        .prod-chip:hover { border-color: var(--blue); color: var(--blue); transform: translateY(-2px); }
        .prod-chip svg { display: block; margin: 0 auto 8px; width: 26px; height: 26px; }

        /* ── ENGINEERING EXCELLENCE ── */
        .eng-section {
          padding: 64px 28px;
          background: #fff;
        }
        .eng-inner { max-width: 1320px; margin: 0 auto; }
        .eng-header { text-align: center; margin-bottom: 42px; }
        .eng-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 22px;
          margin-bottom: 36px;
        }
        .eng-card {
          border: 1.5px solid var(--border);
          border-radius: 14px;
          padding: 24px 20px;
          background: #fff;
          box-shadow: 0 4px 14px rgba(15,23,42,0.05);
          transition: transform .2s;
        }
        .eng-card:hover { transform: translateY(-3px); }
        .eng-card svg { width: 28px; height: 28px; margin-bottom: 14px; }
        .eng-card h4 { font-size: 14.5px; font-weight: 700; margin-bottom: 8px; }
        .eng-card p { font-size: 13px; color: var(--muted); line-height: 1.7; }

        .sfc-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 22px;
          margin-bottom: 30px;
        }
        .sfc-card {
          border: 1.5px solid var(--border);
          border-radius: 14px;
          padding: 24px 22px;
          background: #fff;
          box-shadow: 0 4px 14px rgba(15,23,42,0.05);
        }
        .sfc-card.strengths { border-color: rgba(9,131,30,0.3); }
        .sfc-card.considerations { border-color: rgba(255,123,0,0.3); }
        .sfc-kicker {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 14px;
          display: flex;
          align-items: center;
          gap: 7px;
        }
        .sfc-kicker svg { width: 16px; height: 16px; }
        .sfc-item {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 10px;
          font-size: 13.5px;
          color: var(--muted);
          line-height: 1.65;
        }
        .sfc-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; margin-top: 6px; }
        .sfc-dot.green { background: var(--green); }
        .sfc-dot.orange { background: var(--orange); }
        .sfc-card h4 { font-size: 15px; font-weight: 700; margin-bottom: 10px; }
        .sfc-card p { font-size: 13.5px; color: var(--muted); line-height: 1.75; margin-bottom: 10px; }

        /* Core values chips */
        .values-chips { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
        .chip {
          background: #f1f5f9;
          border: 1px solid var(--border);
          border-radius: 99px;
          padding: 4px 14px;
          font-size: 12.5px;
          font-weight: 550;
          color: var(--text);
        }

        /* ── VISION & MISSION ── */
        .vimis-section {
          padding: 64px 28px;
          background: var(--bg);
        }
        .vimis-inner { max-width: 1320px; margin: 0 auto; }
        .vimis-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 26px;
        }
        .vision-card {
          background: linear-gradient(135deg, #1a3fae 0%, #2d6be8 100%);
          border-radius: 16px;
          padding: 34px 32px;
          color: #fff;
        }
        .vision-card .vc-head {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
        }
        .vision-card .vc-head svg { width: 28px; height: 28px; }
        .vision-card h3 { font-size: 22px; font-weight: 550; }
        .vision-card .vc-lead {
          font-size: 14.5px;
          line-height: 1.75;
          opacity: .9;
          margin-bottom: 20px;
        }
        .vision-card .vc-points { list-style: none; display: grid; gap: 8px; }
        .vision-card .vc-points li {
          display: flex; gap: 10px;
          font-size: 13.5px; line-height: 1.65; opacity: .88;
        }
        .vision-card .vc-points li::before {
          content: '';
          width: 7px; height: 7px;
          border-radius: 50%;
          background: rgba(255,255,255,0.7);
          flex-shrink: 0; margin-top: 6px;
        }
        .mission-card {
          background: #fff;
          border: 2px solid #ffcdd8;
          border-radius: 16px;
          padding: 34px 32px;
        }
        .mission-card .mc-head {
          display: flex; align-items: center; gap: 12px; margin-bottom: 18px;
        }
        .mission-card .mc-head svg { width: 28px; height: 28px; }
        .mission-card h3 { font-size: 22px; font-weight: 550; color: #e53e6a; }
        .mission-card p { font-size: 14.5px; color: var(--muted); line-height: 1.8; }

        /* ── BANK PARTNERS ── */
        .banks-section {
          padding: 48px 28px;
          background: #fff;
          text-align: center;
        }
        .banks-inner { max-width: 900px; margin: 0 auto; }
        .banks-logos {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 28px;
          flex-wrap: wrap;
          margin-top: 32px;
        }
        .bank-logo-card {
          background: #fff;
          border: 1.5px solid var(--border);
          border-radius: 12px;
          padding: 16px 32px;
          box-shadow: 0 4px 14px rgba(15,23,42,0.06);
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 17px;
          font-weight: 550;
        }
        .hdfc { color: #004C8F; }
        .icici { color: #B02A30; }
        .bank-logo-card svg { width: 32px; height: 32px; }

        /* ── INFRASTRUCTURE ── */
        .infra-section {
          padding: 64px 28px;
          background: var(--bg);
        }
        .infra-inner { max-width: 1320px; margin: 0 auto; }
        .infra-header { text-align: center; margin-bottom: 40px; }
        .infra-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 26px;
        }
        .infra-card {
          background: #fff;
          border: 1.5px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 6px 18px rgba(15,23,42,0.07);
          transition: transform .2s;
        }
        .infra-card:hover { transform: translateY(-4px); }
        .infra-img {
          height: 220px;
          background: #dbeafe;
          overflow: hidden;
        }
        .infra-img img { width: 100%; height: 100%; object-fit: cover; }
        .infra-text {
          padding: 20px 22px;
        }
        .infra-text h4 { font-size: 16px; font-weight: 700; margin-bottom: 6px; }
        .infra-text p { font-size: 13.5px; color: var(--muted); line-height: 1.7; }

        /* ── PLACEHOLDER IMGS ── */
        .img-placeholder {
          width: 100%; height: 100%;
          display: flex; align-items: center; justify-content: center;
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
          color: #93c5fd;
          font-size: 13px; font-weight: 550;
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 1200px) {
          .stats-grid { grid-template-columns: repeat(3, 1fr); }
          .stats-grid .stat-card:nth-child(4),
          .stats-grid .stat-card:nth-child(5) { grid-column: span 1; }
          .cards-grid { grid-template-columns: repeat(2, 1fr); }
          .eng-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (max-width: 900px) {
          .about-hero { grid-template-columns: 1fr; }
          .hero-art { display: none; }
          .story-inner { grid-template-columns: 1fr; }
          .story-images { grid-template-columns: 1fr 1fr; }
          .snapshot-grid { grid-template-columns: 1fr; }
          .ops-grid { grid-template-columns: 1fr; }
          .vimis-grid { grid-template-columns: 1fr; }
          .infra-grid { grid-template-columns: 1fr; }
          .evol-grid { grid-template-columns: 1fr; }
          .sfc-grid { grid-template-columns: 1fr; }
        }

        @media (max-width: 700px) {
          .section, .section-full { padding: 48px 18px; }
          .about-hero-wrap { padding: 32px 18px 0; }
          .stats-grid { grid-template-columns: 1fr 1fr; }
          .cards-grid { grid-template-columns: 1fr; }
          .snapshot-grid { grid-template-columns: 1fr; }
          .biz-highlights { grid-template-columns: 1fr 1fr; }
          .eng-grid { grid-template-columns: 1fr; }
          .products-grid { grid-template-columns: repeat(2, 1fr); }
          .snap-row-pair { grid-template-columns: 1fr; }
          .story-section, .cards-section, .snapshot-section,
          .ops-section, .eng-section, .vimis-section,
          .banks-section, .infra-section { padding: 48px 18px; }
        }

        @media (max-width: 440px) {
          .stats-grid { grid-template-columns: 1fr; }
          .biz-highlights { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}