import { Sport } from '../types/playgrid';

interface SportIconProps {
  sport: Sport;
  className?: string;
}

export function SportIcon({ sport, className = 'w-5 h-5' }: SportIconProps) {
  switch (sport) {
    case 'Football':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <polygon points="12 7.5 16 10.5 14.5 15 9.5 15 8 10.5" />
          <line x1="12" y1="2.5" x2="12" y2="7.5" />
          <line x1="21" y1="9" x2="16" y2="10.5" />
          <line x1="17.5" y1="19.5" x2="14.5" y2="15" />
          <line x1="6.5" y1="19.5" x2="9.5" y2="15" />
          <line x1="3" y1="9" x2="8" y2="10.5" />
        </svg>
      );
    case 'Cricket':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M5 19L15.5 8.5a2.1 2.1 0 0 1 3 3L8 22l-3-3Z" />
          <path d="M3 21l2-2" />
          <circle cx="17.5" cy="17.5" r="2.5" />
        </svg>
      );
    case 'Badminton':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 16c-1.5 0-2.5 1-2.5 2.5a2.5 2.5 0 0 0 5 0c0-1.5-1-2.5-2.5-2.5Z" />
          <path d="M10 16.5L6.5 5.5l3.5 2 2-3.5 2 3.5 3.5-2L14 16.5" />
          <path d="M12 16V8" />
        </svg>
      );
    case 'Basketball':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M2.5 12h19" />
          <path d="M12 2.5v19" />
          <path d="M5.5 5.5a9.5 9.5 0 0 1 0 13" />
          <path d="M18.5 5.5a9.5 9.5 0 0 0 0 13" />
        </svg>
      );
    case 'Volleyball':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 12V2.5" />
          <path d="M12 12l8.2 4.8" />
          <path d="M12 12L3.8 16.8" />
          <path d="M7.5 4.5c2 3.2 2.2 6.8.5 10" />
          <path d="M19.5 9.2c-3.5.8-6.5 2.4-8.5 5" />
        </svg>
      );
    case 'Table Tennis':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M14.5 4.5a5.5 5.5 0 0 1 4.5 9.2l-3.5 3.5-4.7-4.7 3.5-3.5a5.5 5.5 0 0 1 .2-4.5Z" />
          <path d="M10.8 12.5 5.5 17.8a1.5 1.5 0 0 0 2.1 2.1l5.3-5.3" />
          <circle cx="6.5" cy="7.5" r="2" />
        </svg>
      );
  }
}
