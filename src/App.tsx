import { useEffect, useState } from 'react';
import { DatePicker } from './components/DatePicker';
import { EPaperViewer } from './components/EPaperViewer';
import { Newspaper as NewspaperIcon, Info } from 'lucide-react';
import './App.css';

interface Newspaper {
  filename: string;
  date: string;
  url: string;
  displayName: string;
}

const translations: any = {
  en: {
    subtitle: "Daily e-Paper Portal",
    govBadge: "PRD Govt Approved",
    heroTitle: "Rajasthan's Trusted Daily",
    heroDesc: "Welcome to the official digital e-paper edition of Rajasthan Live. Read, search, zoom, and download today's regional news in high-definition digital layout.",
    selectDate: "Select Edition Date",
    pages: "Pages",
    downloadFull: "Download Full PDF",
    connecting: "Scanning news directory...",
    connectionError: "Connection Error",
    connectionTip: "Tip: Make sure the Express server is running on port 5001!",
    emptyTitle: "Archive is Empty",
    emptyDesc: "No newspaper PDFs were found in the newspapers/ folder.",
    emptyTip: "To display newspapers, drop your daily PDF files in the newspapers folder inside the project root, named as: rajasthan live DD-MM-YYYY.pdf",
    rights: "© 2026 Rajasthan Live. All rights reserved.",
    govReg: "Government Regd No. RJ/ENG/2026/081",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    contact: "Contact Desk",
    liveFeed: "Live Feed Connected",
    readFullscreen: "Read Fullscreen",
    rendering: "Rendering...",
    page: "Page",
    pageOf: "Page {page} of {total}",
    zoomIn: "Zoom In",
    zoomOut: "Zoom Out",
    downloadPage: "Download Page as Image",
    closeReader: "Close Reader",
    prevPage: "Previous Page",
    nextPage: "Next Page",
    renderingHigh: "Rendering page in high resolution...",
    rlLogo: "Rajasthan Live Logo",
    pdfLoadError: "Failed to load PDF file. Please verify it exists.",
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    monthsShort: ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
  },
  hi: {
    subtitle: "दैनिक ई-पेपर पोर्टल",
    govBadge: "सूचना एवं जनसंपर्क विभाग स्वीकृत",
    heroTitle: "राजस्थान का विश्वसनीय दैनिक",
    heroDesc: "राजस्थान लाइव के आधिकारिक डिजिटल ई-पेपर संस्करण में आपका स्वागत है। आज के क्षेत्रीय समाचारों को उच्च-परिभाषा डिजिटल लेआउट में पढ़ें, ज़ूम करें और डाउनलोड करें।",
    selectDate: "संस्करण की तिथि चुनें",
    pages: "पृष्ठ",
    downloadFull: "पूर्ण पीडीएफ डाउनलोड करें",
    connecting: "समाचार निर्देशिका स्कैन की जा रही है...",
    connectionError: "कनेक्शन त्रुटि",
    connectionTip: "सुझाव: सुनिश्चित करें कि एक्सप्रेस सर्वर पोर्ट 5001 पर चल रहा है!",
    emptyTitle: "संग्रह खाली है",
    emptyDesc: "newspapers/ फ़ोल्डर में कोई समाचार पत्र पीडीएफ नहीं मिला।",
    emptyTip: "समाचार पत्र प्रदर्शित करने के लिए, दैनिक पीडीएफ फाइलें प्रोजेक्ट रूट के भीतर newspapers फ़ोल्डर में डालें, जिसका नाम इस प्रकार हो: rajasthan live DD-MM-YYYY.pdf",
    rights: "© 2026 राजस्थान लाइव। सर्वाधिकार सुरक्षित।",
    govReg: "सरकारी पंजीकरण संख्या RJ/ENG/2026/081",
    privacy: "गोपनीयता नीति",
    terms: "सेवा की शर्तें",
    contact: "संपर्क डेस्क",
    liveFeed: "लाइव फीड कनेक्टेड",
    readFullscreen: "पूर्ण स्क्रीन में पढ़ें",
    rendering: "लोड हो रहा है...",
    page: "पृष्ठ",
    pageOf: "पृष्ठ {page} का {total}",
    zoomIn: "ज़ूम इन",
    zoomOut: "ज़ूम आउट",
    downloadPage: "पृष्ठ को छवि के रूप में डाउनलोड करें",
    closeReader: "रीडर बंद करें",
    prevPage: "पिछला पृष्ठ",
    nextPage: "अगला पृष्ठ",
    renderingHigh: "उच्च रिज़ॉल्यूशन में पृष्ठ प्रस्तुत किया जा रहा है...",
    rlLogo: "राजस्थान लाइव लोगो",
    pdfLoadError: "पीडीएफ फाइल लोड करने में विफल। कृपया जांचें कि यह मौजूद है या नहीं।",
    months: ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
    monthsShort: ["जन", "फर", "मार्च", "अप्रै", "मई", "जून", "जुला", "अग", "सित", "अक्तू", "नव", "दिस"]
  }
};

function App() {
  const [newspapers, setNewspapers] = useState<Newspaper[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLang] = useState<'hi' | 'en'>('hi'); // Default to Hindi

  const t = translations[lang];

  // Fetch available newspaper editions on mount
  useEffect(() => {
    fetch('/api/newspapers')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to load newspapers list');
        }
        return res.json();
      })
      .then((data: Newspaper[]) => {
        setNewspapers(data);
        if (data.length > 0) {
          // Select the latest newspaper by default
          setSelectedDate(data[0].date);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching newspapers:', err);
        setError('Could not connect to the newspaper library backend.');
        setLoading(false);
      });
  }, []);

  const activeNewspaper = newspapers.find((item) => item.date === selectedDate);

  // Get current date formatted for header in active language
  const getFormattedToday = () => {
    const today = new Date();
    if (lang === 'hi') {
      const day = today.getDate();
      const year = today.getFullYear();
      const monthName = translations.hi.months[today.getMonth()];
      const weekdays = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
      const weekdayName = weekdays[today.getDay()];
      return `${weekdayName}, ${day} ${monthName} ${year}`;
    } else {
      return today.toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
  };

  return (
    <>
      {/* Subtle watermark background of Rajasthan shape */}
      <div className="bg-watermark"></div>

      <div className="app-container">
        {/* Navigation Header */}
        <header className="site-header">
          <div className="brand-section">
            <img 
              src="/logo.png" 
              alt={t.rlLogo} 
              className="brand-logo-img" 
              onError={(e) => {
                // Fallback placeholder if logo image is missing
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                const sibling = target.nextElementSibling as HTMLElement;
                if (sibling) sibling.style.display = 'flex';
              }}
            />
            {/* Fallback logo block */}
            <div className="logo-placeholder" style={{ display: 'none' }}>RL</div>
            <div className="brand-titles">
              <h1 className="site-title">{lang === 'hi' ? 'राजस्थान लाइव' : 'Rajasthan Live'}</h1>
              <span className="site-subtitle">{t.subtitle}</span>
            </div>
          </div>
          <div className="header-meta-container">
            <div className="header-meta-text">
              <div className="header-date">{getFormattedToday()}</div>
              <div className="header-status">
                <span className="status-dot"></span>
                {t.liveFeed}
              </div>
            </div>
            {/* Language Toggle Button */}
            <button 
              className="lang-toggle-btn" 
              onClick={() => setLang(prev => prev === 'en' ? 'hi' : 'en')}
              title={lang === 'en' ? 'हिन्दी में बदलें' : 'Switch to English'}
            >
              {lang === 'en' ? 'हिन्दी' : 'English'}
            </button>
          </div>
        </header>

        {/* Main Content Layout */}
        <main>
          {/* Hero Branding Section (Centered welcome card, 3D rotating visuals removed as requested) */}
          <section className="hero-section">
            <div className="hero-text">
              <span className="gov-badge">{t.govBadge}</span>
              <h2 className="hero-title">{t.heroTitle}</h2>
              <p className="hero-desc">{t.heroDesc}</p>
            </div>
          </section>

          {/* Timeline Date Picker */}
          {loading ? (
            <div className="loader-container">
              <div className="spinner"></div>
              <p>{t.connecting}</p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <Info className="empty-icon" size={48} />
              <h4 className="empty-title">{t.connectionError}</h4>
              <p>{error}</p>
              <p style={{ fontSize: '0.8rem', marginTop: '1rem', color: 'var(--text-muted)' }}>
                {t.connectionTip}
              </p>
            </div>
          ) : newspapers.length === 0 ? (
            <div className="empty-state">
              <NewspaperIcon className="empty-icon" size={48} />
              <h4 className="empty-title">{t.emptyTitle}</h4>
              <p>{t.emptyDesc}</p>
              <p style={{ fontSize: '0.8rem', marginTop: '1.2rem', color: 'var(--text-muted)' }}>
                {t.emptyTip}
              </p>
            </div>
          ) : (
            <>
              {/* Date Selection Bar */}
              <DatePicker
                newspapers={newspapers}
                selectedDate={selectedDate}
                t={t}
                onSelectDate={setSelectedDate}
              />

              {/* Main E-Paper Viewer (Thumbnail Grid and Modal Reader) */}
              {activeNewspaper && (
                <EPaperViewer
                  key={activeNewspaper.date}
                  pdfUrl={activeNewspaper.url}
                  dateStr={activeNewspaper.date}
                  t={t}
                  lang={lang}
                />
              )}
            </>
          )}
        </main>

        {/* Footer */}
        <footer className="site-footer">
          <div className="footer-left">
            <span>{t.rights}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {t.govReg}
            </span>
          </div>
          <div className="footer-right">
            <a href="#privacy" className="footer-link">{t.privacy}</a>
            <a href="#terms" className="footer-link">{t.terms}</a>
            <a href="#contact" className="footer-link">{t.contact}</a>
          </div>
        </footer>
      </div>
    </>
  );
}

export default App;
