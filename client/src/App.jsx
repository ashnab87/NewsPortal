import axios from 'axios';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  BarChart2,
  Bell,
  Bookmark,
  Check,
  CheckCircle,
  ChevronRight,
  Clock,
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSnow, Droplets,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Hash,
  Inbox,
  Loader,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Pause, Play,
  PlusCircle,
  RefreshCw,
  Search,
  Shield,
  Star,
  Sun,
  Tag,
  ThumbsUp,
  Trash2,
  TrendingUp,
  UploadCloud,
  User,
  Users,
  Volume2, VolumeX,
  Wind,
  X,
  Zap
} from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  Link,
  Navigate, Outlet,
  Route,
  BrowserRouter as Router, Routes,
  useLocation,
  useNavigate,
  useParams
} from 'react-router-dom';
import './index.css';

/* ─────────── AXIOS ─────────── */
const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use(cfg => {
  const t = localStorage.getItem('np_token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

const decodeHTMLEntities = (text) => {
  if (typeof text !== 'string') return text;
  const textArea = document.createElement('textarea');
  textArea.innerHTML = text;
  return textArea.value;
};

const deepDecode = (obj) => {
  if (typeof obj === 'string') return decodeHTMLEntities(obj);
  if (Array.isArray(obj)) return obj.map(deepDecode);
  if (obj !== null && typeof obj === 'object') {
    const dec = {};
    for (const key in obj) dec[key] = deepDecode(obj[key]);
    return dec;
  }
  return obj;
};

api.interceptors.response.use(res => {
  if (res.data) res.data = deepDecode(res.data);
  return res;
}, err => {
  if (err.response && err.response.status === 401) {
    localStorage.removeItem('np_token');
    localStorage.removeItem('np_user');
    if (window.location.pathname !== '/auth') {
      const msg = err.response.data?.message || 'Session expired. Please login again.';
      window.location.href = `/auth?message=${encodeURIComponent(msg)}`;
    }
  }
  return Promise.reject(err);
});

/* ─────────── AUTH CONTEXT ─────────── */
const AuthCtx = createContext(null);
const useAuth = () => useContext(AuthCtx);

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('np_user')); }
    catch { return null; }
  });
  const login = (u, t) => {
    localStorage.setItem('np_token', t);
    localStorage.setItem('np_user', JSON.stringify(u));
    setUser(u);
  };
  const logout = () => {
    localStorage.removeItem('np_token');
    localStorage.removeItem('np_user');
    setUser(null);
  };
  return <AuthCtx.Provider value={{ user, login, logout }}>{children}</AuthCtx.Provider>;
}

/* ─────────── THEME CONTEXT ─────────── */
const ThemeCtx = createContext();
function ThemeProvider({ children }) {
  const [dark, setDark] = useState(true);
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; }, [dark]);
  return <ThemeCtx.Provider value={{ dark, toggle: () => setDark(d => !d) }}>{children}</ThemeCtx.Provider>;
}

/* ─────────── BOOKMARKS CONTEXT ─────────── */
const BookmarksCtx = createContext();
export const useBookmarks = () => useContext(BookmarksCtx);

function BookmarksProvider({ children }) {
  const [bookmarks, setBookmarks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('np_bookmarks')) || []; }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('np_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  const [toastMsg, setToastMsg] = useState(null);
  const showBMarkToast = (msg) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 3500); };

  const toggleBookmark = (article) => {
    // Validate the article exists and has a usable ID
    if (!article || typeof article !== 'object') {
      showBMarkToast('\u26a0\ufe0f Article not found');
      return;
    }
    const id = article.url || article.slug || article.id;
    if (!id) {
      showBMarkToast('\u26a0\ufe0f Article not found');
      return;
    }
    // Validate required fields — a real article must have a title
    if (!article.title) {
      showBMarkToast('\u26a0\ufe0f Article not found');
      return;
    }

    setBookmarks(prev => {
      const idx = prev.findIndex(b => (b.url || b.slug || b.id) === id);
      if (idx >= 0) {
        showBMarkToast('Article removed from bookmarks');
        return prev.filter((_, i) => i !== idx);
      }

      showBMarkToast('Article bookmarked successfully!');
      return [{
        id: id,
        title: article.title,
        url: article.url,
        slug: article.slug,
        image: article.urlToImage || article.featured_image,
        source: article.source?.name || article.category_name,
        date: article.publishedAt || article.published_at || new Date().toISOString()
      }, ...prev];
    });
  };

  const isBookmarked = (id) => bookmarks.some(b => (b.url || b.slug || b.id) === id);

  return (
    <BookmarksCtx.Provider value={{ bookmarks, toggleBookmark, isBookmarked }}>
      {children}
      {toastMsg && (
        <div className={`toast${toastMsg.startsWith('⚠') ? ' toast-error' : ''}`}>
          {toastMsg.startsWith('⚠') ? <AlertCircle size={15} /> : <Bookmark size={15} />}
          {toastMsg}
        </div>
      )}
    </BookmarksCtx.Provider>
  );
}

/* ─────────── BOOKMARK BUTTON COMPONENT ─────────── */
function BookmarkButton({ article }) {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  if (!article) return null;
  const id = article.url || article.slug || article.id;
  const isSaved = isBookmarked(id);

  return (
    <button
      className={`bookmark-btn ${isSaved ? 'saved' : ''}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!id || !article.title) {
          // Surface friendly error for missing articles
          toggleBookmark(null);
        } else {
          toggleBookmark(article);
        }
      }}
      title="Toggle Bookmark"
    >
      <Bookmark size={15} />
    </button>
  );
}

/* ─────────── PROTECTED ROUTE (render-time redirect) ─────────── */
function ProtectedRoute({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

/* ─────────── WEATHER WIDGET (Open-Meteo — ECMWF model, exact GPS, all Nepal cities) ─────────── */
const NEPAL_CITIES = [
  { name: 'Kathmandu', lat: 27.7172, lon: 85.3240, alt: 1400 },
  { name: 'Pokhara', lat: 28.2096, lon: 83.9856, alt: 822 },
  { name: 'Lalitpur', lat: 27.6644, lon: 85.3188, alt: 1350 },
  { name: 'Bhaktapur', lat: 27.6710, lon: 85.4298, alt: 1401 },
  { name: 'Biratnagar', lat: 26.4525, lon: 87.2718, alt: 72 },
  { name: 'Birgunj', lat: 27.0090, lon: 84.8770, alt: 77 },
  { name: 'Dharan', lat: 26.8121, lon: 87.2834, alt: 346 },
  { name: 'Janakpur', lat: 26.7288, lon: 85.9266, alt: 75 },
  { name: 'Hetauda', lat: 27.4167, lon: 85.0333, alt: 486 },
  { name: 'Butwal', lat: 27.7006, lon: 83.4532, alt: 117 },
  { name: 'Nepalgunj', lat: 28.0500, lon: 81.6167, alt: 165 },
  { name: 'Dhangadhi', lat: 28.6833, lon: 80.5833, alt: 181 },
  { name: 'Dhulikhel', lat: 27.6228, lon: 85.5476, alt: 1550 },
  { name: 'Lukla', lat: 27.6869, lon: 86.7291, alt: 2860 },
];

// WMO weather code → Lucide icon
function WeatherIcon({ code, isDay = true, size = 18 }) {
  if (code === undefined || code === null) return <Cloud size={size} />;
  const c = parseInt(code, 10);
  if (c === 0) return isDay ? <Sun size={size} /> : <Moon size={size} />;
  if (c <= 3) return <Cloud size={size} />;
  if (c <= 49) return <Cloud size={size} />;    // fog / mist
  if ([95, 96, 99].includes(c)) return <CloudLightning size={size} />;  // thunderstorm
  if (c >= 71 && c <= 77) return <CloudSnow size={size} />;           // snow
  if (c >= 51 && c <= 67) return <CloudRain size={size} />;           // drizzle / rain
  if (c >= 80 && c <= 82) return <CloudRain size={size} />;           // showers
  return <Cloud size={size} />;
}

// WMO code → readable text
function wmoText(code) {
  if (code === undefined) return '';
  const c = parseInt(code);
  if (c === 0) return 'Clear sky';
  if (c === 1) return 'Mainly clear';
  if (c === 2) return 'Partly cloudy';
  if (c === 3) return 'Overcast';
  if (c <= 49) return 'Fog';
  if (c <= 57) return 'Drizzle';
  if (c <= 67) return 'Rain';
  if (c <= 77) return 'Snow';
  if (c <= 82) return 'Rain showers';
  if (c <= 84) return 'Snow showers';
  if (c <= 99) return 'Thunderstorm';
  return '';
}

function WeatherWidget() {
  const [city, setCity] = useState(NEPAL_CITIES[0]);
  const [wx, setWx] = useState(null);
  const [wxLoading, setWxLoading] = useState(false);
  const [wxErr, setWxErr] = useState('');

  const fetchWeather = useCallback(async (cityObj) => {
    setWxLoading(true); setWxErr(''); setWx(null);
    try {
      // Open-Meteo: free, no API key, ECMWF model computed at exact lat/lon
      // elevation= parameter ensures altitude-corrected temperature for mountain cities
      const url = [
        'https://api.open-meteo.com/v1/forecast',
        `?latitude=${cityObj.lat}`,
        `&longitude=${cityObj.lon}`,
        `&elevation=${cityObj.alt}`,
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature`,
        `,weather_code,wind_speed_10m,surface_pressure,cloud_cover,visibility,is_day`,
        `&wind_speed_unit=kmh`,
        `&timezone=Asia%2FKathmandu`,
      ].join('');
      const res = await fetch(url);
      if (!res.ok) { setWxErr('Could not reach weather server.'); return; }
      const data = await res.json();
      if (data.error) { setWxErr(data.reason || 'Error.'); return; }
      setWx(data);
    } catch { setWxErr('Network error.'); }
    finally { setWxLoading(false); }
  }, []);

  useEffect(() => { fetchWeather(city); }, [city, fetchWeather]);

  const cur = wx?.current;
  const isDay = cur?.is_day ?? 1;
  const code = cur?.weather_code;

  return (
    <div className="sidebar-widget weather-widget">
      <div className="widget-head"><Cloud size={13} />Nepal Weather</div>

      <div className="wx-city-select-wrap">
        <MapPin size={13} className="wx-pin-icon" />
        <select
          className="wx-city-select"
          value={city.name}
          onChange={e => setCity(NEPAL_CITIES.find(c => c.name === e.target.value))}
        >
          {NEPAL_CITIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
        </select>
      </div>

      {wxLoading && <div className="wx-loading"><div className="spin" />Fetching live data…</div>}
      {wxErr && !cur && <p className="wx-err">{wxErr}</p>}

      {cur && !wxLoading && (
        <div className="wx-card">
          <div className="wx-top">
            <div className="wx-icon-wrap">
              <WeatherIcon code={code} isDay={isDay} size={36} />
            </div>
            <div className="wx-temp-block">
              <span className="wx-temp">{Math.round(cur.temperature_2m)}°C</span>
              <span className="wx-feels">Feels like {Math.round(cur.apparent_temperature)}°C</span>
            </div>
          </div>
          <p className="wx-desc">{wmoText(code)}</p>
          <div className="wx-stats">
            <div className="wx-stat"><Droplets size={12} /><span>{cur.relative_humidity_2m}%</span><label>Humidity</label></div>
            <div className="wx-stat"><Wind size={12} /><span>{Math.round(cur.wind_speed_10m)} km/h</span><label>Wind</label></div>
            <div className="wx-stat"><Eye size={12} /><span>{cur.visibility ? (cur.visibility / 1000).toFixed(0) : '—'} km</span><label>Visibility</label></div>
          </div>
          <div className="wx-stats" style={{ marginTop: '-0.4rem' }}>
            <div className="wx-stat"><Activity size={12} /><span>{Math.round(cur.surface_pressure)} mb</span><label>Pressure</label></div>
            <div className="wx-stat"><Cloud size={12} /><span>{cur.cloud_cover}%</span><label>Cloud</label></div>
            <div className="wx-stat"><MapPin size={12} /><span>{city.alt}m</span><label>Altitude</label></div>
          </div>
          <div className="wx-footer">
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>📍 {city.name}, Nepal</span>
            <button className="wx-refresh" onClick={() => fetchWeather(city)} title="Refresh"><RefreshCw size={11} /></button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────── TOAST ─────────── */
function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 4500); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className={`toast toast-${type}`} onClick={onClose}>
      {type === 'success' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
      <span>{msg}</span>
    </div>
  );
}

/* ─────────── TTS HOOK ─────────── */
function useTTS(text) {
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const start = useCallback(() => {
    if (!text || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text.replace(/\n/g, ' '));
    utt.rate = 1; utt.pitch = 1;
    const voices = window.speechSynthesis.getVoices();
    const v = voices.find(v => v.lang.startsWith('en') && v.localService) || voices.find(v => v.lang.startsWith('en'));
    if (v) utt.voice = v;
    utt.onstart = () => { setSpeaking(true); setPaused(false); };
    utt.onend = () => { setSpeaking(false); setPaused(false); };
    utt.onerror = () => { setSpeaking(false); setPaused(false); };
    window.speechSynthesis.speak(utt);
  }, [text]);
  const toggle = useCallback(() => {
    if (!window.speechSynthesis) return;
    if (!speaking) { start(); return; }
    if (paused) { window.speechSynthesis.resume(); setPaused(false); }
    else { window.speechSynthesis.pause(); setPaused(true); }
  }, [speaking, paused, start]);
  const stop = useCallback(() => { window.speechSynthesis.cancel(); setSpeaking(false); setPaused(false); }, []);
  useEffect(() => () => { window.speechSynthesis.cancel(); }, []);
  return { speaking, paused, toggle, stop };
}

/* ─────────── ARTICLE MODAL ─────────── */
function ArticleModal({ article, onClose }) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const isSaved = isBookmarked(article.url || article.slug || article.id);
  const ttsText = [article.title, article.description, content || article.content?.replace(/\[\+\d+ chars\]/g, '')].filter(Boolean).join('. ');
  const tts = useTTS(ttsText);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; tts.stop(); };
  }, []);

  useEffect(() => {
    if (!article.url) return;
    setLoading(true);
    api.get(`/fetch-article?url=${encodeURIComponent(article.url)}`)
      .then(r => { if (r.data.success && r.data.content) setContent(r.data.content); else setErr('Full content unavailable — this source restricts automated access.'); })
      .catch(() => setErr('Could not load full article.'))
      .finally(() => setLoading(false));
  }, [article.url]);

  const body = content || article.content?.replace(/\[\+\d+ chars\]/g, '').trim();

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><X size={18} /></button>

        {article.urlToImage && (
          <div className="modal-cover">
            <img src={article.urlToImage} alt="" />
            <div className="modal-cover-grad" />
            {article.source?.name && <span className="modal-source-tag">{article.source.name}</span>}
          </div>
        )}

        <div className="modal-contents">
          <div className="modal-meta-row">
            <span className="modal-cat-tag">Global News</span>
            <span className="modal-date"><Clock size={11} />{new Date(article.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
          </div>

          <h2 className="modal-title">{article.title}</h2>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
            {article.author && <p className="modal-author" style={{ marginBottom: 0 }}>By <strong>{article.author}</strong>{article.source?.name && ` · ${article.source.name}`}</p>}
            <button className={`bookmark-btn ${isSaved ? 'saved' : ''}`} onClick={() => toggleBookmark(article)} title="Bookmark Article">
              <Bookmark size={20} />
            </button>
          </div>

          {/* TTS Controls */}
          <div className="tts-panel">
            <div className="tts-left"><Volume2 size={14} /><span>Listen to article</span>{tts.speaking && <span className="tts-label">{tts.paused ? 'Paused' : 'Playing\u2026'}</span>}</div>
            <div className="tts-right">
              <button className={`tts-btn ${tts.speaking && !tts.paused ? 'tts-active' : ''}`} onClick={tts.toggle}>
                {!tts.speaking ? <><Play size={13} />Play</> : tts.paused ? <><Play size={13} />Resume</> : <><Pause size={13} />Pause</>}
              </button>
              {tts.speaking && <button className="tts-btn" onClick={tts.stop}><VolumeX size={13} />Stop</button>}
            </div>
          </div>

          <hr className="modal-rule" />

          {/* Description as lead — always shown */}
          {article.description && <p className="modal-lead">{article.description}</p>}

          {/* Full article body */}
          <div className="modal-article-body">
            {loading ? (
              <div className="modal-loader"><Loader size={18} className="spin-ico" /><span>Loading full article\u2026</span></div>
            ) : content ? (
              content.split(/\n\n+/).filter(p => p.trim().length > 20).map((p, i) => <p key={i}>{p.trim()}</p>)
            ) : err ? (
              <div className="modal-err-box"><AlertTriangle size={14} /><span>{err}</span></div>
            ) : null}
          </div>

          {article.url && (
            <div className="modal-footer-note">
              <Globe size={12} />
              <span>Source: <strong>{article.source?.name || 'External'}</strong></span>
              <a href={article.url} target="_blank" rel="noreferrer" className="modal-orig-link"><ExternalLink size={11} />Open original</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────── TICKER ─────────── */
function Ticker({ items }) {
  if (!items?.length) return null;
  const all = [...items, ...items];
  return (
    <div className="ticker-bar">
      <div className="ticker-badge"><Activity size={10} />LIVE</div>
      <div className="ticker-track-wrap">
        <div className="ticker-track">
          {all.map((n, i) => (
            <span key={i} className="ticker-segment">
              {n.link ? <a href={n.link} target="_blank" rel="noreferrer">{n.title}</a> : n.title}
              <span className="ticker-sep">·</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────── NAVBAR ─────────── */
function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useContext(ThemeCtx);
  const [q, setQ] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [passModal, setPassModal] = useState(false);
  const [passForm, setPassForm] = useState({ old: '', new: '' });
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');
  const [passLoading, setPassLoading] = useState(false);
  const [profileModal, setProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', bio: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const dropdownRef = useRef(null);
  const bellRef = useRef(null);
  const [notifs, setNotifs] = useState([]);
  const [bellOpen, setBellOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { const h = () => setScrolled(window.scrollY > 20); window.addEventListener('scroll', h); return () => window.removeEventListener('scroll', h); }, []);

  // Poll notifications every 30s when logged in
  useEffect(() => {
    if (!user) return;
    const fetchNotifs = () => api.get('/notifications').then(r => { if (r.data?.success) setNotifs(r.data.data || []); }).catch(() => { });
    fetchNotifs();
    const iv = setInterval(fetchNotifs, 30000);
    return () => clearInterval(iv);
  }, [user]);

  // Close bell dropdown on outside click
  useEffect(() => {
    const h = (e) => { if (bellOpen && bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [bellOpen]);

  // Close dropdown when typing esc or clicking outside
  useEffect(() => {
    const clickOut = (e) => { if (dropOpen && dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener('mousedown', clickOut);
    return () => document.removeEventListener('mousedown', clickOut);
  }, [dropOpen]);

  const changePass = async (e) => {
    e.preventDefault();
    setPassErr(''); setPassMsg(''); setPassLoading(true);
    try {
      const r = await api.post('/auth/change-password', { currentPassword: passForm.old, newPassword: passForm.new });
      if (r.data?.success) {
        setPassMsg('Password changed successfully.');
        setTimeout(() => { setPassModal(false); setPassForm({ old: '', new: '' }); setPassMsg(''); }, 2000);
      }
    } catch (err) { setPassErr(err.response?.data?.message || 'Failed to update password'); }
    finally { setPassLoading(false); }
  };

  const openProfileModal = () => {
    setProfileForm({ name: user?.name || '', bio: user?.bio || '' });
    setProfileMsg(''); setProfileErr('');
    setProfileModal(true); setDropOpen(false);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileErr(''); setProfileMsg(''); setProfileLoading(true);
    try {
      const r = await api.put('/auth/update-profile', profileForm);
      if (r.data?.success) {
        setProfileMsg('Profile updated successfully!');
        // Update local user context name
        if (r.data.data?.name) user.name = r.data.data.name;
        setTimeout(() => { setProfileModal(false); setProfileMsg(''); }, 1800);
      }
    } catch (err) { setProfileErr(err.response?.data?.message || 'Failed to update profile'); }
    finally { setProfileLoading(false); }
  };

  const [searchToast, setSearchToast] = useState(false);
  const showSearchToast = () => { setSearchToast(true); setTimeout(() => setSearchToast(false), 3000); };
  const doSearch = e => { e.preventDefault(); if (q.trim()) { navigate(`/search?q=${encodeURIComponent(q)}`); setQ(''); setMenuOpen(false); } else { showSearchToast(); } };
  return (
    <>
      {searchToast && (
        <div className="search-toast">
          <span>🔍 Please enter a search term</span>
        </div>
      )}
      <header className={`navbar${scrolled ? ' nav-scrolled' : ''}`}>
        <div className="nav-inner">
          <Link to="/" className="nav-brand" onClick={() => setMenuOpen(false)}>
            <div className="brand-mark"><Globe size={16} /></div>
            <span className="brand-wordmark">PulseNews</span>
          </Link>

          <nav className={`nav-links${menuOpen ? ' nav-open' : ''}`}>
            <Link to="/" className="nav-item" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link to="/live" className="nav-item" onClick={() => setMenuOpen(false)}>
              <span className="live-pulse" />Live Feed
            </Link>
            <Link to="/search" className="nav-item" onClick={() => setMenuOpen(false)}>Browse</Link>
          </nav>

          <div className="nav-actions">
            <form onSubmit={doSearch} className="nav-search-form">
              <Search size={13} />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search stories…" />
            </form>
            <button className="nav-icon-btn" onClick={toggle} title="Toggle theme">
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {/* ── Notification Bell ── */}
            {user && (
              <div className="notif-wrap" ref={bellRef}>
                <button className="nav-icon-btn notif-bell-btn" onClick={() => setBellOpen(o => !o)} title="Notifications" id="notif-bell">
                  <Bell size={16} />
                  {notifs.filter(n => !n.is_read).length > 0 && (
                    <span className="notif-badge">{notifs.filter(n => !n.is_read).length > 9 ? '9+' : notifs.filter(n => !n.is_read).length}</span>
                  )}
                </button>
                {bellOpen && (
                  <div className="notif-panel" onClick={e => e.stopPropagation()}>
                    <div className="notif-panel-head">
                      <span>Notifications</span>
                      {notifs.some(n => !n.is_read) && (
                        <button className="notif-mark-all" onClick={() => {
                          api.patch('/notifications/mark-all-read').then(() => setNotifs(ns => ns.map(n => ({ ...n, is_read: 1 })))).catch(() => { });
                        }}>Mark all read</button>
                      )}
                    </div>
                    <div className="notif-list">
                      {notifs.length === 0 ? (
                        <div className="notif-empty"><Bell size={28} /><p>You're all caught up!</p></div>
                      ) : notifs.map(n => (
                        <div key={n.id} className={`notif-item${n.is_read ? '' : ' notif-unread'}`}
                          onClick={() => {
                            if (!n.is_read) api.patch(`/notifications/${n.id}/read`).catch(() => { });
                            setNotifs(ns => ns.map(x => x.id === n.id ? { ...x, is_read: 1 } : x));
                            if (n.article_slug) { navigate(`/article/${n.article_slug}`); setBellOpen(false); }
                          }}>
                          <div className="notif-icon"><span className="notif-fire">🔴</span></div>
                          <div className="notif-content">
                            <div className="notif-label">Breaking News</div>
                            <div className="notif-title">{n.title}</div>
                            <div className="notif-time">{new Date(n.created_at).toLocaleString()}</div>
                          </div>
                          {!n.is_read && <span className="notif-dot" />}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {user ? (
              <div className="nav-profile-wrap" ref={dropdownRef}>
                <div className="nav-user-av" onClick={() => setDropOpen(!dropOpen)} title={user.name}>
                  {user.name?.[0]?.toUpperCase()}
                </div>

                {dropOpen && (
                  <div className="nav-dropdown">
                    <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-main)', background: 'var(--bg-hover)' }}>
                      <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{user.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.email}</div>
                    </div>

                    <button className="nav-dropdown-item" onClick={openProfileModal}>
                      <User size={15} /> Edit Profile
                    </button>
                    <Link to="/bookmarks" className="nav-dropdown-item" onClick={() => setDropOpen(false)}>
                      <Bookmark size={15} /> Saved Articles
                    </Link>

                    {(user.role === 'admin' || user.role === 'editor') && (
                      <Link to="/dashboard" className="nav-dropdown-item" onClick={() => setDropOpen(false)}>
                        <Shield size={15} /> CMS Dashboard
                      </Link>
                    )}

                    <button className="nav-dropdown-item" onClick={() => { setPassModal(true); setDropOpen(false); }}>
                      <Shield size={15} /> Change Password
                    </button>

                    <button className="nav-dropdown-item" onClick={() => { logout(); navigate('/'); setDropOpen(false); }}>
                      <LogOut size={15} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/bookmarks" className="nav-icon-btn d-desktop" title="Bookmarks"><Bookmark size={15} /></Link>
                <Link to="/auth" className="nav-login-btn"><LogIn size={13} />Sign In</Link>
              </>
            )}
            <button className="nav-icon-btn nav-burger" onClick={() => setMenuOpen(o => !o)}><Menu size={17} /></button>
          </div>
        </div>
      </header>

      {passModal && (
        <div className="modal-backdrop" onClick={() => setPassModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: '420px', padding: '2.5rem' }}>
            <button className="modal-close" onClick={() => setPassModal(false)}><X size={20} /></button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.8rem' }}>
              <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--bg-strong)', color: 'var(--bg-panel)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem' }}><Shield size={20} /></div>
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'var(--font-serif)', color: 'var(--text-main)', margin: 0 }}>Change Password</h2>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>Keep your account secure</p>
              </div>
            </div>
            {passErr && <div className="auth-error"><AlertCircle size={14} /><span>{passErr}</span></div>}
            {passMsg && <div className="auth-error" style={{ background: 'var(--brand-light)', color: 'var(--brand-primary)', border: '1px solid var(--brand-primary)' }}><CheckCircle size={14} /><span>{passMsg}</span></div>}
            <form onSubmit={changePass} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Current Password</label>
                <input type="password" required value={passForm.old} onChange={e => setPassForm(f => ({ ...f, old: e.target.value }))} />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>New Password</label>
                <input type="password" required minLength={8} placeholder="Minimum 8 characters" value={passForm.new} onChange={e => setPassForm(f => ({ ...f, new: e.target.value }))} />
              </div>
              <button className="btn-primary" type="submit" disabled={passLoading} style={{ marginTop: '0.5rem', width: '100%', justifyContent: 'center' }}>
                {passLoading ? 'Updating…' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}

      {profileModal && (
        <div className="modal-backdrop" onClick={() => setProfileModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: '460px' }}>
            <div className="profile-modal-header">
              <button className="modal-close" onClick={() => setProfileModal(false)}><X size={18} /></button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div className="profile-modal-avatar">
                  {(profileForm.name || user?.name || '?')[0]?.toUpperCase()}
                </div>
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', margin: '0 0 0.3rem', fontFamily: 'var(--font-serif)' }}>Edit Profile</h2>
                  <p style={{ fontSize: '0.83rem', color: 'rgba(255,255,255,0.7)', margin: 0 }}>Update your personal information</p>
                </div>
              </div>
            </div>
            <div className="profile-modal-body">
              {profileErr && <div className="auth-error" style={{ marginBottom: '1rem' }}><AlertCircle size={14} /><span>{profileErr}</span></div>}
              {profileMsg && <div className="auth-error" style={{ background: 'rgba(5,150,105,0.1)', color: '#059669', border: '1px solid rgba(5,150,105,0.25)', marginBottom: '1rem' }}><CheckCircle size={14} /><span>{profileMsg}</span></div>}
              <form onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Full Name</label>
                  <input type="text" required value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} placeholder="Your full name" />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Email Address</label>
                  <input type="email" disabled value={user?.email || ''} style={{ opacity: 0.55, cursor: 'not-allowed' }} />
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Bio <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: 'var(--text-muted)' }}>— optional</span></label>
                  <textarea rows={3} maxLength={300} value={profileForm.bio} onChange={e => setProfileForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell readers a little about yourself…" style={{ resize: 'vertical' }} />
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: '0.25rem' }}>{(profileForm.bio || '').length} / 300</div>
                </div>
                <div className="profile-modal-actions">
                  <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={() => setProfileModal(false)}>Cancel</button>
                  <button className="btn-primary" type="submit" disabled={profileLoading} style={{ flex: 2, justifyContent: 'center' }}>
                    {profileLoading ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ─────────── SKELETON ─────────── */
const Sk = ({ h = 220, r = 8 }) => <div className="skeleton-block" style={{ height: h, borderRadius: r }} />;

/* ═══════════════════════════════ HOME ═══════════════════════════════ */
function Home() {
  const [apiNews, setApiNews] = useState([]);
  const [localArts, setLocalArts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activecat, setActivecat] = useState('all');
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [n, a, c] = await Promise.allSettled([
        api.get('/news?category=general&pageSize=24'),
        api.get('/articles?status=published&algorithm=trending&limit=40'),
        api.get('/categories'),
      ]);
      if (n.status === 'fulfilled' && n.value.data?.status === 'ok')
        setApiNews((n.value.data.articles || []).filter(x => x.title !== '[Removed]' && x.urlToImage));
      if (a.status === 'fulfilled' && a.value.data?.success) setLocalArts(a.value.data.data || []);
      if (c.status === 'fulfilled' && c.value.data?.success) setCategories(c.value.data.data || []);
      setLoading(false);
    })();
  }, []);

  const filteredLocal = activecat === 'all' ? localArts : localArts.filter(a => a.category_slug === activecat);
  const featuredLocal = localArts.find(a => a.is_breaking || a.is_featured);
  const heroArticle = featuredLocal || null;

  return (
    <div className="site-wrap">
      {/* ── HERO ── */}
      <section className="home-hero">
        {/* Main feature */}
        <div className="hero-main">
          {loading ? <Sk h={480} r={12} /> : heroArticle ? (
            <Link to={`/article/${heroArticle.slug}`} className="hero-card">
              {/* Hero Image Overlay Background */}
              {heroArticle.featured_image && (
                <div className="hero-img" style={{ backgroundImage: `url(${heroArticle.featured_image})` }}>
                  <div className="hero-img-grad" />
                </div>
              )}
              {!heroArticle.featured_image && (
                <div className="hero-img hero-img-placeholder"><Globe size={40} /></div>
              )}
              <div className="hero-text">
                <div className="hero-flags">
                  {heroArticle.is_breaking && <span className="tag-break pulse-dot">● Breaking</span>}
                  <span className="tag-cat" style={{ color: heroArticle.category_color || '#dc2626' }}>{heroArticle.category_name}</span>
                </div>
                <h1 className="hero-headline">{heroArticle.title}</h1>
                <p className="hero-desc">{heroArticle.excerpt}</p>
                <div className="hero-meta"><Clock size={12} />{new Date(heroArticle.published_at).toLocaleDateString()}</div>
              </div>
            </Link>
          ) : apiNews[0] ? (
            <div className="hero-card" onClick={() => setModal(apiNews[0])}>
              <div className="hero-img" style={{ backgroundImage: `url(${apiNews[0].urlToImage})` }}>
                <div className="hero-img-grad" />
              </div>
              <div className="hero-text">
                <span className="tag-source">{apiNews[0].source?.name}</span>
                <h1 className="hero-headline">{apiNews[0].title}</h1>
                <p className="hero-desc">{apiNews[0].description}</p>
                <div className="hero-meta"><Clock size={12} />{new Date(apiNews[0].publishedAt).toLocaleDateString()}<span className="hero-read-cta">Click to read full article</span></div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Stack of 3 */}
        <div className="hero-stack">
          {loading ? [1, 2, 3].map(i => <Sk key={i} h={148} r={8} />) :
            apiNews.slice(1, 4).map((a, i) => (
              <div key={i} className="stack-card" onClick={() => setModal(a)}>
                <div className="stack-card-img"><img src={a.urlToImage} alt="" /></div>
                <div className="stack-card-body">
                  <span className="stack-source">{a.source?.name}</span>
                  <p className="stack-title">{a.title}</p>
                  <span className="stack-time" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: 'auto' }}><Clock size={10} />{new Date(a.publishedAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))
          }
        </div>
      </section>

      {/* ── MAIN CONTENT ── */}
      <div className="content-layout">
        <div className="content-main">

          {/* Our Stories */}
          <section className="content-section">
            <div className="section-header">
              <span className="section-tag editorial"><Star size={11} />Editorial</span>
              <h2 className="section-heading">Our Stories</h2>
            </div>

            {/* Category filter */}
            {categories.length > 0 && (
              <div className="cat-filter-row">
                <button className={`cat-chip${activecat === 'all' ? ' active' : ''}`} onClick={() => setActivecat('all')}>All</button>
                {categories.map(c => (
                  <button key={c.id} className={`cat-chip${activecat === c.slug ? ' active' : ''}`} onClick={() => setActivecat(c.slug)}>
                    <span className="cat-chip-dot" style={{ background: c.color }} />{c.name}
                  </button>
                ))}
              </div>
            )}

            {loading ? (
              <div className="card-grid">{[...Array(4)].map((_, i) => <Sk key={i} h={280} />)}</div>
            ) : filteredLocal.length > 0 ? (
              <>
                {filteredLocal[0] && (
                  <Link to={`/article/${filteredLocal[0].slug}`} className="lead-card">
                    {filteredLocal[0].featured_image && (
                      <div className="lead-card-img"><img src={filteredLocal[0].featured_image} alt="" /></div>
                    )}
                    <div className="lead-card-body">
                      <span className="art-cat-label" style={{ color: filteredLocal[0].category_color || '#dc2626' }}>{filteredLocal[0].category_name}</span>
                      <h2 className="lead-card-title">{filteredLocal[0].title}</h2>
                      <p className="lead-card-excerpt">{filteredLocal[0].excerpt}</p>
                      <div className="art-meta-row art-meta-spread" style={{ padding: 0, marginTop: '1rem', border: 'none' }}>
                        <span><Clock size={11} />{new Date(filteredLocal[0].published_at).toLocaleDateString()} · {filteredLocal[0].author_name || 'Staff'}<Eye size={11} style={{ marginLeft: '0.5rem' }} />{filteredLocal[0].views || 0}</span>
                        <BookmarkButton article={filteredLocal[0]} />
                      </div>
                    </div>
                  </Link>
                )}
                {filteredLocal.length > 1 && (
                  <div className="card-grid">
                    {filteredLocal.slice(1).map(a => (
                      <Link to={`/article/${a.slug}`} key={a.id} className="news-card">
                        {a.featured_image && (
                          <div className="news-card-img">
                            <img src={a.featured_image} alt="" />
                            {a.is_breaking && <span className="tag-break sm pulse-dot">● Breaking</span>}
                          </div>
                        )}
                        <div className="news-card-body">
                          <span className="art-cat-label" style={{ color: a.category_color || '#dc2626' }}>{a.category_name}</span>
                          <h3 className="news-card-title">{a.title}</h3>
                          <p className="news-card-excerpt">{a.excerpt}</p>
                          <div className="art-meta-row art-meta-spread">
                            <span><Clock size={10} />{new Date(a.published_at).toLocaleDateString()}</span>
                            <BookmarkButton article={a} />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="empty-msg"><FileText size={32} /><p>No articles published yet.</p><small>Sign in as admin to publish articles.</small></div>
            )}
          </section>

          {/* Global Headlines */}
          <section className="content-section">
            <div className="section-header">
              <span className="section-tag live"><span className="live-pulse-sm" /><Globe size={11} />Global Headlines</span>
              <h2 className="section-heading">Latest News</h2>
              <span className="section-note">Click any card to read the full story</span>
            </div>
            {loading ? (
              <div className="card-grid">{[...Array(8)].map((_, i) => <Sk key={i} h={270} />)}</div>
            ) : (
              <div className="card-grid">
                {apiNews.slice(4).map((a, i) => (
                  <div key={i} className="news-card" onClick={() => setModal(a)}>
                    <div className="news-card-img">
                      <img src={a.urlToImage} alt="" />
                      <span className="news-card-src">{a.source?.name}</span>
                    </div>
                    <div className="news-card-body">
                      <h3 className="news-card-title">{a.title}</h3>
                      <p className="news-card-excerpt">{a.description}</p>
                      <div className="art-meta-row art-meta-spread">
                        <span><Clock size={10} />{new Date(a.publishedAt).toLocaleDateString()}</span>
                        <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                          <BookmarkButton article={a} />
                          <span className="read-cta">Read full article →</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* ── SIDEBAR ── */}
        <aside className="content-sidebar">
          {/* Live Nepal Weather */}
          <WeatherWidget />

          <div className="sidebar-widget">
            <div className="widget-head"><TrendingUp size={13} />Trending</div>
            {loading ? [...Array(6)].map((_, i) => <Sk key={i} h={48} r={6} />) :
              apiNews.slice(0, 7).map((a, i) => (
                <div key={i} className="widget-item" onClick={() => setModal(a)}>
                  <span className="widget-rank">{'0' + (i + 1)}</span>
                  <div className="widget-item-body">
                    <p className="widget-item-title">{a.title}</p>
                    <span className="widget-item-source">{a.source?.name}</span>
                  </div>
                </div>
              ))
            }
          </div>

          {localArts.length > 0 && (
            <div className="sidebar-widget">
              <div className="widget-head"><Bookmark size={13} />Our Latest</div>
              {localArts.slice(0, 4).map(a => (
                <Link to={`/article/${a.slug}`} key={a.id} className="widget-item">
                  <div className="widget-item-body">
                    <p className="widget-item-title">{a.title}</p>
                    <span className="widget-item-source">{a.category_name} · {new Date(a.published_at).toLocaleDateString()}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {categories.length > 0 && (
            <div className="sidebar-widget">
              <div className="widget-head"><Hash size={13} />Topics</div>
              <div className="topic-grid">
                {categories.map(c => (
                  <Link to={`/search?q=${c.name}`} key={c.id} className="topic-chip" style={{ '--tc': c.color || '#dc2626' }}>
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {modal && <ArticleModal article={modal} onClose={() => setModal(null)} />}
    </div>
  );
}

/* ═══════════════════════════════ LIVE FEED ═══════════════════════════════ */
function LiveFeed() {
  const [news, setNews] = useState([]);
  const [cat, setCat] = useState('general');
  const [modal, setModal] = useState(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;
  const [loading, setLoading] = useState(false);
  const CATS = ['general', 'technology', 'business', 'sports', 'health', 'science', 'entertainment'];

  const load = useCallback(async () => {
    setLoading(true);
    setPage(1); // Reset page on category change
    try {
      const r = await api.get(`/news?category=${cat}&pageSize=60`); // fetch more to allow pagination
      if (r.data?.status === 'ok') setNews((r.data.articles || []).filter(a => a.title !== '[Removed]'));
    } finally { setLoading(false); }
  }, [cat]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="site-wrap">
      <div className="page-header">
        <div className="page-header-left"><Globe size={22} className="page-icon" /><div><h1 className="page-title">Global Live Feed</h1><p className="page-sub">Real-time headlines — click any card to read the full article here.</p></div></div>
        <button className="btn-refresh" onClick={load}><RefreshCw size={13} />Refresh</button>
      </div>
      <div className="tab-strip">
        {CATS.map(c => <button key={c} className={`tab-btn${cat === c ? ' active' : ''}`} onClick={() => setCat(c)}>{c[0].toUpperCase() + c.slice(1)}</button>)}
      </div>
      {loading ? (
        <div className="card-grid">{[...Array(12)].map((_, i) => <Sk key={i} h={280} />)}</div>
      ) : (() => {
        const filtered = news.filter(a => a.urlToImage);
        const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
        const pagedNews = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
        return (
          <>
            <div className="card-grid">
              {pagedNews.map((a, i) => (
                <div key={i} className="news-card" onClick={() => setModal(a)}>
                  <div className="news-card-img"><img src={a.urlToImage} alt="" /><span className="news-card-src">{a.source?.name}</span></div>
                  <div className="news-card-body">
                    <h3 className="news-card-title">{a.title}</h3>
                    <p className="news-card-excerpt">{a.description}</p>
                    <div className="art-meta-row art-meta-spread">
                      <span><Clock size={10} />{new Date(a.publishedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                        <BookmarkButton article={a} />
                        <span className="read-cta">Read full →</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {totalPages > 1 && (
              <div className="pagination" style={{ marginTop: '2rem' }}>
                <button className="pg-btn" disabled={page === 1} onClick={() => { setPage(p => p - 1); window.scrollTo(0, 0); }}>‹ Prev</button>
                <div className="pg-pages">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                    <button key={n} className={`pg-btn${n === page ? ' pg-active' : ''}`} onClick={() => setPage(n)}>{n}</button>
                  ))}
                </div>
                <button className="pg-btn" disabled={page === totalPages} onClick={() => { setPage(p => p + 1); window.scrollTo(0, 0); }}>Next ›</button>
                <span className="pg-info">Page {page} / {totalPages}</span>
              </div>
            )}
          </>
        );
      })()}
      {modal && <ArticleModal article={modal} onClose={() => setModal(null)} />}
    </div>
  );
}

/* ═══════════════════════════════ ARTICLE PAGE ═══════════════════════════════ */
function ArticlePage() {
  const { slug } = useParams();
  const [art, setArt] = useState(null);
  const [related, setRelated] = useState([]);
  const [comments, setComments] = useState([]);
  const [hasLiked, setHasLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [form, setForm] = useState({ name: '', email: '', text: '' });
  const [cMsg, setCMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [commentPopupErr, setCommentPopupErr] = useState('');
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState('');
  const [commentToDelete, setCommentToDelete] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const ttsText = art ? `${art.title}. ${art.excerpt || ''}. ${art.content || ''}` : '';
  const tts = useTTS(ttsText);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const r = await api.get(`/articles/${slug}`);
        if (!r.data?.success) { setNotFound(true); return; }
        setArt(r.data.data);
        setLikes(r.data.data.likes || 0);
        api.get('/articles?status=published&limit=6').then(r2 => { if (r2.data?.success) setRelated((r2.data.data || []).filter(a => a.slug !== slug).slice(0, 3)); });
        api.get(`/comments/article/${r.data.data.id}`).then(r3 => { if (r3.data?.success) setComments(r3.data.data || []); });
      } catch { setNotFound(true); }
      finally { setLoading(false); }
    })();
  }, [slug]);

  const submitComment = async e => {
    e.preventDefault();
    const nm = user ? user.name : form.name;
    const em = user ? user.email : form.email;
    if (!form.text.trim() || !nm || !em) return;
    try {
      await api.post('/comments', { article_id: art?.id, author_name: nm, author_email: em, content: form.text });
      setCMsg('Comment posted successfully! Pending moderation approval.');
      setForm({ name: '', email: '', text: '' });
      setTimeout(() => setCMsg(''), 4000);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to post comment.';
      if (msg.toLowerCase().includes('article not found') || err.response?.status === 404) {
        setCommentPopupErr('Article not found. This article may have been removed.');
        setTimeout(() => setCommentPopupErr(''), 5000);
      } else {
        setCMsg(msg);
      }
    }
  };

  const submitEdit = async (commentId) => {
    if (!editContent.trim()) return;
    try {
      await api.put(`/comments/${commentId}`, { content: editContent.trim() });
      setComments(prev => prev.map(c => c.id === commentId ? { ...c, content: editContent.trim(), isEdited: 1 } : c));
      setEditingCommentId(null);
    } catch (err) {
      alert('Failed to edit comment: ' + (err.response?.data?.message || err.message));
    }
  };

  const initiateDelete = (commentId) => {
    setCommentToDelete(commentId);
  };

  const confirmDeleteComment = async () => {
    if (!commentToDelete) return;
    const cid = commentToDelete;
    setCommentToDelete(null);
    try {
      await api.delete(`/comments/${cid}`);
      setComments(prev => prev.filter(c => c.id !== cid));
      setDeleteSuccessMsg('Your comment was successfully removed.');
      setTimeout(() => setDeleteSuccessMsg(''), 4000);
    } catch (err) {
      setCommentPopupErr('Failed to delete comment: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleLike = async () => {
    if (hasLiked) return;
    try {
      await api.post(`/articles/${art.id}/like`);
      setLikes(prev => prev + 1);
      setHasLiked(true);
    } catch { }
  };

  if (loading) return <div className="page-loader"><div className="spin" /><span>Loading article…</span></div>;


  if (notFound) return (
    <div className="site-wrap">
      <div className="article-not-found">
        <div className="anf-icon">📰</div>
        <h1 className="anf-title">Article Not Found</h1>
        <p className="anf-message">The article <code className="anf-slug">/{slug}</code> doesn't exist or may have been removed.</p>
        <div className="anf-actions">
          <button className="btn-primary" onClick={() => navigate(-1)}><ArrowLeft size={14} /> Go Back</button>
          <button className="btn-outline" onClick={() => navigate('/')}>Take me Home</button>
        </div>
      </div>
    </div>
  );

  if (!art) return null;
  const readTime = Math.max(1, Math.ceil((art.content?.split(' ').length || 0) / 200));

  return (
    <div className="site-wrap">
      {commentToDelete && (
        <div className="lockout-overlay" onClick={() => setCommentToDelete(null)} style={{ zIndex: 9999 }}>
          <div className="lockout-modal" onClick={e => e.stopPropagation()} style={{ textAlign: 'center', maxWidth: '380px' }}>
            <div className="lockout-icon" style={{ background: 'rgba(225, 29, 72, 0.1)', color: 'var(--accent-red)' }}><AlertCircle size={28} /></div>
            <h3 className="lockout-title" style={{ color: 'var(--text-main)', marginTop: '1rem', fontSize: '1.4rem' }}>Delete Comment?</h3>
            <p className="lockout-message" style={{ marginBottom: '1.8rem', color: 'var(--text-dim)' }}>Are you absolute sure you want to delete this comment? This action cannot be officially undone.</p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn-outline" style={{ flex: 1 }} onClick={() => setCommentToDelete(null)}>Cancel</button>
              <button className="btn-primary" style={{ flex: 1, background: 'var(--accent-red)', color: 'white' }} onClick={confirmDeleteComment}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
      {deleteSuccessMsg && (
        <div className="lockout-overlay" onClick={() => setDeleteSuccessMsg('')} style={{ zIndex: 9999 }}>
          <div className="lockout-modal" onClick={e => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <div className="lockout-icon" style={{ background: 'rgba(5, 150, 105, 0.1)', color: 'var(--accent-green)' }}><CheckCircle size={28} /></div>
            <h3 className="lockout-title" style={{ color: 'var(--text-main)', marginTop: '1rem' }}>Comment Deleted</h3>
            <p className="lockout-message" style={{ marginBottom: '1.5rem' }}>{deleteSuccessMsg}</p>
            <button className="btn-primary" onClick={() => setDeleteSuccessMsg('')}>Close</button>
          </div>
        </div>
      )}
      {commentPopupErr && (
        <div className="lockout-overlay" onClick={() => setCommentPopupErr('')}>
          <div className="lockout-modal" onClick={e => e.stopPropagation()}>
            <div className="lockout-icon">💬</div>
            <h3 className="lockout-title" style={{ color: '#f59e0b' }}>Comment Failed</h3>
            <p className="lockout-message">{commentPopupErr}</p>
            <button className="lockout-close-btn" style={{ background: '#f59e0b' }} onClick={() => setCommentPopupErr('')}>OK, Got It</button>
          </div>
        </div>
      )}
      <button className="back-btn" onClick={() => navigate(-1)}><ArrowLeft size={14} />Back</button>
      <div className="article-layout">
        <main className="article-main">
          <header className="article-header">
            <div className="article-flags">
              {art.is_breaking && <span className="tag-break pulse-dot">● Breaking</span>}
              {art.is_featured && <span className="tag-featured">Featured</span>}
              {art.category_name && <span className="art-cat-label" style={{ color: art.category_color || '#dc2626' }}>{art.category_name}</span>}
            </div>
            <h1 className="article-headline">{art.title}</h1>
            {art.excerpt && <p className="article-lead">{art.excerpt}</p>}
            <div className="article-byline">
              <div className="byline-av">{(art.author_name || 'S')[0]}</div>
              <div className="byline-info">
                <span className="byline-name">{art.author_name || 'Staff Reporter'}</span>
                <div className="byline-meta">
                  <Clock size={11} />{new Date(art.published_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  <span>·</span><Eye size={11} />{art.views} views
                  <span>·</span><FileText size={11} />{readTime} min read
                </div>
              </div>
              <div className="byline-tts">
                <button className={`tts-btn${tts.speaking && !tts.paused ? ' tts-active' : ''}`} onClick={tts.toggle}>
                  {!tts.speaking ? <><Play size={12} />Listen</> : tts.paused ? <><Play size={12} />Resume</> : <><Pause size={12} />Pause</>}
                </button>
                {tts.speaking && <button className="tts-btn" onClick={tts.stop}><VolumeX size={12} />Stop</button>}
              </div>
            </div>
          </header>

          {art.featured_image && (
            <div className="article-img-wrap"><img src={art.featured_image} alt={art.title} referrerPolicy="no-referrer" onError={(e) => { e.target.style.display = 'none'; }} /></div>
          )}

          <div className="article-body quill-content" dangerouslySetInnerHTML={{
            __html: (() => {
              if (!art.content) return '';
              let text = art.content.replace(/(?:\.\.\.|…)?\s*\[\+\d+\s*chars\]/gi, '');
              if (!text.includes('<p>') && !text.includes('<div') && !text.includes('<br')) {
                return text.split(/\n+/).filter(p => p.trim() !== '').map(p => `<p>${p.trim()}</p>`).join('');
              }
              return text.replace(/<p>\s*<\/p>/gi, '').replace(/<p><br\s*\/?><\/p>/gi, '');
            })()
          }} />

          <div className="article-actions-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '2rem', padding: '1.5rem', background: 'var(--bg-hover)', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button onClick={handleLike} disabled={hasLiked} className={`btn-primary ${hasLiked ? 'liked' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: hasLiked ? 'var(--accent-green)' : '', cursor: hasLiked ? 'default' : 'pointer' }}>
                <ThumbsUp size={18} fill={hasLiked ? 'currentColor' : 'none'} />
                {hasLiked ? 'Liked!' : 'Like this Article'}
              </button>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-dim)', fontWeight: '600' }}>
                {likes} {likes === 1 ? 'Like' : 'Likes'}
              </div>
            </div>

            {art.is_trending && (
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-red)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(225, 29, 72, 0.1)', padding: '0.5rem 1rem', borderRadius: '100px' }}>
                <TrendingUp size={14} /> Trending Content
              </div>
            )}
          </div>

          <section className="comments-section">
            <h3 className="comments-heading"><Bell size={16} />Comments ({comments.length})</h3>
            <form className="comment-form" onSubmit={submitComment}>
              {!user && (
                <div className="form-row-2">
                  <div className="field"><label>Name *</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Your name" /></div>
                  <div className="field"><label>Email *</label><input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required placeholder="your@email.com" /></div>
                </div>
              )}
              <div className="field">
                <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '0.6rem', display: 'block' }}>Comment *</label>
                <textarea className="pro-comment-input" rows={4} value={form.text} onChange={e => setForm(f => ({ ...f, text: e.target.value }))} required placeholder="Share your insights and perspectives…" />
              </div>
              {cMsg && (
                <div style={{ background: cMsg.includes('successfully') ? 'rgba(5, 150, 105, 0.1)' : 'rgba(225,29,72,0.1)', color: cMsg.includes('successfully') ? 'var(--accent-green)' : 'var(--accent-red)', border: `1px solid ${cMsg.includes('successfully') ? 'rgba(5, 150, 105, 0.3)' : 'rgba(225,29,72,0.3)'}`, padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem', fontWeight: '700', fontSize: '0.85rem' }}>
                  {cMsg.includes('successfully') ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                  <span>{cMsg}</span>
                </div>
              )}
              <button className="btn-primary" type="submit">Post Comment</button>
            </form>
            <div className="comment-list">
              {comments.map(c => (
                <div className="comment-item" key={c.id}>
                  <div className="comment-av">{(c.author_name || 'A')[0].toUpperCase()}</div>
                  <div className="comment-content" style={{ width: '100%' }}>
                    <div className="comment-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong>{c.author_name}</strong>
                        <span className="comment-date">{new Date(c.createdAt || c.created_at).toLocaleDateString()}</span>
                        {c.isEdited ? <span className="comment-edited-tag" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '6px', fontStyle: 'italic' }}>(edited)</span> : null}
                      </div>
                      {user && user.email === c.author_email && (
                        <div style={{ display: 'flex', gap: '0.8rem' }}>
                          <button className="btn-edit-comment" onClick={() => { setEditingCommentId(c.id); setEditContent(c.content); }} style={{ background: 'transparent', border: 'none', color: 'var(--text-dim)', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline' }}>Edit</button>
                          <button className="btn-delete-comment" onClick={() => initiateDelete(c.id)} style={{ background: 'transparent', border: 'none', color: 'var(--accent-red)', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline' }}>Delete</button>
                        </div>
                      )}
                    </div>
                    {editingCommentId === c.id ? (
                      <div className="comment-edit-box" style={{ marginTop: '0.8rem', background: 'var(--bg-hover)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-main)' }}>
                        <textarea className="pro-comment-input" rows={3} value={editContent} onChange={e => setEditContent(e.target.value)} placeholder="Update your comment..." />
                        <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.8rem' }}>
                          <button className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => submitEdit(c.id)}>Save Changes</button>
                          <button className="btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => setEditingCommentId(null)}>Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <p className="comment-text">{c.content}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>

        <aside className="article-sidebar">
          {related.length > 0 && (
            <div className="sidebar-widget sticky-widget">
              <div className="widget-head"><Hash size={13} />More Stories</div>
              {related.map(r => (
                <Link to={`/article/${r.slug}`} key={r.id} className="related-item">
                  {r.featured_image && <img src={r.featured_image} alt="" />}
                  <div className="related-item-body">
                    <h4 className="wi-title">{r.title}</h4>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

/* ═══════════════════════════════ AUTH PAGE ═══════════════════════════════ */
/* ═══════════════════════════════ AUTH PAGE ═══════════════════════════════ */
function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot' | 'reset' | 'verify'
  const [form, setForm] = useState({ username: '', email: '', password: '', token: '' });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [lockout, setLockout] = useState(null); // { message, lockedUntil }
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const m = params.get('message');
    if (m) setErr(m);
  }, [location]);

  if (user) return <Navigate to={user.role === 'admin' || user.role === 'editor' ? '/dashboard' : '/'} replace />;
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault(); setErr(''); setMsg(''); setLoading(true);
    try {
      if (mode === 'forgot') {
        const r = await api.post('/auth/forgot-password', { email: form.email });
        if (r.data?.success) {
          setMsg(r.data.message);
          setMode('reset');
        } else setErr(r.data?.message || 'Error occurred');
      } else if (mode === 'reset') {
        const r = await api.post('/auth/reset-password', { email: form.email, token: form.token, newPassword: form.password });
        if (r.data?.success) {
          setMsg('Password reset successfully! Please sign in.');
          setTimeout(() => {
            setMode('login');
            setForm(f => ({ ...f, password: '', token: '' }));
            setMsg('');
          }, 2000);
        } else setErr(r.data?.message || 'Error occurred');
      } else if (mode === 'verify') {
        const r = await api.post('/auth/verify-email', { email: form.email, token: form.token });
        if (r.data?.success) {
          const { token, user: u } = r.data.data;
          setMsg('Email verified! Redirecting...');
          setTimeout(() => {
            login(u, token);
            if (u.role === 'admin' || u.role === 'editor') navigate('/dashboard');
            else navigate('/');
          }, 1500);
        } else setErr(r.data?.message || 'Invalid code');
      } else {
        const ep = mode === 'login' ? '/auth/login' : '/auth/register';
        const payload = mode === 'login' ? { email: form.email, password: form.password } : form;
        const r = await api.post(ep, payload);
        if (r.data?.success) {
          if (r.data.requireVerification) {
            setMsg('Account created. Check email for code.');
            setTimeout(() => { setMode('verify'); setMsg(''); }, 1500);
          } else {
            const { token, user: u } = r.data.data;
            setMsg('Login successful! Redirecting...');
            setTimeout(() => {
              login(u, token);
              if (u.role === 'admin' || u.role === 'editor') navigate('/dashboard');
              else navigate('/');
            }, 1500);
          }
        } else setErr(r.data?.message || 'Something went wrong.');
      }
    } catch (e) {
      const data = e.response?.data;
      if (data?.isLocked) {
        setLockout({ message: data.message, lockedUntil: data.lockedUntil });
      } else {
        setErr(data?.message || 'Cannot connect to server.');
      }
    }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-glow-orb" />

      {/* ── LOCKOUT POPUP ─────────────────────────────── */}
      {lockout && (
        <div className="lockout-overlay">
          <div className="lockout-modal">
            <div className="lockout-icon">🔒</div>
            <h3 className="lockout-title">Account Temporarily Locked</h3>
            <p className="lockout-message">{lockout.message}</p>
            {lockout.lockedUntil && (
              <p className="lockout-until">
                Locked until: <strong>{new Date(lockout.lockedUntil).toLocaleTimeString()}</strong>
              </p>
            )}
            <button className="lockout-close-btn" onClick={() => setLockout(null)}>
              OK, I Understand
            </button>
          </div>
        </div>
      )}

      <div className="auth-card">
        <Link to="/" className="auth-logo">
          <div className="brand-mark"><Globe size={16} /></div>
          <span className="brand-wordmark">PulseNews</span>
        </Link>

        {(mode === 'login' || mode === 'register') && (
          <div className="auth-tabs">
            <button className={`auth-tab-btn${mode === 'login' ? ' on' : ''}`} onClick={() => { setMode('login'); setErr(''); setMsg(''); }}>Sign In</button>
            <button className={`auth-tab-btn${mode === 'register' ? ' on' : ''}`} onClick={() => { setMode('register'); setErr(''); setMsg(''); }}>Register</button>
          </div>
        )}

        <h2 className="auth-heading">
          {mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create an account' : mode === 'forgot' ? 'Reset Password' : mode === 'verify' ? 'Check Your Email' : 'Enter Reset Code'}
        </h2>

        {err && <div className="auth-error"><AlertCircle size={14} /><span>{err}</span></div>}
        {msg && <div className="auth-error" style={{ background: 'var(--brand-light)', color: 'var(--brand-primary)', border: '1px solid var(--brand-primary)' }}><AlertCircle size={14} /><span>{msg}</span></div>}

        <form onSubmit={submit} className="auth-form">
          {mode === 'register' && <div className="field"><label>Username</label><input value={form.username} onChange={set('username')} required minLength={3} placeholder="johndoe" /></div>}

          {(mode === 'login' || mode === 'register' || mode === 'forgot' || mode === 'reset' || mode === 'verify') &&
            <div className="field" style={{ display: mode === 'verify' ? 'none' : 'block' }}><label>Email</label><input type="email" value={form.email} onChange={set('email')} required={mode !== 'verify'} placeholder="you@example.com" disabled={mode === 'reset'} /></div>
          }

          {mode === 'reset' && (
            <div className="field"><label>Reset Token</label><input value={form.token} onChange={set('token')} required placeholder="Enter 6-digit code" /></div>
          )}

          {mode === 'verify' && (
            <div className="field">
              <label style={{ textAlign: 'center', display: 'block' }}>Verification Code</label>
              <input value={form.token} onChange={set('token')} required placeholder="------" style={{ textAlign: 'center', fontSize: '1.6rem', letterSpacing: '12px', fontWeight: 'bold', padding: '1rem', outline: '2px solid var(--brand-primary)', background: 'var(--bg-lighter)' }} maxLength={6} />
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '1rem', textAlign: 'center', lineHeight: '1.5' }}>We sent a 6-digit code to <strong style={{ color: 'var(--text-main)', padding: '2px 6px', background: 'var(--bg-main)', borderRadius: '4px' }}>{form.email}</strong>.<br />Please enter it below to verify your account.</p>
            </div>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'reset') && (
            <div className="field">
              <label className="split-label"><span>{mode === 'reset' ? 'New Password' : 'Password'}</span> {mode === 'login' && <span className="forgot-lnk" onClick={() => setMode('forgot')}>Forgot?</span>}</label>
              <input type="password" value={form.password} onChange={set('password')} required minLength={8} placeholder="Minimum 8 characters" />
            </div>
          )}

          <button className="auth-submit-btn" type="submit" disabled={loading}>
            {loading && <span className="spin-sm" />}
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : mode === 'forgot' ? 'Send Reset Code' : mode === 'verify' ? 'Verify Account' : 'Reset Password'}
          </button>

          {(mode === 'forgot' || mode === 'reset' || mode === 'verify') && (
            <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <span className="forgot-lnk" onClick={() => { setMode('login'); setErr(''); setMsg(''); }}>{mode === 'verify' ? '← Use a different account' : '← Back to Login'}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

/* ═══════════════════════════════ BROWSE ═══════════════════════════════ */
function BrowsePage() {
  const location = useLocation();
  const q = new URLSearchParams(location.search).get('q') || '';
  const [results, setResults] = useState([]);
  const [cats, setCats] = useState([]);
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  useEffect(() => { api.get('/categories').then(r => { if (r.data?.success) setCats(r.data.data || []); }); }, []);


  useEffect(() => {
    if (!q) return;
    setLoading(true);
    let matchedCat = null;
    if (cats.length > 0) {
      matchedCat = cats.find(c => c.name.toLowerCase() === q.toLowerCase());
    }
    const endpoint = matchedCat
      ? `/articles?category=${encodeURIComponent(matchedCat.slug)}&status=published&limit=100`
      : `/articles?search=${encodeURIComponent(q)}&status=published&limit=100`;

    api.get(endpoint)
      .then(r => { if (r.data?.success) setResults(r.data.data || []); setPage(1); })
      .finally(() => setLoading(false));
  }, [q, cats]);
  return (
    <div className="site-wrap">
      <div className="page-header">
        <h1 className="page-title">{q ? `Search: "${q}"` : 'Browse Topics'}</h1>
      </div>

      {!q && cats.length > 0 && (
        <div className="topics-grid">
          {cats.map(c => (
            <button key={c.id} className="topic-card" onClick={() => navigate(`/search?q=${c.name}`)}>
              <span className="topic-card-dot" style={{ background: c.color }} />
              <div><strong>{c.name}</strong><small>{c.article_count || 0} articles</small></div>
              <ChevronRight size={14} className="topic-arrow" />
            </button>
          ))}
        </div>
      )}
      {loading ? <div className="card-grid">{[...Array(6)].map((_, i) => <Sk key={i} h={260} />)}</div> : (() => {
        const totalPages = Math.max(1, Math.ceil(results.length / PER_PAGE));
        const pagedResults = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);
        return (
          <>
            <div className="card-grid">
              {pagedResults.map(a => (
                <Link to={`/article/${a.slug}`} key={a.id} className="news-card">
                  {a.featured_image && <div className="news-card-img"><img src={a.featured_image} alt="" /></div>}
                  <div className="news-card-body">
                    <span className="art-cat-label">{a.category_name}</span>
                    <h3 className="news-card-title">{a.title}</h3>
                    <p className="news-card-excerpt">{a.excerpt}</p>
                    <div className="art-meta-row art-meta-spread">
                      <span><Clock size={10} />{new Date(a.published_at).toLocaleDateString()}</span>
                      <BookmarkButton article={a} />
                    </div>
                  </div>
                </Link>
              ))}
              {results.length === 0 && q && !loading && <div className="empty-msg" style={{ gridColumn: '1/-1' }}><Search size={36} /><p>No results for "{q}"</p></div>}
            </div>
            {totalPages > 1 && (
              <div className="pagination" style={{ marginTop: '2rem' }}>
                <button className="pg-btn" disabled={page === 1} onClick={() => { setPage(p => p - 1); window.scrollTo(0, 0); }}>‹ Prev</button>
                <div className="pg-pages">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                    <button key={n} className={`pg-btn${n === page ? ' pg-active' : ''}`} onClick={() => setPage(n)}>{n}</button>
                  ))}
                </div>
                <button className="pg-btn" disabled={page === totalPages} onClick={() => { setPage(p => p + 1); window.scrollTo(0, 0); }}>Next ›</button>
                <span className="pg-info">Page {page} / {totalPages}</span>
              </div>
            )}
          </>
        );
      })()}
    </div>
  );
}

/* ═══════════════════════════════ DASHBOARD ═══════════════════════════════ */
function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [page, setPage] = useState('overview');
  const [articles, setArticles] = useState([]);
  const [artPage, setArtPage] = useState(1);
  const ART_PER_PAGE = 10;
  const [livePage, setLivePage] = useState(1);
  const [commentPage, setCommentPage] = useState(1);
  const LIVE_PER_PAGE = 10;
  const COM_PER_PAGE = 10;
  const [live, setLive] = useState([]);
  const [users, setUsers] = useState([]);
  const [cats, setCats] = useState([]);
  const [comments, setComments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [toast, setToast] = useState(null);
  const [fetchingExternal, setFetchingExternal] = useState(false);
  const [syncStatus, setSyncStatus] = useState(null);

  const blank = { title: '', excerpt: '', content: '', category_id: '', featured_image: '', status: 'published', is_breaking: false, is_featured: false };
  const [artF, setArtF] = useState(blank);
  const [liveF, setLiveF] = useState({ title: '', content: '', link: '' });

  const blankCat = { name: '', description: '', color: '#e63946' };
  const [catF, setCatF] = useState(blankCat);
  const [showCatForm, setShowCatForm] = useState(false);
  const [editCatId, setEditCatId] = useState(null);

  const blankUser = { name: '', email: '', password: '', role: 'editor' };
  const [showUserForm, setShowUserForm] = useState(false);
  const [userF, setUserF] = useState(blankUser);
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [roleEditVal, setRoleEditVal] = useState('');

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  const load = useCallback(async () => {
    const [a, l, c, cm] = await Promise.allSettled([
      api.get('/articles?limit=500&status=all'),
      api.get('/live-news'),
      api.get('/categories'),
      api.get('/comments?limit=500'),
    ]);
    // Always ensure arrays — never let non-array crash the component
    if (a.status === 'fulfilled') {
      const d = a.value.data;
      setArticles(Array.isArray(d?.data) ? d.data : []);
    }
    if (l.status === 'fulfilled') {
      const d = l.value.data;
      setLive(Array.isArray(d?.data) ? d.data : []);
    }
    if (c.status === 'fulfilled') {
      const d = c.value.data;
      setCats(Array.isArray(d?.data) ? d.data : []);
    }
    if (cm.status === 'fulfilled') {
      const d = cm.value.data;
      setComments(Array.isArray(d?.data) ? d.data : []);
    }
    if (user?.role === 'admin') {
      api.get('/users').then(r => {
        const d = r.data;
        setUsers(Array.isArray(d?.data) ? d.data : []);
      }).catch(() => { });
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const saveArt = async () => {
    if (!artF.title || !artF.content || !artF.category_id) { showToast('Title, content & category required', 'error'); return; }
    try {
      if (editId) await api.put(`/articles/${editId}`, artF);
      else await api.post('/articles', artF);
      showToast(editId ? 'Article updated!' : 'Article published!');
      setShowForm(false); setEditId(null); setArtF(blank); load();
    } catch (e) { showToast(e.response?.data?.message || 'Save failed', 'error'); }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (res.data?.success) {
        setArtF(f => ({ ...f, featured_image: res.data.url }));
        showToast('Image uploaded & compressed securely!');
      }
    } catch (err) {
      showToast('Image upload failed', 'error');
    } finally { setUploading(false); }
  };

  const delArt = async id => {
    if (!window.confirm('Delete this article?')) return;
    try { await api.delete(`/articles/${id}`); showToast('Article deleted'); load(); }
    catch { showToast('Delete failed', 'error'); }
  };

  const startEdit = a => {
    setArtF({ title: a.title, excerpt: a.excerpt || '', content: a.content || '', category_id: a.category_id || '', featured_image: a.featured_image || '', status: a.status, is_breaking: !!a.is_breaking, is_featured: !!a.is_featured });
    setEditId(a.id); setShowForm(true); setPage('articles');
  };

  const saveCat = async () => {
    if (!catF.name) { showToast('Category name required', 'error'); return; }
    try {
      if (editCatId) await api.put(`/categories/${editCatId}`, catF);
      else await api.post('/categories', catF);
      showToast(editCatId ? 'Category updated!' : 'Category created!');
      setShowCatForm(false); setEditCatId(null); setCatF(blankCat); load();
    } catch (e) { showToast(e.response?.data?.message || 'Failed', 'error'); }
  };

  const delCat = async id => {
    if (!window.confirm('Delete category?')) return;
    try { await api.delete(`/categories/${id}`); showToast('Deleted'); load(); }
    catch { showToast('Cannot delete category with active articles', 'error'); }
  };

  const startEditCat = c => {
    setCatF({ name: c.name, description: c.description || '', color: c.color || '#e63946' });
    setEditCatId(c.id); setShowCatForm(true); setPage('categories');
  };

  const addLive = async () => {
    if (!liveF.title || !liveF.content) { showToast('Title & content required', 'error'); return; }
    try { await api.post('/live-news', liveF); showToast('Alert broadcast!'); setLiveF({ title: '', content: '', link: '' }); load(); }
    catch { showToast('Broadcast failed', 'error'); }
  };

  const delLive = async id => {
    try { await api.delete(`/live-news/${id}`); showToast('Alert removed'); load(); }
    catch { showToast('Failed', 'error'); }
  };

  const published = articles.filter(a => a.status === 'published').length;
  const drafts = articles.filter(a => a.status === 'draft').length;
  const pendingCom = comments.filter(c => !c.isApproved).length;

  const handleApprove = async (id, approved) => {
    try {
      await api.patch(`/comments/${id}/approve`, { approved });
      showToast(approved ? 'Comment approved!' : 'Comment rejected!');
      load();
    } catch { showToast('Action failed', 'error'); }
  };

  const deleteComment = async (id) => {
    if (!window.confirm('Delete this comment completely?')) return;
    try { await api.delete(`/comments/${id}`); showToast('Deleted'); load(); }
    catch { showToast('Delete failed', 'error'); }
  };

  const NAV = [
    { k: 'overview', I: BarChart2, label: 'Overview' },
    { k: 'analytics', I: TrendingUp, label: 'Analytics' },
    { k: 'articles', I: FileText, label: 'Articles' },
    { k: 'comments', I: MessageSquare, label: pendingCom > 0 ? `Comments (${pendingCom})` : 'Comments' },
    { k: 'live', I: Activity, label: 'Live Alerts' },
    ...(user?.role === 'admin' ? [
      { k: 'moderation', I: Inbox, label: 'Moderation Queue' },
      { k: 'users', I: Users, label: 'Users' },
      { k: 'categories', I: Tag, label: 'Categories' }
    ] : []),
  ];

  return (
    <div className="cms-root">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Sidebar */}
      <aside className="cms-sidebar">
        <div className="cms-sidebar-top">
          <Link to="/" className="cms-logo"><div className="brand-mark"><Globe size={15} /></div><span>PulseNews</span></Link>
          <span className="cms-role-badge">{user?.role === 'admin' ? 'Administrator' : 'Editor'}</span>
        </div>
        <nav className="cms-nav">
          {NAV.map(({ k, I, label }) => (
            <button key={k} className={`cms-nav-btn${page === k ? ' active' : ''}`} onClick={() => { setPage(k); setShowForm(false); }}>
              <I size={15} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="cms-sidebar-footer">
          <Link to="/" className="cms-view-site"><Globe size={13} />View Site</Link>
          <button className="cms-logout-btn" onClick={() => { logout(); navigate('/'); }}><LogOut size={14} />Sign Out</button>
        </div>
      </aside>

      {/* Main */}
      <div className="cms-main">
        {/* Top bar */}
        <div className="cms-topbar">
          <div className="cms-topbar-left">
            {showForm && page === 'articles' ? (
              <><button className="back-btn" onClick={() => { setShowForm(false); setEditId(null); setArtF(blank); }}><ArrowLeft size={14} />Articles</button><h1 className="cms-page-title">{editId ? 'Edit Article' : 'New Article'}</h1></>
            ) : (
              <h1 className="cms-page-title">{NAV.find(n => n.k === page)?.label}</h1>
            )}
          </div>
          <div className="cms-topbar-right">
            {page === 'articles' && !showForm && (
              <button className="btn-primary" onClick={() => { setShowForm(true); setEditId(null); setArtF(blank); }}><PlusCircle size={14} />New Article</button>
            )}
            <div className="cms-user-chip">
              <div className="cms-av">{user?.name?.[0]?.toUpperCase()}</div>
              <div><p className="cms-uname">{user?.name}</p><p className="cms-urole">{user?.role}</p></div>
            </div>
          </div>
        </div>

        <div className="cms-content">

          {/* ── OVERVIEW ── */}
          {page === 'overview' && (
            <>
              <div className="stats-row">
                <div className="stat-tile">
                  <div className="stat-tile-icon"><FileText size={16} /></div>
                  <div><div className="stat-tile-num">{articles.length}</div><div className="stat-tile-lbl">Total Articles</div></div>
                </div>
                <div className="stat-tile">
                  <div className="stat-tile-icon" style={{ color: '#16a34a' }}><CheckCircle size={16} /></div>
                  <div><div className="stat-tile-num">{published}</div><div className="stat-tile-lbl">Published</div></div>
                </div>
                <div className="stat-tile">
                  <div className="stat-tile-icon" style={{ color: '#f59e0b' }}><Edit3 size={16} /></div>
                  <div><div className="stat-tile-num">{drafts}</div><div className="stat-tile-lbl">Drafts</div></div>
                </div>
                <div className="stat-tile">
                  <div className="stat-tile-icon" style={{ color: '#e63946' }}><Activity size={16} /></div>
                  <div><div className="stat-tile-num">{Array.isArray(live) ? live.length : 0}</div><div className="stat-tile-lbl">Live Alerts</div></div>
                </div>
                <div className="stat-tile">
                  <div className="stat-tile-icon" style={{ color: '#7c3aed' }}><Eye size={16} /></div>
                  <div><div className="stat-tile-num">{articles.reduce((s, a) => s + (a.views || 0), 0)}</div><div className="stat-tile-lbl">Total Views</div></div>
                </div>
                {user?.role === 'admin' && (
                  <div className="stat-tile">
                    <div className="stat-tile-icon" style={{ color: '#0ea5e9' }}><Users size={16} /></div>
                    <div><div className="stat-tile-num">{users.length}</div><div className="stat-tile-lbl">Users</div></div>
                  </div>
                )}
              </div>

              <div className="overview-cols">
                <div className="cms-panel">
                  <div className="cms-panel-head"><h3>Recent Articles</h3><button className="panel-action" onClick={() => setPage('articles')}>View all →</button></div>
                  <table className="cms-table">
                    <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Views</th></tr></thead>
                    <tbody>
                      {articles.slice(0, 8).map(a => (
                        <tr key={a.id}><td className="td-primary">{a.title}</td><td className="td-muted">{a.category_name || '—'}</td><td><span className={`status-dot ${a.status}`}>{a.status}</span></td><td className="td-muted">{a.views || 0}</td></tr>
                      ))}
                      {articles.length === 0 && <tr><td colSpan={4} className="td-empty">No articles yet. Go to Articles → New Article.</td></tr>}
                    </tbody>
                  </table>
                </div>

                <div className="cms-panel">
                  <div className="cms-panel-head"><h3>Live Alerts</h3><button className="panel-action" onClick={() => setPage('live')}>Manage →</button></div>
                  {!Array.isArray(live) || live.length === 0 ? <div className="cms-empty"><Activity size={24} /><p>No active alerts</p></div> : live.slice(0, 6).map(n => (
                    <div className="ov-live-row" key={n.id}><span className="ov-live-dot" /><span>{n.title}</span></div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── ANALYTICS ── */}
          {page === 'analytics' && (() => {
            const sorted = [...articles].sort((a, b) => (b.views || 0) - (a.views || 0));
            const top8 = sorted.slice(0, 8);
            const maxV = Math.max(1, top8[0]?.views || 1);
            const catMap = {};
            articles.forEach(a => { const c = a.category_name || 'Uncategorised'; catMap[c] = (catMap[c] || 0) + 1; });
            const catArr = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
            const totalCat = catArr.reduce((s, [, c]) => s + c, 0);
            const totalViews = articles.reduce((s, a) => s + (a.views || 0), 0);
            const avgViews = articles.length ? Math.round(totalViews / articles.length) : 0;
            const breaking = articles.filter(a => a.is_breaking).length;
            const featured = articles.filter(a => a.is_featured).length;
            const published = articles.filter(a => a.status === 'published').length;
            const drafts = articles.filter(a => a.status === 'draft').length;
            // Donut chart
            const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#e63946', '#8b5cf6', '#f43f5e', '#06b6d4'];
            const r = 54, cx = 70, cy = 70, circ = 2 * Math.PI * r;
            let off = 0;
            const segs = catArr.map(([cat, count], i) => { const dash = count / totalCat * circ; const s = { cat, count, dash, offset: off, color: COLORS[i % COLORS.length] }; off += dash; return s; });
            // Bar chart SVG dimensions
            const bW = 28, bGap = 12, chartH = 110;
            const svgW = Math.max(260, top8.length * (bW + bGap) + 20);
            return (
              <>
                {/* KPI strip */}
                <div className="an-kpi-row">
                  {[
                    { v: totalViews.toLocaleString(), l: 'Total Views', c: '#6366f1', I: Eye },
                    { v: avgViews, l: 'Avg Views/Article', c: '#0ea5e9', I: TrendingUp },
                    { v: published, l: 'Published', c: '#10b981', I: CheckCircle },
                    { v: drafts, l: 'Drafts', c: '#f59e0b', I: Edit3 },
                    { v: breaking, l: 'Breaking', c: '#e63946', I: Zap },
                    { v: featured, l: 'Featured', c: '#8b5cf6', I: Star },
                  ].map(({ v, l, c, I }) => (
                    <div className="an-kpi" key={l}>
                      <div className="an-kpi-icon" style={{ background: `${c}18`, color: c }}><I size={14} /></div>
                      <div className="an-kpi-val">{v}</div>
                      <div className="an-kpi-lbl">{l}</div>
                    </div>
                  ))}
                </div>

                <div className="an-charts-row">
                  {/* SVG Vertical Bar Chart */}
                  <div className="cms-panel">
                    <div className="cms-panel-head"><h3>Views per Article</h3><span className="an-tag">Top {top8.length}</span></div>
                    {top8.length === 0
                      ? <div className="cms-empty"><TrendingUp size={18} /><p>No view data yet</p></div>
                      : <div className="an-barchart-wrap">
                        <svg viewBox={`0 0 ${svgW} ${chartH + 44}`} style={{ width: '100%', height: `${chartH + 44}px`, overflow: 'visible' }}>
                          {/* horizontal grid lines */}
                          {[0, .25, .5, .75, 1].map(f => (
                            <g key={f}>
                              <line x1={18} y1={4 + (1 - f) * chartH} x2={svgW} y2={4 + (1 - f) * chartH} stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3,3" />
                              <text x={14} y={8 + (1 - f) * chartH} fontSize="7" fill="var(--text-muted)" textAnchor="end">{Math.round(maxV * f)}</text>
                            </g>
                          ))}
                          {/* bars */}
                          {top8.map((a, i) => {
                            const bH = Math.max(3, Math.round(((a.views || 0) / maxV) * chartH));
                            const x = 20 + i * (bW + bGap), y = 4 + chartH - bH;
                            const color = i === 0 ? '#6366f1' : i < 3 ? '#0ea5e9' : '#38bdf8';
                            const lbl = a.title.slice(0, 7) + (a.title.length > 7 ? '…' : '');
                            return (
                              <g key={a.id}>
                                <rect x={x} y={y} width={bW} height={bH} rx="3" fill={color} opacity="0.9" />
                                <text x={x + bW / 2} y={y - 3} fontSize="7" fill={color} textAnchor="middle" fontWeight="800">{a.views || 0}</text>
                                <text x={x + bW / 2} y={chartH + 20} fontSize="7" fill="var(--text-dim)" textAnchor="middle">{lbl}</text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    }
                  </div>

                  {/* SVG Donut Chart */}
                  <div className="cms-panel">
                    <div className="cms-panel-head"><h3>Category Distribution</h3><span className="an-tag">{articles.length} articles</span></div>
                    {segs.length === 0
                      ? <div className="cms-empty"><Tag size={18} /><p>No categories yet</p></div>
                      : <div className="an-donut-wrap">
                        <svg viewBox="0 0 140 140" style={{ width: '130px', height: '130px', flexShrink: 0 }}>
                          <g transform={`rotate(-90 ${cx} ${cy})`}>
                            <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--bg-hover)" strokeWidth="18" />
                            {segs.map(s => (
                              <circle key={s.cat} cx={cx} cy={cy} r={r} fill="none"
                                stroke={s.color} strokeWidth="18"
                                strokeDasharray={`${s.dash} ${circ}`}
                                strokeDashoffset={-s.offset}
                              />
                            ))}
                          </g>
                          <text x={cx} y={cy - 4} textAnchor="middle" fontSize="20" fontWeight="900" fill="var(--text-main)">{totalCat}</text>
                          <text x={cx} y={cy + 12} textAnchor="middle" fontSize="8" fill="var(--text-muted)" fontWeight="700">ARTICLES</text>
                        </svg>
                        <div className="an-legend">
                          {segs.map(s => (
                            <div className="an-legend-row" key={s.cat}>
                              <span className="an-legend-dot" style={{ background: s.color }} />
                              <span className="an-legend-name">{s.cat}</span>
                              <span className="an-legend-num">{s.count}</span>
                              <span className="an-legend-pct">{Math.round(s.count / totalCat * 100)}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    }
                  </div>
                </div>

                {/* Content performance table */}
                <div className="cms-panel">
                  <div className="cms-panel-head"><h3>Content Performance</h3><span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Ranked by views · all time</span></div>
                  <table className="cms-table">
                    <thead><tr><th style={{ width: '30px' }}>#</th><th>Title</th><th>Category</th><th>Status</th><th>Views</th><th style={{ width: '110px' }}>Share</th><th>Actions</th></tr></thead>
                    <tbody>
                      {sorted.map((a, i) => {
                        const share = totalViews > 0 ? Math.round(((a.views || 0) / totalViews) * 100) : 0;
                        return (
                          <tr key={a.id}>
                            <td style={{ color: i === 0 ? '#6366f1' : i < 3 ? '#0ea5e9' : 'var(--text-muted)', fontWeight: 800, fontSize: '0.78rem' }}>#{i + 1}</td>
                            <td className="td-primary">{a.title}</td>
                            <td className="td-muted">{a.category_name || '—'}</td>
                            <td><span className={`status-dot ${a.status}`}>{a.status}</span></td>
                            <td style={{ fontWeight: 800, color: 'var(--brand-primary)' }}>{(a.views || 0).toLocaleString()}</td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ flex: 1, height: '5px', background: 'var(--bg-hover)', borderRadius: '99px', overflow: 'hidden' }}>
                                  <div style={{ width: `${share}%`, height: '100%', background: '#6366f1', borderRadius: '99px' }} />
                                </div>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, minWidth: '26px' }}>{share}%</span>
                              </div>
                            </td>
                            <td><div className="action-btns">
                              <Link to={`/article/${a.slug}`} target="_blank" className="act-btn" title="View"><Eye size={12} /></Link>
                              <button className="act-btn" onClick={() => startEdit(a)} title="Edit"><Edit3 size={12} /></button>
                            </div></td>
                          </tr>
                        );
                      })}
                      {articles.length === 0 && <tr><td colSpan={7} className="td-empty">No articles yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </>
            );
          })()}

          {/* ── ARTICLES LIST ── */}
          {page === 'articles' && !showForm && (() => {
            const totalPages = Math.max(1, Math.ceil(articles.length / ART_PER_PAGE));
            const pagedArts = articles.slice((artPage - 1) * ART_PER_PAGE, artPage * ART_PER_PAGE);
            const showingFrom = articles.length === 0 ? 0 : (artPage - 1) * ART_PER_PAGE + 1;
            const showingTo = Math.min(artPage * ART_PER_PAGE, articles.length);
            return (
              <div className="cms-panel">
                <div className="cms-panel-head">
                  <h3>All Articles</h3>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-dim)', fontWeight: 600 }}>
                    {articles.length === 0 ? 'No articles yet' : `Showing ${showingFrom}–${showingTo} of ${articles.length} articles`}
                  </span>
                </div>
                <table className="cms-table">
                  <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Views</th><th>Actions</th></tr></thead>
                  <tbody>
                    {pagedArts.map(a => (
                      <tr key={a.id}>
                        <td className="td-primary" title={a.title}>
                          {a.title}
                          {a.status === 'draft' && <span style={{ marginLeft: '6px', fontSize: '0.7rem', background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)', borderRadius: '4px', padding: '1px 6px', fontWeight: 700, verticalAlign: 'middle' }}>DRAFT</span>}
                          {a.is_breaking && <span style={{ marginLeft: '6px', fontSize: '0.68rem', background: 'rgba(225,29,72,0.12)', color: '#e11d48', border: '1px solid rgba(225,29,72,0.25)', borderRadius: '4px', padding: '1px 6px', fontWeight: 800, verticalAlign: 'middle', letterSpacing: '0.04em' }}>🔴 BREAKING</span>}
                        </td>
                        <td className="td-muted">{a.category_name || '—'}</td>
                        <td><span className={`status-dot ${a.status}`}>{a.status}</span></td>
                        <td className="td-muted">{a.views || 0}</td>
                        <td>
                          <div className="action-btns">
                            {a.status === 'published'
                              ? <Link to={`/article/${a.slug}`} target="_blank" className="act-btn view" title="View Live"><Eye size={13} /></Link>
                              : <span className="act-btn" style={{ opacity: 0.3, cursor: 'not-allowed' }} title="Draft — not visible to public"><Eye size={13} /></span>
                            }
                            {/* Bell button: send breaking notification for any published article */}
                            {a.status === 'published' && (
                              <button className="act-btn" title="Send Breaking News Notification to all users"
                                style={{ color: a.is_breaking ? '#e11d48' : 'var(--text-muted)' }}
                                onClick={async () => {
                                  if (!window.confirm(`Send breaking news notification for:\n"${a.title}"\n\nAll users will be notified.`)) return;
                                  try {
                                    const r = await api.post('/notifications/broadcast-breaking', { articleId: a.id });
                                    showToast(`🔔 Notified ${r.data.sent || 0} users!`);
                                  } catch (e) { showToast(e.response?.data?.message || 'Failed to send notification', 'error'); }
                                }}>
                                <Bell size={13} />
                              </button>
                            )}
                            <button className="act-btn edit" onClick={() => startEdit(a)} title="Edit"><Edit3 size={13} /></button>
                            <button className="act-btn del" onClick={() => delArt(a.id)} title="Delete"><Trash2 size={13} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {articles.length === 0 && <tr><td colSpan={5} className="td-empty">No articles yet. Click "New Article" to get started.</td></tr>}
                  </tbody>
                </table>

                {/* ── ALWAYS-VISIBLE PAGINATION FOOTER ── */}
                <div className="pagination">
                  <button className="pg-btn" disabled={artPage === 1} onClick={() => setArtPage(p => p - 1)}>‹ Prev</button>
                  <div className="pg-pages">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                      <button key={n} className={`pg-btn${n === artPage ? ' pg-active' : ''}`} onClick={() => setArtPage(n)}>{n}</button>
                    ))}
                  </div>
                  <button className="pg-btn" disabled={artPage === totalPages} onClick={() => setArtPage(p => p + 1)}>Next ›</button>
                  <span className="pg-info">Page {artPage} / {totalPages}</span>
                </div>
              </div>
            );
          })()}

          {/* ── ARTICLE EDITOR ── */}
          {page === 'articles' && showForm && (
            <div className="cms-panel">
              <div className="editor-grid">
                <div className="editor-main">
                  <div className="field"><label>Headline *</label><input value={artF.title} onChange={e => setArtF(f => ({ ...f, title: e.target.value }))} placeholder="Write a compelling headline…" /></div>
                  <div className="field"><label>Excerpt / Teaser</label><input value={artF.excerpt} onChange={e => setArtF(f => ({ ...f, excerpt: e.target.value }))} placeholder="One-line summary shown in cards…" /></div>
                  <div className="field" style={{ marginBottom: '4rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><label>Article Content * (HTML / Rich Text)</label> <small style={{ color: 'var(--accent-green)' }}>System Active</small></div>
                    <textarea value={artF.content} onChange={e => setArtF(f => ({ ...f, content: e.target.value }))} rows={22} placeholder="Write your HTML or formatted text here..." style={{ fontFamily: 'monospace', background: 'var(--bg-card)', padding: '1rem', lineHeight: '1.8', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-main)' }} />
                  </div>
                </div>
                <div className="editor-aside">
                  <div className="editor-aside-panel">
                    <h4 className="aside-panel-title">Publish Settings</h4>
                    <div className="field"><label>Category *</label>
                      <select value={artF.category_id} onChange={e => setArtF(f => ({ ...f, category_id: e.target.value }))}>
                        <option value="">Select category…</option>
                        {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div className="field"><label>Status</label>
                      <select value={artF.status} onChange={e => setArtF(f => ({ ...f, status: e.target.value }))}>
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                    </div>
                    <div className="check-group">
                      <label className="check-item"><input type="checkbox" style={{ marginRight: '0.5rem' }} checked={artF.is_breaking} onChange={e => setArtF(f => ({ ...f, is_breaking: e.target.checked }))} /><span>Breaking News</span></label>
                      <label className="check-item"><input type="checkbox" style={{ marginRight: '0.5rem', marginLeft: '1rem' }} checked={artF.is_featured} onChange={e => setArtF(f => ({ ...f, is_featured: e.target.checked }))} /><span>Feature on Homepage</span></label>
                    </div>

                    <div className="field" style={{ marginTop: '1.5rem', marginBottom: '0.5rem' }}>
                      <label>Featured Image Upload (Advanced WEBP Compression)</label>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <label className="btn-ghost" style={{ cursor: uploading ? 'wait' : 'pointer', flex: '1', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', border: '1px dashed var(--border-main)', padding: '0.8rem' }}>
                          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUpload} disabled={uploading} />
                          {uploading ? <Loader className="spin" size={16} /> : <UploadCloud size={16} />}
                          {uploading ? 'Processing & Compressing...' : 'Click to Upload Local File'}
                        </label>
                      </div>
                    </div>
                    <div className="field" style={{ marginTop: '0', marginBottom: '1.5rem' }}>
                      <label style={{ textTransform: 'none', fontSize: '0.7rem' }}>Or paste an external URL:</label>
                      <input value={artF.featured_image} onChange={e => setArtF(f => ({ ...f, featured_image: e.target.value }))} placeholder="https://…" disabled={uploading} />
                    </div>
                    {artF.featured_image && <div className="img-preview-box"><img src={artF.featured_image} alt="preview" style={{ width: '100%', borderRadius: 'var(--radius-md)' }} /></div>}
                    <div className="editor-actions"><button className="btn-ghost w-full" onClick={() => { setShowForm(false); setEditId(null); setArtF(blank); }}>Cancel</button><button className="btn-primary w-full" onClick={saveArt}><Check size={14} />{editId ? 'Update' : 'Publish'}</button></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── LIVE ALERTS ── */}
          {page === 'live' && (() => {
            const totalLivePages = Math.max(1, Math.ceil(live.length / LIVE_PER_PAGE));
            const pagedLive = live.slice((livePage - 1) * LIVE_PER_PAGE, livePage * LIVE_PER_PAGE);
            return (
              <>
                <div className="cms-panel">
                  <div className="cms-panel-head"><h3>Broadcast Live Alert</h3></div>
                  <div className="live-bcast-form">
                    <div className="live-bcast-fields">
                      <div className="field" style={{ flex: 2, marginBottom: 0 }}><label>Headline *</label><input value={liveF.title} onChange={e => setLiveF(f => ({ ...f, title: e.target.value }))} placeholder="Breaking: …" /></div>
                      <div className="field" style={{ flex: 2, marginBottom: 0 }}><label>Summary *</label><input value={liveF.content} onChange={e => setLiveF(f => ({ ...f, content: e.target.value }))} placeholder="One-line context…" /></div>
                      <div className="field" style={{ flex: 1, marginBottom: 0 }}><label>Link (optional)</label><input value={liveF.link} onChange={e => setLiveF(f => ({ ...f, link: e.target.value }))} placeholder="https://…" /></div>
                    </div>
                    <button className="live-bcast-btn" onClick={addLive}><Zap size={13} />Broadcast</button>
                  </div>
                </div>
                <div className="cms-panel">
                  <div className="cms-panel-head">
                    <h3>Active Alerts ({live.length})</h3>
                    {totalLivePages > 1 && <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Page {livePage} of {totalLivePages}</span>}
                  </div>
                  {live.length === 0 && <div className="cms-empty"><Activity size={26} /><p>No live alerts active</p></div>}
                  {pagedLive.map(n => (
                    <div className="live-alert-row" key={n.id}>
                      <span className="live-alert-dot" />
                      <div className="live-alert-info"><strong>{n.title}</strong><span>{n.content}</span>{n.link && <a href={n.link} target="_blank" rel="noreferrer" className="live-alert-link">{n.link}</a>}</div>
                      <button className="act-btn del" onClick={() => delLive(n.id)}><Trash2 size={13} /></button>
                    </div>
                  ))}
                  {totalLivePages > 1 && (
                    <div className="pagination">
                      <button className="pg-btn" disabled={livePage === 1} onClick={() => setLivePage(p => p - 1)}>‹ Prev</button>
                      {Array.from({ length: totalLivePages }, (_, i) => i + 1).map(n => (
                        <button key={n} className={`pg-btn${n === livePage ? ' pg-active' : ''}`} onClick={() => setLivePage(n)}>{n}</button>
                      ))}
                      <button className="pg-btn" disabled={livePage === totalLivePages} onClick={() => setLivePage(p => p + 1)}>Next ›</button>
                    </div>
                  )}
                </div>
              </>
            );
          })()}

          {/* ── USERS (admin only) ── */}
          {/* COMMENTS MANAGER */}
          {page === 'comments' && (() => {
            const totalComPages = Math.max(1, Math.ceil(comments.length / COM_PER_PAGE));
            const pagedComs = comments.slice((commentPage - 1) * COM_PER_PAGE, commentPage * COM_PER_PAGE);
            return (
              <div className="admin-list-card" style={{ padding: '2rem' }}>
                <div className="cms-panel-head" style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-main)', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.5rem', m: 0 }}>Comment Moderation ({comments.length})</h3>
                  {totalComPages > 1 && <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Page {commentPage} of {totalComPages}</span>}
                </div>
                <div className="table-responsive">
                  <table className="cms-table text-left" style={{ width: '100%' }}>
                    <thead><tr style={{ borderBottom: '2px solid var(--border-main)' }}><th style={{ padding: '1rem' }}>Author</th><th>Comment</th><th>Article</th><th>Date</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                    <tbody>
                      {pagedComs.map(c => (
                        <tr key={c.id} style={{ borderBottom: '1px solid var(--border-main)', background: c.isApproved ? 'transparent' : 'rgba(230, 57, 70, 0.05)' }}>
                          <td style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: 'bold' }}>{c.author_name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>{c.author_email}</div>
                          </td>
                          <td style={{ maxWidth: '350px' }}>
                            <p style={{ margin: 0, lineHeight: '1.5', padding: '0.5rem 0' }}>{c.content}</p>
                            <span style={{ fontSize: '0.7rem', fontWeight: 'bold', padding: '0.2rem 0.5rem', borderRadius: '4px', background: c.isApproved ? 'rgba(5, 150, 105, 0.15)' : 'rgba(225, 29, 72, 0.15)', color: c.isApproved ? 'var(--accent-green)' : 'var(--accent-red)' }}>{c.isApproved ? 'APPROVED' : 'PENDING'}</span>
                          </td>
                          <td><span style={{ fontSize: '0.8rem', color: 'var(--brand-primary)', fontWeight: 'bold' }}>{c.article_title}</span></td>
                          <td style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>{new Date(c.createdAt || c.created_at).toLocaleDateString()}</td>
                          <td style={{ textAlign: 'right' }}>
                            <button className={`btn-primary`} style={{ padding: '0.4rem 0.8rem', marginRight: '0.5rem', background: c.isApproved ? 'var(--bg-hover)' : 'var(--accent-green)', color: c.isApproved ? 'var(--text-dim)' : '#fff' }} onClick={() => handleApprove(c.id, !c.isApproved)}>{c.isApproved ? 'Revoke' : 'Approve'}</button>
                            <button className="btn-ghost" style={{ padding: '0.4rem 0.8rem', color: 'var(--accent-red)' }} onClick={() => deleteComment(c.id)}>Delete</button>
                          </td>
                        </tr>
                      ))}
                      {comments.length === 0 && <tr><td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-dim)' }}>No comments pending moderation.</td></tr>}
                    </tbody>
                  </table>
                </div>
                {totalComPages > 1 && (
                  <div className="pagination">
                    <button className="pg-btn" disabled={commentPage === 1} onClick={() => setCommentPage(p => p - 1)}>‹ Prev</button>
                    {Array.from({ length: totalComPages }, (_, i) => i + 1).map(n => (
                      <button key={n} className={`pg-btn${n === commentPage ? ' pg-active' : ''}`} onClick={() => setCommentPage(n)}>{n}</button>
                    ))}
                    <button className="pg-btn" disabled={commentPage === totalComPages} onClick={() => setCommentPage(p => p + 1)}>Next ›</button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Moderation Queue */}
          {page === 'moderation' && user?.role === 'admin' && (() => {
            const pendingArts = articles.filter(a => a.status === 'pending');
            return (
              <div className="cms-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)' }}>Pending Articles</h2>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>Review and approve fetched articles.</p>
                    {syncStatus && (
                      <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                        <strong>Last Sync:</strong> {syncStatus.lastSync ? new Date(syncStatus.lastSync).toLocaleString() : 'Never'}
                        {syncStatus.running && <span style={{ color: 'var(--accent-orange)', marginLeft: '8px', fontWeight: 'bold' }}>Sync currently running...</span>}
                      </div>
                    )}
                  </div>
                  <button className="btn-primary" disabled={fetchingExternal || syncStatus?.running} onClick={async () => {
                    setFetchingExternal(true);
                    try {
                      const res = await api.post('/sync-now');
                      showToast(res.data.skipped ? 'Sync already running' : `Synced! Added ${res.data.inserted} articles.`);
                      load();
                    } catch (e) { showToast('Failed to trigger sync', 'error'); }
                    finally { setFetchingExternal(false); }
                  }}>
                    {fetchingExternal ? <Loader className="spin" size={14} /> : <RefreshCw size={14} />}
                    <span style={{ marginLeft: '6px' }}>Force External Sync</span>
                  </button>
                </div>

                {pendingArts.length === 0 ? (
                  <div className="cms-empty-state">
                    <Inbox size={32} style={{ color: 'var(--border-main)', marginBottom: '1rem' }} />
                    <p>No pending articles in the queue.</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="cms-table">
                      <thead>
                        <tr>
                          <th>TITLE</th>
                          <th>SOURCE</th>
                          <th>DATE</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingArts.map(a => (
                          <tr key={a.id}>
                            <td>
                              <div style={{ fontWeight: 500, color: 'var(--text-main)' }}
                              >{a.title}</div>
                              {a.is_breaking && <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#e11d48', background: 'rgba(225,29,72,0.1)', padding: '0.15rem 0.4rem', borderRadius: 4, marginTop: '0.2rem', display: 'inline-block', letterSpacing: '0.05em' }}>🔴 BREAKING</span>}
                              {a.excerpt && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem', maxWidth: '400px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.excerpt}</div>}
                            </td>
                            <td>
                              {a.source_name ? (
                                <a href={a.source_url} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-blue)', textDecoration: 'none', fontSize: '0.85rem' }}>
                                  {a.source_name} <ExternalLink size={10} />
                                </a>
                              ) : <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Manual</span>}
                            </td>
                            <td><span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{new Date(a.created_at).toLocaleDateString()}</span></td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <button className="btn-primary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.8rem' }} onClick={async () => {
                                  try {
                                    await api.patch(`/articles/${a.id}/approve`);
                                    showToast(a.is_breaking ? '✅ Published & breaking notifications sent!' : 'Article published!');
                                    load();
                                  } catch (e) { showToast('Failed to approve', 'error'); }
                                }}>Approve{a.is_breaking ? ' & Notify 🔔' : ''}</button>
                                <button className="btn-ghost" style={{ padding: '0.25rem 0.6rem', fontSize: '0.8rem', color: 'var(--accent-red)' }} onClick={async () => {
                                  if (!window.confirm('Delete this pending article?')) return;
                                  try { await api.delete(`/articles/${a.id}`); showToast('Deleted'); load(); } catch (e) { showToast('Delete failed', 'error'); }
                                }}>Reject</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })()}

          {page === 'users' && user?.role !== 'admin' && (
            <div className="cms-panel">
              <div className="access-denied-panel">
                <div className="adp-icon">🔐</div>
                <h2 className="adp-title">Access Denied</h2>
                <p className="adp-message">Admin rights required.</p>
                <p className="adp-sub">User management is restricted to administrators only. Contact your system administrator if you need access.</p>
                <button className="btn-primary" onClick={() => setPage('home')}>← Back to Dashboard</button>
              </div>
            </div>
          )}

          {page === 'users' && user?.role === 'admin' && (
            <div className="cms-panel">
              <div className="cms-panel-head">
                <h3>Manage Users ({users.length})</h3>
                {!showUserForm && <button className="btn-primary panel-action" onClick={() => { setShowUserForm(true); setUserF(blankUser); }}>+ Create Editor</button>}
              </div>

              {showUserForm && (
                <div style={{ background: 'var(--bg-hover)', border: '1px solid var(--border-main)', borderRadius: 'var(--radius-md)', padding: '1.5rem', marginBottom: '1.5rem' }}>
                  <h4 style={{ margin: '0 0 1rem', fontSize: '1rem' }}>Create New Editor / Author</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="field"><label>Full Name *</label><input value={userF.name} onChange={e => setUserF(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Jane Doe" /></div>
                    <div className="field"><label>Email Address *</label><input type="email" value={userF.email} onChange={e => setUserF(f => ({ ...f, email: e.target.value }))} placeholder="jane@newsportal.com" /></div>
                    <div className="field"><label>Password *</label><input type="password" value={userF.password} onChange={e => setUserF(f => ({ ...f, password: e.target.value }))} placeholder="Minimum 6 characters" /></div>
                    <div className="field"><label>Role</label>
                      <select value={userF.role} onChange={e => setUserF(f => ({ ...f, role: e.target.value }))}>
                        <option value="editor">Editor (full CMS access)</option>
                        <option value="author">Author (write articles only)</option>
                      </select>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
                    <button className="btn-primary" onClick={async () => {
                      if (!userF.name || !userF.email || !userF.password) { showToast('All fields required', 'error'); return; }
                      if (userF.password.length < 6) { showToast('Password must be at least 6 characters', 'error'); return; }
                      try {
                        await api.post('/users', userF);
                        showToast(`${userF.role.charAt(0).toUpperCase() + userF.role.slice(1)} "${userF.name}" created!`);
                        setShowUserForm(false); setUserF(blankUser); load();
                      } catch (e) { showToast(e.response?.data?.message || 'Failed to create user', 'error'); }
                    }}>Create Account</button>
                    <button className="btn-ghost" onClick={() => { setShowUserForm(false); setUserF(blankUser); }}>Cancel</button>
                  </div>
                </div>
              )}

              <table className="cms-table">
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td className="td-primary">{u.name}</td>
                      <td className="td-muted">{u.email}</td>
                      <td><span className={`role-badge ${u.role}`}>{u.role}</span></td>
                      <td><span className={`status-dot ${u.isActive ? 'published' : 'draft'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                          {u.role !== 'admin' && (
                            editingRoleId === u.id ? (
                              <>
                                <select value={roleEditVal} onChange={e => setRoleEditVal(e.target.value)}
                                  style={{ fontSize: '0.82rem', padding: '0.25rem 0.5rem', borderRadius: '6px', border: '1px solid var(--border-main)', background: 'var(--bg-panel)', color: 'var(--text-main)' }}>
                                  <option value="subscriber">Reader</option>
                                  <option value="author">Author</option>
                                  <option value="editor">Editor</option>
                                </select>
                                <button className="btn-primary" style={{ padding: '0.25rem 0.7rem', fontSize: '0.8rem' }} onClick={async () => {
                                  try {
                                    await api.put(`/users/${u.id}`, { role: roleEditVal });
                                    showToast(`${u.name}'s role updated to ${roleEditVal}!`);
                                    setEditingRoleId(null); load();
                                  } catch (e) { showToast(e.response?.data?.message || 'Failed to update role', 'error'); }
                                }}>Save</button>
                                <button className="btn-ghost" style={{ padding: '0.25rem 0.7rem', fontSize: '0.8rem' }} onClick={() => setEditingRoleId(null)}>Cancel</button>
                              </>
                            ) : (
                              <button className="btn-ghost" style={{ fontSize: '0.8rem', padding: '0.3rem 0.7rem' }} onClick={() => { setEditingRoleId(u.id); setRoleEditVal(u.role); }}>Edit Role</button>
                            )
                          )}
                          {u.role !== 'admin' && (
                            <button
                              className="btn-ghost"
                              style={{ fontSize: '0.8rem', padding: '0.3rem 0.7rem', color: u.isActive ? '#f59e0b' : 'var(--accent-green)' }}
                              title={u.isActive ? 'Deactivate this account' : 'Reactivate this account'}
                              onClick={async () => {
                                const action = u.isActive ? 'deactivate' : 'reactivate';
                                if (!window.confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} "${u.name}"?`)) return;
                                try {
                                  const r = await api.patch(`/users/${u.id}/status`);
                                  showToast(r.data.message);
                                  load();
                                } catch (e) { showToast(e.response?.data?.message || 'Failed to update status', 'error'); }
                              }}
                            >{u.isActive ? 'Deactivate' : 'Activate'}</button>
                          )}
                          {u.role !== 'admin' && <button className="btn-ghost" style={{ color: 'var(--accent-red)', fontSize: '0.8rem', padding: '0.3rem 0.7rem' }} onClick={async () => {
                            if (!window.confirm(`Delete user "${u.name}"? This cannot be undone.`)) return;
                            try { await api.delete(`/users/${u.id}`); showToast('User deleted'); load(); } catch (e) { showToast('Delete failed', 'error'); }
                          }}>Delete</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && <tr><td colSpan={5} className="td-empty">No users found.</td></tr>}
                </tbody>
              </table>
            </div>
          )}

          {/* ── CATEGORIES (admin only) ── */}
          {page === 'categories' && user?.role === 'admin' && (
            <div className="cms-panel">
              <div className="cms-panel-head">
                <h3>{showCatForm ? (editCatId ? 'Edit Category' : 'New Category') : `Categories (${cats.length})`}</h3>
                {!showCatForm && <button className="btn-primary panel-action" onClick={() => { setShowCatForm(true); setEditCatId(null); setCatF(blankCat); }}>+ New Category</button>}
              </div>

              {showCatForm ? (
                <div className="editor-main" style={{ maxWidth: '600px' }}>
                  <div className="field"><label>Category Name *</label><input value={catF.name} onChange={e => setCatF(f => ({ ...f, name: e.target.value }))} /></div>
                  <div className="field"><label>Description</label><input value={catF.description} onChange={e => setCatF(f => ({ ...f, description: e.target.value }))} /></div>
                  <div className="field"><label>Color Hex (e.g. #dc2626)</label><input type="color" value={catF.color} onChange={e => setCatF(f => ({ ...f, color: e.target.value }))} style={{ height: '40px', padding: '0' }} /></div>
                  <div className="editor-actions" style={{ flexDirection: 'row', gap: '1rem' }}>
                    <button className="btn-ghost" onClick={() => { setShowCatForm(false); setEditCatId(null); setCatF(blankCat); }}>Cancel</button>
                    <button className="btn-primary" onClick={saveCat}>{editCatId ? 'Update' : 'Create'}</button>
                  </div>
                </div>
              ) : (
                <table className="cms-table">
                  <thead><tr><th>Name</th><th>Articles</th><th>Color</th><th>Actions</th></tr></thead>
                  <tbody>
                    {cats.map(c => (
                      <tr key={c.id}>
                        <td className="td-primary"><strong>{c.name}</strong></td>
                        <td>{c.article_count || 0}</td>
                        <td><span className="cat-tile-indicator" style={{ background: c.color || '#000', display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%' }}></span></td>
                        <td>
                          <div className="action-btns">
                            <button className="act-btn edit" onClick={() => startEditCat(c)}><Edit3 size={13} /></button>
                            <button className="act-btn del" onClick={() => delCat(c.id)}><Trash2 size={13} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {cats.length === 0 && <tr><td colSpan={4} className="td-empty">No categories found</td></tr>}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════ BOOKMARKS PAGE ═══════════════════════════════ */
function BookmarksPage() {
  const { bookmarks, toggleBookmark } = useBookmarks();

  return (
    <div className="site-wrap">
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-icon"><Bookmark size={28} /></div>
          <div>
            <h1 className="page-title">Saved Articles</h1>
            <p className="page-sub">Your personal reading list ({bookmarks.length} saved)</p>
          </div>
        </div>
      </div>

      {bookmarks.length === 0 ? (
        <div className="empty-msg">
          <Bookmark size={40} style={{ opacity: 0.3 }} />
          <h3>No bookmarked articles yet</h3>
          <p>Click the bookmark icon on any article to save it for later.</p>
          <Link to="/" className="btn-primary" style={{ marginTop: '1rem' }}>Read Latest News</Link>
        </div>
      ) : (
        <div className="card-grid">
          {bookmarks.map(b => (
            <div className="news-card" key={b.id}>
              {b.image && (
                <div className="news-card-img" onClick={() => b.url ? window.open(b.url, '_blank') : window.location.href = `/article/${b.slug}`}>
                  <img src={b.image} alt="" />
                  <span className="news-card-src">{b.source}</span>
                </div>
              )}
              <div className="news-card-body">
                <h3 className="news-card-title" onClick={() => b.url ? window.open(b.url, '_blank') : window.location.href = `/article/${b.slug}`}>{b.title}</h3>
                <div className="art-meta-spread" style={{ display: 'flex', alignItems: 'center', marginTop: 'auto' }}>
                  <button className="bookmark-btn saved" onClick={() => toggleBookmark(b)}><Bookmark size={18} /></button>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(b.date).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════ PUBLIC LAYOUT (with Outlet) ═══════════════════════════════ */
function PublicLayout() {
  const [liveAlerts, setLiveAlerts] = useState([]);

  const fetchAlerts = useCallback(() => {
    api.get('/live-news?active=true&limit=50')
      .then(res => setLiveAlerts(res.data?.success ? res.data.data : []))
      .catch(() => { });
  }, []);

  useEffect(() => {
    fetchAlerts();
    // Poll every 30 seconds so broadcasts appear on all pages without refresh
    const interval = setInterval(fetchAlerts, 30000);
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  return (
    <div className="public-layout">
      <Ticker items={liveAlerts} />
      <Navbar />
      <Outlet />
    </div>
  );
}

/* ═══════════════════════════════ APP ═══════════════════════════════ */
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BookmarksProvider>
          <Router>
            <Routes>
              {/* ── CMS: standalone layout, NO navbar, protected ── */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute roles={['admin', 'editor']}>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              {/* ── Public site: shares Navbar via Outlet ── */}
              <Route element={<PublicLayout />}>
                <Route index element={<Home />} />
                <Route path="live" element={<LiveFeed />} />
                <Route path="article/:slug" element={<ArticlePage />} />
                <Route path="auth" element={<AuthPage />} />
                <Route path="search" element={<BrowsePage />} />
                <Route path="bookmarks" element={<BookmarksPage />} />
              </Route>
            </Routes>
          </Router>
        </BookmarksProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

