import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Wrench } from 'lucide-react';

interface Props {
  businessName: string;
  onBook: () => void;
  onServices: () => void;
  onAbout: () => void;
}

export default function Navbar({ businessName, onBook, onServices, onAbout }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-sand-50/85 backdrop-blur-md border-b border-ink-100 shadow-soft'
          : 'bg-transparent'
      }`}
    >
      <div className="container-page flex items-center justify-between h-16 sm:h-20">
        <a href="#top" className="flex items-center gap-3 group">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-ink-900 to-navy-800 shadow-card">
            <Wrench className="h-4 w-4 text-ember-300" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display font-bold text-base text-ink-900">{businessName}</span>
            <span className="text-[10px] tracking-[0.18em] uppercase text-ink-500 font-medium">
              Home Repair Co.
            </span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-1">
          <button onClick={onServices} className="px-4 py-2 text-sm text-ink-700 hover:text-ink-900 rounded-lg hover:bg-ink-50 transition">
            Services
          </button>
          <button onClick={onAbout} className="px-4 py-2 text-sm text-ink-700 hover:text-ink-900 rounded-lg hover:bg-ink-50 transition">
            About
          </button>
          <button onClick={onBook} className="px-4 py-2 text-sm text-ink-700 hover:text-ink-900 rounded-lg hover:bg-ink-50 transition">
            Book
          </button>
          <Link to="/admin" className="px-4 py-2 text-sm text-ink-700 hover:text-ink-900 rounded-lg hover:bg-ink-50 transition">
            Admin
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <button onClick={onBook} className="btn-primary">
            Schedule your service
          </button>
        </div>

        <button
          className="md:hidden p-2 rounded-lg hover:bg-ink-100"
          onClick={() => setOpen((s) => !s)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-ink-100 bg-sand-50">
          <div className="container-page py-4 flex flex-col gap-1">
            <button onClick={() => { onServices(); setOpen(false); }} className="text-left px-3 py-3 rounded-lg hover:bg-ink-100">
              Services
            </button>
            <button onClick={() => { onAbout(); setOpen(false); }} className="text-left px-3 py-3 rounded-lg hover:bg-ink-100">
              About
            </button>
            <button onClick={() => { onBook(); setOpen(false); }} className="text-left px-3 py-3 rounded-lg hover:bg-ink-100">
              Book
            </button>
            <Link to="/admin" onClick={() => setOpen(false)} className="text-left px-3 py-3 rounded-lg hover:bg-ink-100">
              Admin
            </Link>
            <button onClick={() => { onBook(); setOpen(false); }} className="btn-primary mt-2 justify-center">
              Schedule your service
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
