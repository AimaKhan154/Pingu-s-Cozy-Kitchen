interface IngredientIconProps {
  short: string;
  size?: number;
  className?: string;
}

export function IngredientIcon({ short, size = 32, className = '' }: IngredientIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {short === 'flour' && (
        <g>
          <path
            d="M15 12L19 7H29L33 12L35 37C35 39 33.4 40.5 31.4 40.5H16.6C14.6 40.5 13 39 13 37L15 12Z"
            fill="#F6ECDC"
            stroke="#7B5E42"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M15 12H33" stroke="#C59D73" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M16 12C20 15 28 15 32 12" stroke="#D9BC98" strokeWidth="2" />
          <ellipse cx="24" cy="25.5" rx="6.5" ry="5.5" fill="#EBD8BE" />
          <path d="M24 21.5V29M21.5 23.5L24 25.5L26.5 23.5M21.5 26.8L24 28.5L26.5 26.8" stroke="#A87A4F" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="19" cy="34" r="1.4" fill="#FFFDF8" />
          <circle cx="29" cy="35" r="1.2" fill="#FFFDF8" />
        </g>
      )}

      {short === 'sugar' && (
        <g>
          <rect x="13" y="13" width="22" height="27" rx="5" fill="#FFF9F0" stroke="#8C6D4F" strokeWidth="2.2" />
          <path d="M15 23C19 20 29 20 33 23V36C33 37.5 32 38.5 30.5 38.5H17.5C16 38.5 15 37.5 15 36V23Z" fill="#F9F4E8" />
          <rect x="15" y="8" width="18" height="6" rx="2.5" fill="#D4A676" stroke="#78522E" strokeWidth="2" />
          <circle cx="19" cy="29" r="1.3" fill="#DCC9AE" />
          <circle cx="25" cy="26.5" r="1.4" fill="#E3D2B8" />
          <circle cx="28.5" cy="32.5" r="1.3" fill="#DCC9AE" />
          <circle cx="22" cy="34" r="1.2" fill="#D4BC9A" />
          <path d="M17 17V21" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {short === 'milk' && (
        <g>
          <path
            d="M17 9H29L33 19V37C33 39 31.4 40.5 29.4 40.5H16.6C14.6 40.5 13 39 13 37V19L17 9Z"
            fill="#FFFDF8"
            stroke="#5D7B93"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M14.5 22H31.5V36.8C31.5 38 30.5 39 29.3 39H16.7C15.5 39 14.5 38 14.5 36.8V22Z" fill="#EEF6FB" />
          <path d="M31 19C35.5 19 37 22 37 25.5C37 28.5 35.5 31 32.5 31.5" stroke="#5D7B93" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M16 9H30" stroke="#7BA0BD" strokeWidth="3" strokeLinecap="round" />
          <path d="M18 15L16.5 19.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {short === 'egg' && (
        <g>
          <path
            d="M24 7C17 7 12 19 12 28C12 35.5 17.3 41 24 41C30.7 41 36 35.5 36 28C36 19 31 7 24 7Z"
            fill="#F9EFE0"
            stroke="#8A6340"
            strokeWidth="2.3"
          />
          <ellipse cx="20.2" cy="19.5" rx="3.4" ry="5.5" transform="rotate(14 20.2 19.5)" fill="#FFFFFF" opacity="0.85" />
          <circle cx="29" cy="31" r="6" fill="#F8B938" stroke="#A66A14" strokeWidth="1.8" />
          <circle cx="27.3" cy="29.3" r="1.8" fill="#FFE8A3" />
        </g>
      )}

      {short === 'butter' && (
        <g>
          <path
            d="M8 25L18 15H39L29 25H8Z"
            fill="#FDE79B"
            stroke="#9C7125"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M8 25H29V36H8V25Z"
            fill="#F4CB59"
            stroke="#9C7125"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M29 25L39 15V26L29 36V25Z"
            fill="#E3B139"
            stroke="#9C7125"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M12 29H24" stroke="#FFF4C9" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        </g>
      )}

      {short === 'choco' && (
        <g>
          <path d="M16 14C16 14 22 19 22 25C22 28.5 19.2 31 16 31C12.8 31 10 28.5 10 25C10 19 16 14 16 14Z" fill="#633A26" stroke="#361B0E" strokeWidth="2" strokeLinejoin="round" />
          <path d="M31 12C31 12 37 17 37 23C37 26.5 34.2 29 31 29C27.8 29 25 26.5 25 23C25 17 31 12 31 12Z" fill="#77462E" stroke="#361B0E" strokeWidth="2" strokeLinejoin="round" />
          <path d="M24 22C24 22 30.5 27.5 30.5 33.5C30.5 37.2 27.5 40 24 40C20.5 40 17.5 37.2 17.5 33.5C17.5 27.5 24 22 24 22Z" fill="#522F1E" stroke="#361B0E" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="14.5" cy="23.5" r="1.4" fill="#A06D50" opacity="0.7" />
          <circle cx="29.5" cy="21.5" r="1.4" fill="#B07A5B" opacity="0.7" />
          <circle cx="22.3" cy="32" r="1.5" fill="#9A684C" opacity="0.7" />
        </g>
      )}

      {short === 'cream' && (
        <g>
          <path
            d="M11 33C11 27.5 16.5 25 24 25C31.5 25 37 27.5 37 33C37 37 32 39 24 39C16 39 11 37 11 33Z"
            fill="#FFF7EA"
            stroke="#8B6B4D"
            strokeWidth="2.1"
          />
          <path d="M14 27C14 21 19 19 24 19C29 19 34 21 34 27" fill="#FFFDF9" stroke="#8B6B4D" strokeWidth="2.1" />
          <path d="M18 20C18 15.5 21.5 13 24 13C26.5 13 30 15.5 30 20" fill="#FFFFFF" stroke="#8B6B4D" strokeWidth="2.1" />
          <circle cx="24" cy="11" r="4" fill="#D95B67" stroke="#6E222B" strokeWidth="1.8" />
          <circle cx="22.7" cy="9.7" r="1.2" fill="#FFD1D6" />
        </g>
      )}

      {short === 'vanilla' && (
        <g>
          <path d="M19 8H29V13L33 20V37C33 39 31.2 40.5 29.2 40.5H18.8C16.8 40.5 15 39 15 37V20L19 13V8Z" fill="#B6763E" stroke="#5B3618" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="18" y="6" width="12" height="5" rx="1.8" fill="#6E4524" />
          <rect x="18" y="23" width="12" height="10" rx="2" fill="#FBF2DF" stroke="#8A613A" strokeWidth="1.4" />
          <circle cx="24" cy="28" r="2.2" fill="#D7A15B" />
          <path d="M18 18L19.5 15.5" stroke="#F0C791" strokeWidth="2.1" strokeLinecap="round" />
        </g>
      )}

      {short === 'strawb' && (
        <g>
          <path
            d="M24 12C15 12 11 19 13 28C15 35 20 40 24 40C28 40 33 35 35 28C37 19 33 12 24 12Z"
            fill="#E35D6A"
            stroke="#6B2029"
            strokeWidth="2.2"
          />
          <path d="M15 14L20 9L24 13L28 9L33 14L24 16L15 14Z" fill="#5CA36E" stroke="#284F32" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="19" cy="22" r="1.4" fill="#FFE7A8" />
          <circle cx="28" cy="21" r="1.4" fill="#FFE7A8" />
          <circle cx="23.5" cy="27" r="1.4" fill="#FFE7A8" />
          <circle cx="18.5" cy="30" r="1.3" fill="#FFE7A8" />
          <circle cx="29" cy="30" r="1.3" fill="#FFE7A8" />
          <circle cx="24" cy="34" r="1.3" fill="#FFE7A8" />
        </g>
      )}

      {short === 'cocoa' && (
        <g>
          <path
            d="M12 22H36L34 36.5C33.8 38.2 32.3 39.5 30.6 39.5H17.4C15.7 39.5 14.2 38.2 14 36.5L12 22Z"
            fill="#8D5A40"
            stroke="#432517"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M14 22C15 15 19.5 12 24 12C28.5 12 33 15 34 22H14Z" fill="#73452E" stroke="#432517" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="24" cy="22" rx="12" ry="3.2" fill="#A66D50" />
          <circle cx="20" cy="17" r="1.5" fill="#C28D70" />
          <circle cx="28" cy="16" r="1.4" fill="#C28D70" />
          <rect x="17" y="27" width="14" height="7" rx="2" fill="#F2DEC6" opacity="0.85" />
        </g>
      )}

      {short === 'mango' && (
        <g>
          <path d="M25 11C26 7 31 6 33 8C31 11 28 12 25 11Z" fill="#6AA85A" stroke="#2F5428" strokeWidth="1.8" />
          <path d="M24 12V7" stroke="#6E4E2E" strokeWidth="2.3" strokeLinecap="round" />
          <path
            d="M24 10C15 10 10 18 11 27C12 35 17 40 24.5 40C32.5 40 37.5 34 37.5 24C37.5 16 32.5 10 24 10Z"
            fill="#F5B841"
            stroke="#7A4C10"
            strokeWidth="2.2"
          />
          <path d="M18 17C15 21 15 27 17.5 32" stroke="#FFE48A" strokeWidth="3.2" strokeLinecap="round" opacity="0.85" />
          <circle cx="30" cy="19" r="3.5" fill="#E87A54" opacity="0.4" />
        </g>
      )}

      {short === 'honey' && (
        <g>
          <path
            d="M15 15H33L36 22V35C36 38 33.5 40.5 30.5 40.5H17.5C14.5 40.5 12 38 12 35V22L15 15Z"
            fill="#EBA834"
            stroke="#7D4C0B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="16" y="9" width="16" height="6.5" rx="2.5" fill="#D9B382" stroke="#7A5226" strokeWidth="2" />
          <path d="M16 17C18 22 21 20 22 25C23 21 27 22 29 17" fill="#FBE08C" opacity="0.7" />
          <rect x="17" y="27" width="14" height="8" rx="2" fill="#FFF4D6" opacity="0.9" />
          <path d="M20 31H28" stroke="#B67622" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {short === 'cheese' && (
        <g>
          <path
            d="M9 28L25 13L39 24L37 36H9V28Z"
            fill="#F9E8C6"
            stroke="#8B6E48"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M9 28H37" stroke="#E2CCA0" strokeWidth="2.2" />
          <path d="M14 25L24 16" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
          <ellipse cx="23" cy="32" rx="4" ry="1.8" fill="#EBD5AD" />
        </g>
      )}

      {short === 'boba' && (
        <g>
          <path d="M28 7L24 28" stroke="#C86B4A" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M13 15H35L32 38C31.7 39.5 30.5 40.5 29 40.5H19C17.5 40.5 16.3 39.5 16 38L13 15Z"
            fill="#EAD3B5"
            stroke="#6B442A"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M11 15H37" stroke="#FFFDF8" strokeWidth="4" strokeLinecap="round" />
          <circle cx="20" cy="34" r="2.8" fill="#472A1B" />
          <circle cx="25.5" cy="35.5" r="2.8" fill="#472A1B" />
          <circle cx="29" cy="31.5" r="2.6" fill="#472A1B" />
          <circle cx="19" cy="29" r="2.5" fill="#472A1B" />
          <circle cx="24" cy="30" r="2.5" fill="#472A1B" />
        </g>
      )}
    </svg>
  );
}
