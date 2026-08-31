/**
 * SmartInv Brand Vector Logo (Pure Vanilla JS Component)
 * Generates crisp vector emblem with gradient isolation for zero visual degradation.
 */

let logoCounter = 0;

/**
 * Returns HTML string for the SmartInv Logo
 * @param {object} options
 * @param {number} [options.size=36]
 * @param {boolean} [options.showText=true]
 * @param {string} [options.textColor]
 * @param {string} [options.subtitle]
 * @param {'light'|'dark'} [options.variant='light']
 * @param {string} [options.className='']
 * @returns {string}
 */
export function renderSmartInvLogo({
  size = 36,
  showText = true,
  textColor,
  subtitle,
  variant = 'light',
  className = '',
} = {}) {
  logoCounter++;
  const uniqueId = `si_logo_${logoCounter}_${Math.random().toString(36).slice(2, 7)}`;
  const isDark = variant === 'dark';

  const titleColor = textColor || (isDark ? '#ffffff' : '#0b1c30');
  const subtitleColor = isDark ? '#94a3b8' : '#64748b';
  const gap = size > 30 ? '12px' : '9px';
  const rx = Math.round(size * 0.25);
  const boxShadow = isDark
    ? '0 2px 8px rgba(0, 0, 0, 0.4), inset 0 0 0 1px rgba(255, 255, 255, 0.12)'
    : '0 4px 12px rgba(11, 28, 48, 0.18), 0 1px 3px rgba(0, 0, 0, 0.08)';

  const textMarkup = showText
    ? `
      <div style="display: flex; flex-direction: column; line-height: 1.15; justify-content: center; align-items: flex-start; text-align: left;">
        <span
          style="
            font-size: ${size > 36 ? '20px' : size > 28 ? '17px' : '15px'};
            font-weight: 800;
            letter-spacing: -0.4px;
            color: ${titleColor};
            font-family: var(--si-font-sans);
            display: inline-flex;
            align-items: baseline;
            text-align: left;
          "
        >
          Smart<span style="color: #2563eb; margin-left: 1px;">Inv</span>
        </span>
        ${
          subtitle
            ? `<span
                style="
                  font-size: ${size > 36 ? '12px' : '10.5px'};
                  font-weight: 600;
                  color: ${subtitleColor};
                  letter-spacing: 0.1px;
                  margin-top: 2px;
                  text-transform: none;
                  text-align: left;
                  white-space: nowrap;
                "
              >
                ${subtitle}
              </span>`
            : ''
        }
      </div>
    `
    : '';

  return `
    <div
      class="si-brand-logo-container ${className}"
      style="display: inline-flex; align-items: center; gap: ${gap}; user-select: none;"
    >
      <svg
        width="${size}"
        height="${size}"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style="flex-shrink: 0; border-radius: ${rx}px; box-shadow: ${boxShadow};"
      >
        <defs>
          <linearGradient
            id="siLogoGradPrimary_${uniqueId}"
            x1="4"
            y1="4"
            x2="36"
            y2="36"
            gradientUnits="userSpaceOnUse"
          >
            <stop stop-color="#3b82f6" />
            <stop offset="1" stop-color="#1d4ed8" />
          </linearGradient>
          <linearGradient
            id="siLogoGradAccent_${uniqueId}"
            x1="12"
            y1="8"
            x2="36"
            y2="32"
            gradientUnits="userSpaceOnUse"
          >
            <stop stop-color="#10b981" />
            <stop offset="1" stop-color="#059669" />
          </linearGradient>
          <linearGradient
            id="siLogoTileBg_${uniqueId}"
            x1="0"
            y1="0"
            x2="40"
            y2="40"
            gradientUnits="userSpaceOnUse"
          >
            <stop stop-color="#0f243e" />
            <stop offset="1" stop-color="#081422" />
          </linearGradient>
        </defs>

        <!-- Outer Tile Base -->
        <rect
          width="40"
          height="40"
          rx="10"
          fill="url(#siLogoTileBg_${uniqueId})"
        />
        <rect
          width="39"
          height="39"
          x="0.5"
          y="0.5"
          rx="9.5"
          stroke="${isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(59, 130, 246, 0.3)'}"
          stroke-width="1"
        />

        <!-- Minimalist Isometric Stock / Monogram 'S' Path -->
        <path
          d="M27 12H15C12.7909 12 11 13.7909 11 16C11 18.2091 12.7909 20 15 20H25C27.2091 20 29 21.7909 29 24C29 26.2091 27.2091 28 25 28H13"
          stroke="url(#siLogoGradPrimary_${uniqueId})"
          stroke-width="4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- Dynamic inventory pulse / precision nodes -->
        <circle cx="27.5" cy="12" r="3.2" fill="#38bdf8" />
        <circle cx="12.5" cy="28" r="3.2" fill="url(#siLogoGradAccent_${uniqueId})" />

        <!-- Core synchronization link dot -->
        <circle cx="20" cy="20" r="2.2" fill="#ffffff" />
      </svg>
      ${textMarkup}
    </div>
  `;
}
