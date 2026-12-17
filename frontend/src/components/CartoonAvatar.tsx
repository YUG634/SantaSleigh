import React from 'react';
import { AVATAR_OPTIONS, AvatarId } from '../services/mockData';

interface CartoonAvatarProps {
  avatarId?: AvatarId;
  size?: number;
  className?: string;
}

export default function CartoonAvatar({
  avatarId = 'reindeer',
  size = 48,
  className = '',
}: CartoonAvatarProps) {
  const meta = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];

  const renderFace = () => {
    switch (avatarId) {
      case 'reindeer':
        return (
          <g>
            <path d="M20 22 C16 14, 12 12, 10 8 M16 14 L12 16" stroke="#6F4518" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M44 22 C48 14, 52 12, 54 8 M48 14 L52 16" stroke="#6F4518" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <ellipse cx="17" cy="27" rx="5" ry="3.5" transform="rotate(-20 17 27)" fill="#C68642" stroke="#2A160B" strokeWidth="2.2" />
            <ellipse cx="47" cy="27" rx="5" ry="3.5" transform="rotate(20 47 27)" fill="#C68642" stroke="#2A160B" strokeWidth="2.2" />
            <circle cx="32" cy="34" r="15" fill="#C68642" stroke="#2A160B" strokeWidth="2.5" />
            <ellipse cx="32" cy="39" rx="8.5" ry="6" fill="#FDE4CF" stroke="#2A160B" strokeWidth="2" />
            <circle cx="32" cy="36.5" r="3.8" fill="#D62828" stroke="#2A160B" strokeWidth="1.8" />
            <circle cx="30.8" cy="35.3" r="1.1" fill="#FFF" />
            <circle cx="26" cy="30" r="2.3" fill="#2A160B" />
            <circle cx="38" cy="30" r="2.3" fill="#2A160B" />
            <path d="M21 47 Q32 52 43 47 L41 55 Q32 58 23 55 Z" fill="#2D6A4F" stroke="#2A160B" strokeWidth="2.2" />
          </g>
        );
      case 'elf':
        return (
          <g>
            <path d="M16 32 L10 27 L17 37 Z" fill="#FCD5B5" stroke="#2A160B" strokeWidth="2" />
            <path d="M48 32 L54 27 L47 37 Z" fill="#FCD5B5" stroke="#2A160B" strokeWidth="2" />
            <circle cx="32" cy="35" r="14" fill="#FCD5B5" stroke="#2A160B" strokeWidth="2.5" />
            <path d="M17 28 Q32 10 49 26 L47 30 Q32 25 17 30 Z" fill="#2D6A4F" stroke="#2A160B" strokeWidth="2.4" />
            <path d="M16 28 Q32 24 48 28" stroke="#F8F7F1" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <circle cx="49" cy="24" r="3.5" fill="#FFD166" stroke="#2A160B" strokeWidth="2" />
            <circle cx="26.5" cy="34" r="2.2" fill="#2A160B" />
            <circle cx="37.5" cy="34" r="2.2" fill="#2A160B" />
            <path d="M28 40 Q32 43.5 36 40" stroke="#2A160B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'owl':
        return (
          <g>
            <ellipse cx="32" cy="35" rx="16" ry="15.5" fill="#7DD3FC" stroke="#2A160B" strokeWidth="2.5" />
            <circle cx="25.5" cy="33" r="6.5" fill="#F8F7F1" stroke="#2A160B" strokeWidth="2" />
            <circle cx="38.5" cy="33" r="6.5" fill="#F8F7F1" stroke="#2A160B" strokeWidth="2" />
            <circle cx="26" cy="33" r="2.6" fill="#2A160B" />
            <circle cx="38" cy="33" r="2.6" fill="#2A160B" />
            <polygon points="29,37 35,37 32,42" fill="#FFD166" stroke="#2A160B" strokeWidth="1.8" />
            <path d="M20 22 Q32 13 44 22 Z" fill="#D62828" stroke="#2A160B" strokeWidth="2.2" />
            <circle cx="32" cy="14" r="3" fill="#FFF" stroke="#2A160B" strokeWidth="1.8" />
          </g>
        );
      case 'fox':
        return (
          <g>
            <polygon points="17,28 15,13 27,21" fill="#FB8500" stroke="#2A160B" strokeWidth="2.2" />
            <polygon points="47,28 49,13 37,21" fill="#FB8500" stroke="#2A160B" strokeWidth="2.2" />
            <ellipse cx="32" cy="35" rx="16" ry="14" fill="#FB8500" stroke="#2A160B" strokeWidth="2.5" />
            <path d="M16 35 Q24 34 32 45 Q40 34 48 35 Q45 48 32 49 Q19 48 16 35 Z" fill="#F8F7F1" stroke="#2A160B" strokeWidth="2" />
            <circle cx="32" cy="41" r="2.6" fill="#2A160B" />
            <circle cx="25" cy="32" r="2.3" fill="#2A160B" />
            <circle cx="39" cy="32" r="2.3" fill="#2A160B" />
          </g>
        );
      case 'bear':
        return (
          <g>
            <circle cx="19" cy="22" r="6" fill="#8D5B4C" stroke="#2A160B" strokeWidth="2.3" />
            <circle cx="45" cy="22" r="6" fill="#8D5B4C" stroke="#2A160B" strokeWidth="2.3" />
            <circle cx="32" cy="35" r="15.5" fill="#8D5B4C" stroke="#2A160B" strokeWidth="2.5" />
            <ellipse cx="32" cy="39" rx="7.5" ry="5.5" fill="#FDE4CF" stroke="#2A160B" strokeWidth="2" />
            <ellipse cx="32" cy="36.8" rx="3" ry="2.1" fill="#2A160B" />
            <circle cx="25.5" cy="31" r="2.2" fill="#2A160B" />
            <circle cx="38.5" cy="31" r="2.2" fill="#2A160B" />
            <path d="M21 22 Q32 10 43 22 Z" fill="#D62828" stroke="#2A160B" strokeWidth="2.2" />
            <rect x="20" y="20" width="24" height="4.5" rx="2.2" fill="#FFF" stroke="#2A160B" strokeWidth="1.8" />
          </g>
        );
      case 'bunny':
        return (
          <g>
            <ellipse cx="24" cy="18" rx="4.5" ry="11" transform="rotate(-8 24 18)" fill="#F8F7F1" stroke="#2A160B" strokeWidth="2.3" />
            <ellipse cx="40" cy="18" rx="4.5" ry="11" transform="rotate(8 40 18)" fill="#F8F7F1" stroke="#2A160B" strokeWidth="2.3" />
            <circle cx="32" cy="37" r="14.5" fill="#F8F7F1" stroke="#2A160B" strokeWidth="2.5" />
            <circle cx="23" cy="39" r="2.5" fill="#F9A8D4" />
            <circle cx="41" cy="39" r="2.5" fill="#F9A8D4" />
            <circle cx="26" cy="34.5" r="2.2" fill="#2A160B" />
            <circle cx="38" cy="34.5" r="2.2" fill="#2A160B" />
            <polygon points="30,38 34,38 32,40.5" fill="#EC4899" />
          </g>
        );
      case 'cat':
        return (
          <g>
            <polygon points="18,29 18,15 29,23" fill="#F59E0B" stroke="#2A160B" strokeWidth="2.3" />
            <polygon points="46,29 46,15 35,23" fill="#F59E0B" stroke="#2A160B" strokeWidth="2.3" />
            <ellipse cx="32" cy="36" rx="15" ry="13.5" fill="#FBBF24" stroke="#2A160B" strokeWidth="2.5" />
            <circle cx="25.5" cy="34" r="2.2" fill="#2A160B" />
            <circle cx="38.5" cy="34" r="2.2" fill="#2A160B" />
            <polygon points="30,38 34,38 32,40.5" fill="#D62828" />
            <path d="M26 22 L32 11 L38 22 Z" fill="#D62828" stroke="#2A160B" strokeWidth="2" />
            <circle cx="32" cy="10" r="2.6" fill="#FFF" stroke="#2A160B" strokeWidth="1.6" />
          </g>
        );
      default:
        return (
          <g>
            <circle cx="32" cy="34" r="15" fill="#B45309" stroke="#2A160B" strokeWidth="2.5" />
            <path d="M18 28 Q22 21 27 25 Q32 19 37 25 Q42 21 46 28" stroke="#F8F7F1" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <circle cx="26" cy="33" r="2.3" fill="#F8F7F1" stroke="#2A160B" strokeWidth="1.5" />
            <circle cx="38" cy="33" r="2.3" fill="#F8F7F1" stroke="#2A160B" strokeWidth="1.5" />
            <path d="M26 40 Q32 45 38 40" stroke="#F8F7F1" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <polygon points="25,49 32,52 25,55" fill="#2D6A4F" stroke="#2A160B" strokeWidth="1.8" />
            <polygon points="39,49 32,52 39,55" fill="#2D6A4F" stroke="#2A160B" strokeWidth="1.8" />
          </g>
        );
    }
  };

  return (
    <div
      style={{ width: size, height: size, backgroundColor: meta.bg, borderColor: meta.ring }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border-[3px] shadow-md overflow-hidden ${className}`}
      title={meta.label}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        {renderFace()}
      </svg>
    </div>
  );
}
