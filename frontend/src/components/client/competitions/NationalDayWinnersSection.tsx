import React from 'react';
import { EID_AL_COMPETITION_GROUPS, EID_AL_BEST_SCHOOLS } from '@/constants/eidAlCompetitionWinners';
import type { CompetitionStudent } from '@/constants/aiArtCompetitionWinners';

// Drop-in replacement for the existing component. No new dependencies or assets.
type AwardType = 'trophy' | 'gold' | 'silver' | 'bronze';
type CategoryKey = AwardType | 'best-schools';

interface CategoryConfig<K extends CategoryKey = CategoryKey> {
  key: K;
  title: string;
  panelLight: string;
  panelDark: string;
  ribbonLight: string;
  ribbonDark: string;
  ink: string;
  accent: string;
  border: string;
  badge: string;
  wave: string;
  metalLight: string;
  metalMid: string;
  metalDark: string;
  laurel: string;
  ribbon: string;
  ribbonShade: string;
}

const CATEGORIES: CategoryConfig<AwardType>[] = [
  {
    key: 'trophy',
    title: 'National Trophy Winners',
    panelLight: '#fffdf4',
    panelDark: '#ffedc7',
    ribbonLight: '#ffe8a2',
    ribbonDark: '#ffcf65',
    ink: '#5d340b',
    accent: '#e79a08',
    border: '#f1d096',
    badge: '#ffedb5',
    wave: '#f7be50',
    metalLight: '#fff4a0',
    metalMid: '#ffbe17',
    metalDark: '#b66900',
    laurel: '#ecaa25',
    ribbon: '#c37b06',
    ribbonShade: '#9e5400',
  },
  {
    key: 'gold',
    title: 'Gold Medal Winners',
    panelLight: '#fffdf5',
    panelDark: '#fff0cd',
    ribbonLight: '#ffe9ad',
    ribbonDark: '#ffd472',
    ink: '#60370b',
    accent: '#e9a108',
    border: '#f1d69e',
    badge: '#ffedb6',
    wave: '#f6c34d',
    metalLight: '#fff6b6',
    metalMid: '#ffbd13',
    metalDark: '#b97500',
    laurel: '#eaae35',
    ribbon: '#ed3e48',
    ribbonShade: '#aa1024',
  },
  {
    key: 'silver',
    title: 'Silver Medal Winners',
    panelLight: '#f6faff',
    panelDark: '#e3eefc',
    ribbonLight: '#e3efff',
    ribbonDark: '#c6def9',
    ink: '#23476f',
    accent: '#439bea',
    border: '#c7daee',
    badge: '#e8eef6',
    wave: '#97bfee',
    metalLight: '#f7fcff',
    metalMid: '#bccbdf',
    metalDark: '#657891',
    laurel: '#87a9cd',
    ribbon: '#2188e7',
    ribbonShade: '#1249a2',
  },
  {
    key: 'bronze',
    title: 'Bronze Medal Winners',
    panelLight: '#fffaf5',
    panelDark: '#fce9d9',
    ribbonLight: '#ffe5d5',
    ribbonDark: '#f9c8a9',
    ink: '#733914',
    accent: '#c96c20',
    border: '#efcfb5',
    badge: '#ffe6cd',
    wave: '#edab79',
    metalLight: '#ffe0aa',
    metalMid: '#e68a3c',
    metalDark: '#9b4816',
    laurel: '#dba055',
    ribbon: '#6ca62c',
    ribbonShade: '#356a19',
  },
];

// The school category is intentionally separate from the student trophy.
// Distinct key = distinct styling, heading IDs, and SVG gradient IDs.
const BEST_SCHOOL_CONFIG: CategoryConfig<'best-schools'> = {
  key: 'best-schools',
  title: 'Best School Trophy Winners',
  panelLight: '#f5fdf9',
  panelDark: '#d9f3e8',
  ribbonLight: '#207c68',
  ribbonDark: '#135447',
  ink: '#145446',
  accent: '#19856f',
  border: '#a9d9c9',
  badge: '#e1f6ed',
  wave: '#77c8b0',
  metalLight: '#fff2ad',
  metalMid: '#eeb839',
  metalDark: '#a66c14',
  laurel: '#d4a432',
  ribbon: '#207c68',
  ribbonShade: '#135447',
};

// Using React's element factory keeps this self-contained, including all SVGs.
const h = React.createElement;

function categoryStyle(config: CategoryConfig): React.CSSProperties {
  return {
    '--ndw-panel-light': config.panelLight,
    '--ndw-panel-dark': config.panelDark,
    '--ndw-ribbon-light': config.ribbonLight,
    '--ndw-ribbon-dark': config.ribbonDark,
    '--ndw-ink': config.ink,
    '--ndw-accent': config.accent,
    '--ndw-border': config.border,
    '--ndw-badge': config.badge,
    '--ndw-wave': config.wave,
  } as React.CSSProperties;
}

// A real leafy branch, rather than a single curved stroke.
function LaurelBranch({ color }: { color: string }) {
  return h(
    'g',
    { fill: color },
    h('path', { d: 'M43 96C20 84 9 58 17 23', fill: 'none', stroke: color, strokeWidth: 2.2, strokeLinecap: 'round' }),
    h('path', { d: 'M17 26C9 17 13 8 24 2C25 13 23 21 17 26Z' }),
    h('path', { d: 'M15 41C5 37 1 27 3 17C13 21 19 30 15 41Z' }),
    h('path', { d: 'M15 42C17 30 25 25 36 25C33 35 25 42 15 42Z' }),
    h('path', { d: 'M16 57C4 54 0 44 0 34C11 37 19 45 16 57Z' }),
    h('path', { d: 'M17 58C19 46 28 42 39 43C34 53 26 58 17 58Z' }),
    h('path', { d: 'M23 72C10 72 3 63 1 53C13 53 23 61 23 72Z' }),
    h('path', { d: 'M24 72C23 60 31 54 42 52C40 63 33 71 24 72Z' }),
    h('path', { d: 'M32 85C20 88 11 81 6 72C18 70 28 75 32 85Z' }),
    h('path', { d: 'M33 85C30 74 35 65 45 60C47 70 42 81 33 85Z' }),
    h('path', { d: 'M43 95C32 100 22 96 16 88C28 83 39 87 43 95Z' }),
  );
}

function HeaderLaurel({ mirrored = false }: { mirrored?: boolean }) {
  return h(
    'svg',
    { className: 'ndw-header-laurel', viewBox: '0 0 49 100', fill: 'none', 'aria-hidden': true, focusable: 'false' },
    h('g', { transform: mirrored ? 'translate(49 0) scale(-1 1)' : undefined },
      h(LaurelBranch, { color: '#e6a11c' }),
    ),
  );
}

const STAR = '0,-17 5.1,-5.6 17,-4.7 8,3 10.8,15 0,8.5 -10.8,15 -8,3 -17,-4.7 -5.1,-5.6';

// A gold schoolhouse emblem: gabled roof, star, arched entrance, windowed
// wings, stepped plinth, and detailed golden laurels. No flags or photo assets.
// A compact variation is used for the heading and every school card.
function SchoolEmblem({ instance, compact = false }: { instance: string; compact?: boolean }) {
  const prefix = `ndw-best-schools-${instance}`;
  const gold = `${prefix}-gold`;
  const roof = `${prefix}-roof`;
  const body = `${prefix}-body`;
  const base = `${prefix}-base`;
  const pane = `${prefix}-pane`;
  const paint = (id: string) => `url(#${id})`;

  const Window = ({ x, y }: { x: number; y: number }) =>
    h('g', null,
      h('rect', { x: x - 1.2, y: y - 1.2, width: 14.4, height: 20.4, rx: 2.2, fill: '#a86d13' }),
      h('rect', { x, y, width: 12, height: 18, rx: 1.5, fill: paint(pane), stroke: '#fff0aa', strokeWidth: 1 }),
      h('path', { d: `M${x + 6} ${y + 1}v16M${x + 1} ${y + 9}h10`, stroke: '#dba747', strokeWidth: 1.1 }),
    );

  return h(
    'svg',
    {
      className: compact ? 'ndw-award-mini ndw-school-emblem-mini' : 'ndw-award-art ndw-school-emblem-art',
      viewBox: compact ? '25 24 110 108' : '0 0 160 150',
      fill: 'none',
      'aria-hidden': true,
      focusable: 'false',
    },
    h('defs', null,
      h('linearGradient', { id: gold, x1: '0%', y1: '0%', x2: '100%', y2: '72%' },
        h('stop', { stopColor: '#b87b14' }),
        h('stop', { offset: '.18', stopColor: '#fff3af' }),
        h('stop', { offset: '.47', stopColor: '#f3c44d' }),
        h('stop', { offset: '.7', stopColor: '#ffea91' }),
        h('stop', { offset: '1', stopColor: '#b77a11' }),
      ),
      h('linearGradient', { id: roof, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
        h('stop', { stopColor: '#ffe9a0' }),
        h('stop', { offset: '.48', stopColor: '#dfab2b' }),
        h('stop', { offset: '1', stopColor: '#965a0c' }),
      ),
      h('linearGradient', { id: body, x1: '0%', y1: '0%', x2: '100%', y2: '8%' },
        h('stop', { stopColor: '#e2aa32' }),
        h('stop', { offset: '.36', stopColor: '#ffe9a1' }),
        h('stop', { offset: '.76', stopColor: '#ffdc74' }),
        h('stop', { offset: '1', stopColor: '#cd9123' }),
      ),
      h('linearGradient', { id: base, x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
        h('stop', { stopColor: '#fff0b7' }),
        h('stop', { offset: '.48', stopColor: '#edbd45' }),
        h('stop', { offset: '1', stopColor: '#bd801a' }),
      ),
      h('linearGradient', { id: pane, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
        h('stop', { stopColor: '#429b87' }),
        h('stop', { offset: '1', stopColor: '#155447' }),
      ),
    ),
    !compact && h('g', null,
      // A translucent halo and laurel wreath set behind the school.
      h('circle', { cx: 80, cy: 75, r: 61, fill: '#fff9e7', opacity: '.84' }),
      h('circle', { cx: 80, cy: 75, r: 59, stroke: '#d4a432', strokeWidth: 1.1, strokeDasharray: '3 5', opacity: '.5' }),
      h('ellipse', { cx: 80, cy: 137, rx: 50, ry: 5, fill: '#145446', opacity: '.15' }),
      h('g', { transform: 'translate(4 44) scale(.79)' }, h(LaurelBranch, { color: '#d4a432' })),
      h('g', { transform: 'translate(156 44) scale(-.79 .79)' }, h(LaurelBranch, { color: '#d4a432' })),
      h('path', { d: 'M23 25l2.5 5.5 5.5 2.5-5.5 2.5L23 41l-2.5-5.5L15 33l5.5-2.5zM135 19l2 4 4 2-4 2-2 4-2-4-4-2 4-2z', fill: '#dda82b' }),
      h('path', { d: 'M115 7l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z', fill: '#fff' }),
    ),
    // School wings and their sloping gold roofs.
    h('rect', { x: 35, y: 64, width: 90, height: 49, rx: 2, fill: paint(body), stroke: '#a96e14', strokeWidth: 1.5 }),
    h('path', { d: 'M30 65L40 53H61V66ZM99 53H120L130 65V66H99Z', fill: paint(roof), stroke: '#a56b14', strokeWidth: 1.6, strokeLinejoin: 'round' }),
    h('path', { d: 'M36 65H61M99 65H124', stroke: '#fff0b2', strokeWidth: 1.8, strokeLinecap: 'round' }),
    h(Window, { x: 42, y: 76 }),
    h(Window, { x: 106, y: 76 }),
    // The central tower sits forward of the wings.
    h('rect', { x: 58, y: 50, width: 44, height: 64, rx: 1.5, fill: paint(gold), stroke: '#a56b14', strokeWidth: 1.5 }),
    h('path', { d: 'M52 53L80 28L108 53Z', fill: paint(roof), stroke: '#9f6410', strokeWidth: 1.6, strokeLinejoin: 'round' }),
    h('path', { d: 'M59 49L80 31L101 49', stroke: '#fff1b4', strokeWidth: 2.1, strokeLinecap: 'round', strokeLinejoin: 'round' }),
    h('rect', { x: 54, y: 52, width: 52, height: 5, rx: 1.8, fill: paint(base), stroke: '#a56b14', strokeWidth: 1 }),
    // The star is the school's award seal, not a national symbol.
    h('circle', { cx: 80, cy: 47, r: 9.4, fill: '#fff5c3', stroke: '#b9801a', strokeWidth: 1 }),
    h('polygon', { points: STAR, transform: 'translate(80 47) scale(.41)', fill: '#d69a21', stroke: '#a36b11', strokeWidth: 1.4, strokeLinejoin: 'round' }),
    h('rect', { x: 62, y: 59, width: 4, height: 49, rx: 1.4, fill: '#fff2b7', opacity: '.75' }),
    h('rect', { x: 94, y: 59, width: 4, height: 49, rx: 1.4, fill: '#b77b16', opacity: '.55' }),
    // Door arch and gold mullion.
    h('path', { d: 'M69 111V85A11 11 0 0 1 91 85V111Z', fill: '#a66d13', stroke: '#fff0aa', strokeWidth: 2 }),
    h('path', { d: 'M72 109V85A8 8 0 0 1 88 85V109Z', fill: paint(pane), stroke: '#e4b94d', strokeWidth: 1 }),
    h('path', { d: 'M80 79v30', stroke: '#e7bc55', strokeWidth: 1.2 }),
    h('circle', { cx: 83, cy: 98, r: 1.5, fill: '#ffe89b' }),
    // Layered stepped plinth.
    h('rect', { x: 35, y: 108, width: 90, height: 7, rx: 2, fill: paint(base), stroke: '#9f6611', strokeWidth: 1 }),
    h('rect', { x: 31, y: 115, width: 98, height: 7, rx: 2, fill: paint(gold), stroke: '#a66d13', strokeWidth: 1 }),
    h('rect', { x: 27, y: 122, width: 106, height: 6, rx: 2, fill: paint(base), stroke: '#a66d13', strokeWidth: 1 }),
    h('path', { d: 'M34 116h92M30 123h100', stroke: '#fff0b7', strokeWidth: 1.4, strokeLinecap: 'round' }),
  );
}

// All artwork is inline vector: metallic shading, ribbon folds, highlights,
// realistic laurel leaves, and a podium for the national trophy.
// Unique gradient IDs ensure small and large award graphics never conflict.
function AwardArt({
  config,
  instance,
  compact = false,
}: {
  config: CategoryConfig;
  instance: string;
  compact?: boolean;
}) {
  if (config.key === 'best-schools') {
    return h(SchoolEmblem, { instance, compact });
  }
  const prefix = `ndw-${config.key}-${instance}`;
  const metal = `${prefix}-metal`;
  const rim = `${prefix}-rim`;
  const face = `${prefix}-face`;
  const ribbon = `${prefix}-ribbon`;
  const podium = `${prefix}-podium`;
  const paint = (id: string) => `url(#${id})`;
  const isTrophy = config.key === 'trophy';
  // Match the copper-colored small bronze badges in the visual reference.
  const ribbonLight = compact && config.key === 'bronze' ? '#e99041' : config.ribbon;
  const ribbonDark = compact && config.key === 'bronze' ? '#a74b1b' : config.ribbonShade;

  return h(
    'svg',
    {
      viewBox: compact ? (isTrophy ? '23 16 114 111' : '39 7 82 123') : '0 0 160 150',
      className: compact ? 'ndw-award-mini' : 'ndw-award-art',
      fill: 'none',
      'aria-hidden': true,
      focusable: 'false',
    },
    h('defs', null,
      h('linearGradient', { id: metal, x1: '0%', y1: '0%', x2: '100%', y2: '25%' },
        h('stop', { stopColor: config.metalDark }),
        h('stop', { offset: '.19', stopColor: config.metalLight }),
        h('stop', { offset: '.43', stopColor: config.metalMid }),
        h('stop', { offset: '.74', stopColor: config.metalLight }),
        h('stop', { offset: '1', stopColor: config.metalDark }),
      ),
      h('linearGradient', { id: rim, x1: '12%', y1: '0%', x2: '92%', y2: '100%' },
        h('stop', { stopColor: config.metalLight }),
        h('stop', { offset: '.38', stopColor: config.metalMid }),
        h('stop', { offset: '.68', stopColor: config.metalDark }),
        h('stop', { offset: '1', stopColor: config.metalLight }),
      ),
      h('linearGradient', { id: face, x1: '18%', y1: '0%', x2: '80%', y2: '100%' },
        h('stop', { stopColor: config.metalLight }),
        h('stop', { offset: '.48', stopColor: config.metalMid }),
        h('stop', { offset: '1', stopColor: config.metalDark }),
      ),
      h('linearGradient', { id: ribbon, x1: '0%', y1: '0%', x2: '100%', y2: '0%' },
        h('stop', { stopColor: ribbonDark }),
        h('stop', { offset: '.3', stopColor: ribbonLight }),
        h('stop', { offset: '.56', stopColor: ribbonLight }),
        h('stop', { offset: '1', stopColor: ribbonDark }),
      ),
      h('linearGradient', { id: podium, x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
        h('stop', { stopColor: '#fff0a7' }),
        h('stop', { offset: '1', stopColor: '#eea522' }),
      ),
    ),
    !compact && h('g', null,
      h('ellipse', { cx: 80, cy: 137, rx: 53, ry: 6, fill: config.metalDark, opacity: '.12' }),
      h('g', { transform: 'translate(5 43) scale(.78)' }, h(LaurelBranch, { color: config.laurel })),
      h('g', { transform: 'translate(155 43) scale(-.78 .78)' }, h(LaurelBranch, { color: config.laurel })),
      h('path', { d: 'M25 19l2 5 5 2-5 2-2 5-2-5-5-2 5-2z', fill: config.metalMid, opacity: '.86' }),
      h('path', { d: 'M127 38l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z', fill: config.metalMid }),
      h('path', { d: 'M48 8l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z', fill: '#fff', opacity: '.98' }),
    ),
    isTrophy
      ? h('g', null,
        !compact && h('g', null,
          h('rect', { x: 25, y: 126, width: 35, height: 13, rx: 2.5, fill: paint(podium) }),
          h('rect', { x: 56, y: 118, width: 48, height: 21, rx: 3, fill: paint(podium) }),
          h('rect', { x: 100, y: 129, width: 35, height: 10, rx: 2, fill: paint(podium) }),
          h('path', { d: 'M25 127h35M57 119h46M101 130h33', stroke: '#fff5c7', strokeWidth: 2, strokeLinecap: 'round' }),
        ),
        // Thick, shaded metal handles sit behind the cup.
        h('path', { d: 'M46 35H34Q26 35 28 48C30 64 39 72 53 76M114 35h12q8 0 6 13c-2 16-11 24-25 28', stroke: config.metalDark, strokeWidth: 9, strokeLinecap: 'round' }),
        h('path', { d: 'M46 35H34Q26 35 28 48C30 64 39 72 53 76M114 35h12q8 0 6 13c-2 16-11 24-25 28', stroke: paint(metal), strokeWidth: 6.5, strokeLinecap: 'round' }),
        h('path', { d: 'M45 28H115L111 49C109 68 98 82 85 86H75C62 82 51 68 49 49Z', fill: paint(metal), stroke: config.metalDark, strokeWidth: 1.6 }),
        h('path', { d: 'M57 33L60 52C62 66 68 74 74 77C63 58 64 44 64 34Z', fill: '#fff8d5', opacity: '.72' }),
        h('path', { d: 'M100 34L97 55C95 67 91 75 87 79C100 73 104 58 106 34Z', fill: config.metalDark, opacity: '.27' }),
        h('rect', { x: 43, y: 23, width: 74, height: 9, rx: 4.5, fill: paint(rim), stroke: config.metalDark, strokeWidth: 1.2 }),
        h('path', { d: 'M49 25.5h61', stroke: '#fff3c0', strokeWidth: 2, strokeLinecap: 'round' }),
        h('polygon', { points: STAR, transform: 'translate(80 53) scale(.85)', fill: '#fff3a4', stroke: '#e89b03', strokeWidth: 1.8, strokeLinejoin: 'round' }),
        h('path', { d: 'M74 85H86C83 94 84 101 95 105L99 108H61L65 105C76 101 77 94 74 85Z', fill: paint(metal), stroke: config.metalDark, strokeWidth: 1.2 }),
        h('rect', { x: 61, y: 106, width: 38, height: 7, rx: 3, fill: paint(rim), stroke: config.metalDark, strokeWidth: 1 }),
        h('rect', { x: 54, y: 113, width: 52, height: 7, rx: 2.5, fill: paint(metal), stroke: config.metalDark, strokeWidth: 1.1 }),
      )
      : h('g', null,
        // Two overlapping ribbon strips; darker inner edges suggest folds.
        h('path', { d: 'M43 12H65L89 66L75 77Z', fill: paint(ribbon), stroke: ribbonDark, strokeWidth: 1.1 }),
        h('path', { d: 'M50 13H56L81 69L77 71Z', fill: '#fff', opacity: '.2' }),
        h('path', { d: 'M95 12H117L85 77L70 66Z', fill: paint(ribbon), stroke: ribbonDark, strokeWidth: 1.1 }),
        h('path', { d: 'M101 13H107L78 70L74 68Z', fill: '#fff', opacity: '.25' }),
        h('rect', { x: 72, y: 61, width: 16, height: 10, rx: 3, fill: paint(metal), stroke: config.metalDark, strokeWidth: 1.1 }),
        h('circle', { cx: 80, cy: 96, r: 32, fill: paint(rim), stroke: config.metalDark, strokeWidth: 1.5 }),
        h('circle', { cx: 80, cy: 96, r: 27.5, fill: paint(face), stroke: config.metalLight, strokeWidth: 2 }),
        h('circle', { cx: 80, cy: 96, r: 23.3, fill: 'none', stroke: config.metalDark, strokeWidth: 1, opacity: '.47' }),
        h('path', { d: 'M60 79A26 26 0 0 1 87 70', fill: 'none', stroke: '#fff', strokeWidth: 2.6, strokeLinecap: 'round', opacity: '.62' }),
        h('path', { d: 'M72 119A26 26 0 0 0 101 108', fill: 'none', stroke: config.metalDark, strokeWidth: 1.6, strokeLinecap: 'round', opacity: '.44' }),
        h('polygon', { points: STAR, transform: 'translate(80 96)', fill: config.metalLight, stroke: config.metalDark, strokeWidth: 1.6, strokeLinejoin: 'round' }),
        h('path', { d: 'M80 81L85 91L96 92L85 95L80 89Z', fill: '#fff', opacity: '.5' }),
      ),
  );
}

function PanelWaves() {
  return h(
    'svg',
    { className: 'ndw-panel-waves', viewBox: '0 0 1200 260', preserveAspectRatio: 'none', 'aria-hidden': true, focusable: 'false' },
    h('path', { d: 'M0 12C75 29 119 80 215 55C325 26 420 18 540 25L0 0Z', fill: 'var(--ndw-wave)', opacity: '.25' }),
    h('path', { d: 'M0 206C105 221 139 259 264 255C420 248 545 196 725 220C935 247 1060 218 1200 191V260H0Z', fill: 'var(--ndw-wave)', opacity: '.27' }),
    h('path', { d: 'M0 234C150 285 243 226 420 240C664 260 817 233 1000 244C1083 249 1141 230 1200 223V260H0Z', fill: 'var(--ndw-wave)', opacity: '.16' }),
  );
}

function SectionDecoration() {
  return h(
    'div',
    { className: 'ndw-decoration', 'aria-hidden': true },
    h('svg', { className: 'ndw-top-wave', viewBox: '0 0 1440 280', preserveAspectRatio: 'none', focusable: 'false' },
      h('path', { d: 'M0 70C255 30 310 225 600 208C900 190 1110 35 1440 40V280H0Z', fill: '#f8d99a', opacity: '.17' }),
      h('path', { d: 'M0 112C244 101 384 247 620 225C945 203 1186 82 1440 102V280H0Z', fill: '#ffedc3', opacity: '.27' }),
    ),
    h('svg', { className: 'ndw-confetti', viewBox: '0 0 1120 180', fill: 'none', focusable: 'false' },
      h('path', { d: 'M186 25q12 8 8 18l-7 4q3-10-7-16zM111 66q7-11 19-13l5 7q-12 2-18 12zM156 96q6 11 18 16l-5 7q-12-4-20-17zM939 34l9 6-5 8-9-6zM987 65q12-11 24-13l4 8q-12 2-22 13zM958 99q-7-5-11-13l-7 5q5 10 12 15z', fill: '#efa91b' }),
      h('path', { d: 'M131 128l8 4-4 8-8-4zM1024 109l7 6-6 7-7-6z', fill: '#f2c46b' }),
    ),
    h('svg', { className: 'ndw-bottom-wave', viewBox: '0 0 1440 75', preserveAspectRatio: 'none', focusable: 'false' },
      h('path', { d: 'M0 23C150 92 288 0 460 34C685 78 860 49 1045 18C1200-7 1320 60 1440 9V75H0Z', fill: '#ffe9ae', opacity: '.6' }),
      h('path', { d: 'M0 57C200 13 298 79 520 54C800 22 984 92 1200 47C1300 26 1380 47 1440 29V75H0Z', fill: '#ffd875', opacity: '.29' }),
    ),
  );
}

function WinnerCard({
  student,
  config,
  index,
}: {
  student: CompetitionStudent;
  config: CategoryConfig;
  index: number;
}) {
  return h(
    'li',
    { className: 'ndw-card' },
    h('div', { className: 'ndw-card-meta' },
      h(AwardArt, { config, instance: `card-${index}`, compact: true }),
      student.grade ? h('span', { className: 'ndw-grade' }, student.grade) : null,
    ),
    h('h4', { className: 'ndw-name' }, student.name),
    h('p', { className: 'ndw-school' }, student.school),
  );
}

// Shared panel wrapper. The students and schools keep their real data types.
function CategoryPanel({
  config,
  count,
  cards,
}: {
  config: CategoryConfig;
  count: number;
  cards: React.ReactNode;
}) {
  const headingId = `ndw-${config.key}-heading`;
  return h(
    'section',
    {
      className: `ndw-panel ndw-panel--${config.key}`,
      style: categoryStyle(config),
      'aria-labelledby': headingId,
    },
    h(PanelWaves),
    h('div', { className: 'ndw-panel-head' },
      h('div', { className: 'ndw-category-ribbon' },
        h(AwardArt, { config, instance: 'label', compact: true }),
        h('h3', { id: headingId }, config.title),
      ),
      h('span', { className: 'ndw-count' },
        count, ' ', count === 1 ? 'Winner' : 'Winners',
      ),
    ),
    h('div', { className: 'ndw-panel-body' },
      h('div', { className: 'ndw-illustration' },
        h(AwardArt, { config, instance: 'feature' }),
      ),
      h('ul', { className: 'ndw-cards' }, cards),
    ),
  );
}

function AwardCategory({
  config,
  winners,
}: {
  config: CategoryConfig<AwardType>;
  winners: readonly CompetitionStudent[];
}) {
  return h(CategoryPanel, {
    config,
    count: winners.length,
    cards: winners.map((student, index) =>
      h(WinnerCard, {
        key: `${config.key}-${student.name}-${index}`,
        student,
        config,
        index,
      }),
    ),
  });
}

type BestSchool = (typeof EID_AL_BEST_SCHOOLS)[number];

function BestSchoolCard({ school, index }: { school: BestSchool; index: number }) {
  return h(
    'li',
    { className: 'ndw-card ndw-best-school-card' },
    h('div', { className: 'ndw-card-meta' },
      h(SchoolEmblem, { instance: `card-${index}`, compact: true }),
      school.emirate ? h('span', { className: 'ndw-grade' }, school.emirate) : null,
    ),
    h('h4', { className: 'ndw-name' }, school.school),
  );
}

function BestSchoolsCategory() {
  return h(CategoryPanel, {
    config: BEST_SCHOOL_CONFIG,
    count: EID_AL_BEST_SCHOOLS.length,
    cards: EID_AL_BEST_SCHOOLS.map((school, index) =>
      h(BestSchoolCard, {
        key: `best-school-${school.school}-${school.emirate}-${index}`,
        school,
        index,
      }),
    ),
  });
}

// Scoped CSS only. The rest of the page and the project's Tailwind theme
// are untouched. Keep this style block here or move it into your own CSS.
const STYLES = `
.ndw-section,
.ndw-section *,
.ndw-section *::before,
.ndw-section *::after { box-sizing: border-box; }

.ndw-section {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: 58px 0 72px;
  background: radial-gradient(ellipse at 50% 14%, #fff 0%, #fffdf8 50%, #fff8ea 100%);
  color: #101735;
}
.ndw-section .ndw-decoration {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}
.ndw-section .ndw-top-wave,
.ndw-section .ndw-bottom-wave,
.ndw-section .ndw-confetti {
  position: absolute;
  display: block;
  width: 100%;
}
.ndw-section .ndw-top-wave { top: 28px; height: 244px; }
.ndw-section .ndw-bottom-wave { bottom: 0; height: 52px; }
.ndw-section .ndw-confetti { top: 12px; left: 50%; max-width: 1120px; height: 180px; transform: translateX(-50%); }
.ndw-section .ndw-container {
  width: min(100%, 1320px);
  margin: 0 auto;
  padding: 0 32px;
}
.ndw-section .ndw-header {
  max-width: 1000px;
  margin: 0 auto 37px;
  text-align: center;
}
.ndw-section .ndw-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 6px 19px;
  border: 1px solid #e8a11c;
  border-radius: 999px;
  background: linear-gradient(110deg, #fff1c8, #fffaf0 55%, #ffedb5);
  color: #61370b;
  font-size: 13px;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: .035em;
  box-shadow: 0 1px 2px #c57f1214;
}
.ndw-section .ndw-kicker .ndw-award-mini { width: 24px; height: 24px; }
.ndw-section .ndw-title-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin: 13px 0 5px;
}
.ndw-section .ndw-title {
  margin: 0;
  color: #101735;
  font-size: clamp(32px, 4vw, 51px);
  font-weight: 900;
  line-height: 1.13;
  letter-spacing: -.046em;
  text-wrap: balance;
}
.ndw-section .ndw-title span { color: #b96505; }
.ndw-section .ndw-header-laurel {
  display: block;
  flex: 0 0 37px;
  width: 37px;
  height: 68px;
}
.ndw-section .ndw-subtitle {
  margin: 7px auto 0;
  max-width: 760px;
  color: #48556b;
  font-size: clamp(15px, 1.6vw, 19px);
  font-weight: 400;
  line-height: 1.55;
  text-wrap: balance;
}
.ndw-section .ndw-panels {
  display: grid;
  gap: 20px;
}
.ndw-section .ndw-panel {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-width: 0;
  border: 1px solid var(--ndw-border);
  border-radius: 25px;
  background: linear-gradient(110deg, var(--ndw-panel-dark) 0%, var(--ndw-panel-light) 39%, var(--ndw-panel-light) 62%, var(--ndw-panel-dark) 100%);
  box-shadow: 0 4px 0 #ffffffd9, 0 7px 15px #4e34140b;
}
.ndw-section .ndw-panel-waves {
  position: absolute;
  z-index: -1;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
}
.ndw-section .ndw-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-right: 21px;
}
.ndw-section .ndw-category-ribbon {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  min-width: 0;
  max-width: 100%;
  min-height: 57px;
  padding: 8px 29px 8px 24px;
  background: linear-gradient(105deg, var(--ndw-ribbon-dark), var(--ndw-ribbon-light) 57%, var(--ndw-ribbon-dark));
  border-radius: 24px 999px 999px 0;
  border-bottom: 1px solid var(--ndw-border);
}
.ndw-section .ndw-category-ribbon h3 {
  margin: 0;
  font-size: clamp(20px, 2.05vw, 27px);
  font-weight: 850;
  line-height: 1.18;
  letter-spacing: -.035em;
  color: #15182c;
  overflow-wrap: anywhere;
}
.ndw-section .ndw-panel--trophy .ndw-category-ribbon h3,
.ndw-section .ndw-panel--gold .ndw-category-ribbon h3,
.ndw-section .ndw-panel--bronze .ndw-category-ribbon h3 { color: #512b10; }
.ndw-section .ndw-category-ribbon .ndw-award-mini {
  width: 37px;
  height: 41px;
  flex: 0 0 37px;
}
.ndw-section .ndw-count {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  padding: 6px 14px;
  border: 1px solid var(--ndw-accent);
  border-radius: 999px;
  background: #ffffffb3;
  color: var(--ndw-ink);
  font-size: 14px;
  font-weight: 750;
  line-height: 1.3;
  flex-shrink: 0;
}
.ndw-section .ndw-panel-body {
  position: relative;
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr);
  align-items: stretch;
  gap: 15px;
  padding: 15px 20px 22px 17px;
}
.ndw-section .ndw-illustration {
  display: grid;
  place-items: center;
  min-width: 0;
}
.ndw-section .ndw-award-art {
  display: block;
  width: 100%;
  max-width: 165px;
  height: auto;
  filter: drop-shadow(0 4px 4px #86520b16);
  overflow: visible;
}
.ndw-section .ndw-award-mini {
  display: block;
  width: 28px;
  height: 31px;
  flex: 0 0 28px;
  overflow: visible;
}
.ndw-section .ndw-cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  align-items: stretch;
  min-width: 0;
  gap: 13px;
  padding: 0;
  margin: 0;
  list-style: none;
}
.ndw-section .ndw-panel--bronze .ndw-cards { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 11px; }
.ndw-section .ndw-panel--bronze .ndw-panel-body { grid-template-columns: 138px minmax(0, 1fr); }
.ndw-section .ndw-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  min-width: 0;
  min-height: 158px;
  padding: 13px 16px 17px;
  border: 1px solid var(--ndw-border);
  border-bottom: 4px solid var(--ndw-accent);
  border-radius: 16px;
  background: linear-gradient(150deg, #fff 0%, #fffdfa 100%);
  box-shadow: 0 3px 0 #ffffffc7, 0 4px 7px #6845130b;
  transition: transform .18s ease, box-shadow .18s ease;
}
.ndw-section .ndw-card-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  column-gap: 7px;
  row-gap: 3px;
  min-height: 33px;
  margin-bottom: 9px;
}
.ndw-section .ndw-grade {
  display: inline-block;
  max-width: 100%;
  padding: 4px 11px;
  border: 1px solid var(--ndw-border);
  border-radius: 999px;
  background: var(--ndw-badge);
  color: var(--ndw-ink);
  font-size: 12.5px;
  font-weight: 750;
  line-height: 1.25;
  overflow-wrap: anywhere;
}
.ndw-section .ndw-name {
  margin: 0;
  color: #101735;
  font-size: clamp(16px, 1.42vw, 19px);
  font-weight: 850;
  line-height: 1.21;
  letter-spacing: -.024em;
  overflow-wrap: anywhere;
}
.ndw-section .ndw-school {
  margin: 7px 0 0;
  color: #3c4b64;
  font-size: 14px;
  line-height: 1.42;
  font-weight: 450;
  overflow-wrap: anywhere;
}
.ndw-section .ndw-panel--bronze .ndw-card { padding-left: 13px; padding-right: 13px; }
@media (hover: hover) {
  .ndw-section .ndw-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 7px 15px #68451320;
  }
}
@media (max-width: 1199px) {
  .ndw-section .ndw-container { padding-inline: 24px; }
  .ndw-section .ndw-panel--bronze .ndw-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 1023px) {
  .ndw-section .ndw-panel-body,
  .ndw-section .ndw-panel--bronze .ndw-panel-body { grid-template-columns: 125px minmax(0, 1fr); }
  .ndw-section .ndw-cards,
  .ndw-section .ndw-panel--bronze .ndw-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ndw-section .ndw-card { min-height: 139px; }
}
@media (max-width: 639px) {
  .ndw-section { padding: 36px 0 49px; }
  .ndw-section .ndw-container { padding-inline: 13px; }
  .ndw-section .ndw-header { margin-bottom: 25px; }
  .ndw-section .ndw-title-row { gap: 7px; margin-top: 13px; }
  .ndw-section .ndw-title { font-size: clamp(30px, 7.7vw, 39px); }
  .ndw-section .ndw-header-laurel { flex-basis: 22px; width: 22px; height: 43px; }
  .ndw-section .ndw-confetti { display: none; }
  .ndw-section .ndw-subtitle { max-width: 355px; }
  .ndw-section .ndw-panels { gap: 18px; }
  .ndw-section .ndw-panel { border-radius: 20px; }
  .ndw-section .ndw-panel-head { align-items: flex-start; gap: 6px; padding-right: 9px; }
  .ndw-section .ndw-category-ribbon { min-height: 47px; padding: 8px 15px 8px 11px; gap: 6px; border-top-left-radius: 19px; }
  .ndw-section .ndw-category-ribbon h3 { font-size: 18px; }
  .ndw-section .ndw-category-ribbon .ndw-award-mini { width: 28px; height: 31px; flex-basis: 28px; }
  .ndw-section .ndw-count { margin-top: 12px; padding: 4px 9px; font-size: 12px; }
  .ndw-section .ndw-panel-body,
  .ndw-section .ndw-panel--bronze .ndw-panel-body { grid-template-columns: minmax(0, 1fr); gap: 8px; padding: 6px 11px 16px; }
  .ndw-section .ndw-illustration .ndw-award-art { max-width: 116px; }
  .ndw-section .ndw-cards,
  .ndw-section .ndw-panel--bronze .ndw-cards { gap: 9px; }
  .ndw-section .ndw-card,
  .ndw-section .ndw-panel--bronze .ndw-card { padding: 11px 10px 14px; min-height: 141px; border-radius: 13px; }
  .ndw-section .ndw-name { font-size: 16px; }
  .ndw-section .ndw-school { font-size: 13px; margin-top: 6px; }
  .ndw-section .ndw-grade { font-size: 11.5px; padding: 3px 8px; }
  .ndw-section .ndw-card-meta { column-gap: 5px; margin-bottom: 7px; }
  .ndw-section .ndw-card-meta .ndw-award-mini { width: 23px; height: 26px; flex-basis: 23px; }
}
@media (max-width: 380px) {
  .ndw-section .ndw-header-laurel { display: none; }
  .ndw-section .ndw-category-ribbon { border-bottom-right-radius: 24px; border-top-right-radius: 24px; }
  .ndw-section .ndw-cards,
  .ndw-section .ndw-panel--bronze .ndw-cards { grid-template-columns: minmax(0, 1fr); grid-auto-rows: auto; }
  .ndw-section .ndw-card,
  .ndw-section .ndw-panel--bronze .ndw-card { min-height: 0; padding: 12px 15px 15px; }
}
/* Best School Trophy Winners only:
   emerald/mint panel plus warm gold school emblem, distinct from the trophies. */
.ndw-section .ndw-panel--best-schools {
  background: linear-gradient(112deg, #d9f3e8 0%, #f8fffb 44%, #f1fcf7 71%, #d6f0e6 100%);
  box-shadow: 0 4px 0 #ffffffd9, 0 7px 16px #1454460d;
}
.ndw-section .ndw-panel--best-schools .ndw-category-ribbon {
  border-bottom-color: #135447;
  box-shadow: inset 0 1px 0 #ffffff24;
}
.ndw-section .ndw-panel--best-schools .ndw-category-ribbon h3 {
  color: #fff;
}
.ndw-section .ndw-panel--best-schools .ndw-count {
  background: #f6fffb;
}
.ndw-section .ndw-panel--best-schools .ndw-panel-body {
  grid-template-columns: 138px minmax(0, 1fr);
}
.ndw-section .ndw-panel--best-schools .ndw-cards {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 11px;
}
.ndw-section .ndw-panel--best-schools .ndw-best-school-card {
  min-height: 158px;
  padding-inline: 13px;
  background: linear-gradient(155deg, #fff 0%, #fafffc 100%);
  box-shadow: 0 3px 0 #ffffffc7, 0 4px 8px #1454460d;
}
.ndw-section .ndw-panel--best-schools .ndw-school-emblem-art {
  filter: drop-shadow(0 5px 5px #1454461c);
}
.ndw-section .ndw-panel--best-schools .ndw-school-emblem-mini {
  overflow: visible;
}
.ndw-section .ndw-panel--best-schools .ndw-submissions {
  color: #416459;
  margin-top: 9px;
}
.ndw-section .ndw-panel--best-schools .ndw-submissions strong {
  color: #145446;
  font-weight: 800;
}
@media (hover: hover) {
  .ndw-section .ndw-panel--best-schools .ndw-best-school-card:hover {
    box-shadow: 0 7px 15px #14544622;
  }
}
/* Balanced rows when there is not enough room for five full cards. */
@media (min-width: 1024px) and (max-width: 1199px) {
  .ndw-section .ndw-panel--best-schools .ndw-cards {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
  .ndw-section .ndw-panel--best-schools .ndw-best-school-card {
    grid-column: span 2;
  }
  .ndw-section .ndw-panel--best-schools .ndw-best-school-card:nth-last-child(2):nth-child(3n + 1) {
    grid-column: 2 / span 2;
  }
  .ndw-section .ndw-panel--best-schools .ndw-best-school-card:nth-last-child(2):nth-child(3n + 1) + .ndw-best-school-card {
    grid-column: 4 / span 2;
  }
  .ndw-section .ndw-panel--best-schools .ndw-best-school-card:last-child:nth-child(3n + 1) {
    grid-column: 3 / span 2;
  }
}
@media (max-width: 1023px) {
  .ndw-section .ndw-panel--best-schools .ndw-panel-body {
    grid-template-columns: 125px minmax(0, 1fr);
  }
  .ndw-section .ndw-panel--best-schools .ndw-cards {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .ndw-section .ndw-panel--best-schools .ndw-best-school-card {
    grid-column: span 2;
    min-height: 139px;
  }
  .ndw-section .ndw-panel--best-schools .ndw-best-school-card:last-child:nth-child(odd) {
    grid-column: 2 / span 2;
  }
}
@media (max-width: 639px) {
  .ndw-section .ndw-panel--best-schools .ndw-panel-body {
    grid-template-columns: minmax(0, 1fr);
  }
  .ndw-section .ndw-panel--best-schools .ndw-cards { gap: 9px; }
  .ndw-section .ndw-panel--best-schools .ndw-best-school-card {
    padding-inline: 10px;
    min-height: 141px;
  }
  .ndw-section .ndw-panel--best-schools .ndw-submissions { margin-top: 6px; }
}
@media (max-width: 380px) {
  .ndw-section .ndw-panel--best-schools .ndw-cards {
    grid-template-columns: minmax(0, 1fr);
    grid-auto-rows: auto;
  }
  .ndw-section .ndw-panel--best-schools .ndw-best-school-card,
  .ndw-section .ndw-panel--best-schools .ndw-best-school-card:last-child:nth-child(odd) {
    grid-column: auto;
    min-height: 0;
    padding: 12px 15px 15px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ndw-section .ndw-card { transition: none; }
  .ndw-section .ndw-card:hover { transform: none; }
}
`;

const NationalDayWinnersSection: React.FC = () => {
  return h(
    'section',
    {
      id: 'registration-wizard', // Preserve the existing page's anchor.
      className: 'ndw-section',
      'aria-labelledby': 'ndw-section-heading',
    },
    h('style', null, STYLES),
    h(SectionDecoration),
    h('div', { className: 'ndw-container' },
      h('header', { className: 'ndw-header' },
        h('div', { className: 'ndw-kicker' },
          h(AwardArt, { config: CATEGORIES[0], instance: 'header', compact: true }),
          'COMPETITION WINNERS',
        ),
        h('div', { className: 'ndw-title-row' },
          h(HeaderLaurel, {}),
          h('h2', { className: 'ndw-title', id: 'ndw-section-heading' },
            'Awards and ', h('span', null, 'Recognition'),
          ),
          h(HeaderLaurel, { mirrored: true }),
        ),
        h('p', { className: 'ndw-subtitle' },
          'Celebrating the creativity and talent of our young artists.',
        ),
      ),
      h('div', { className: 'ndw-panels' },
        h(BestSchoolsCategory, { key: 'best-schools' }),
        CATEGORIES.map(config =>
          h(AwardCategory, {
            key: config.key,
            config,
            winners: EID_AL_COMPETITION_GROUPS[config.key] || [],
          }),
        ),
      ),
    ),
  );
};

export default NationalDayWinnersSection;
