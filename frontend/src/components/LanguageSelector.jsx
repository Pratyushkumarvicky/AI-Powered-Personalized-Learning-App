import { useState, useRef, useEffect } from 'react';
import { LANGUAGES } from '../utils/constants';
import { FiGlobe, FiCheck } from 'react-icons/fi';

const LanguageSelector = ({ currentLang = 'en', onChange }) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(currentLang);
  const ref = useRef(null);

  /* Close dropdown when clicking outside */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code) => {
    setSelected(code);
    if (onChange) onChange(code);
    /* Store globally so it persists */
    localStorage.setItem('smarttutor_lang', code);
    setOpen(false);
  };

  const activeLang = LANGUAGES.find(l => l.code === selected);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl transition-all duration-200"
        style={{
          background: open ? 'var(--bg-secondary)' : 'transparent',
          border: '1px solid transparent'
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-secondary)'}
        onMouseLeave={e => { if (!open) e.currentTarget.style.background = 'transparent'; }}
        aria-label="Select language"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <FiGlobe size={18} />
        <span className="text-sm font-semibold">{activeLang?.nativeName || 'English'}</span>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-56 z-50 animate-fade-in overflow-hidden"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
            boxShadow: '0 20px 50px var(--shadow-color)',
            padding: '8px'
          }}
          role="listbox"
          aria-label="Language options"
        >
          <div className="px-3 py-2 mb-1">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Select Language</p>
          </div>
          {LANGUAGES.map(lang => (
            <button
              key={lang.code}
              onClick={() => handleSelect(lang.code)}
              className="w-full text-left px-4 py-3 rounded-xl text-sm transition-all duration-200 flex items-center justify-between"
              style={{
                background: selected === lang.code ? 'var(--bg-secondary)' : 'transparent',
                color: selected === lang.code ? '#6366f1' : 'var(--text-primary)',
                fontWeight: selected === lang.code ? '700' : '500'
              }}
              onMouseEnter={e => { if (selected !== lang.code) e.currentTarget.style.background = 'var(--bg-secondary)'; }}
              onMouseLeave={e => { if (selected !== lang.code) e.currentTarget.style.background = 'transparent'; }}
              role="option"
              aria-selected={selected === lang.code}
            >
              <div>
                <span className="block text-base">{lang.nativeName}</span>
                <span className="text-xs text-muted">{lang.name}</span>
              </div>
              {selected === lang.code && <FiCheck size={18} color="#6366f1" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
