import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight, LifeBuoy, Loader2, Lock, Mail, Menu, Play, Plus, Send, User, X,
} from 'lucide-react';

import { PageMeta } from '@/components/seo/PageMeta';
import { PublicReviews } from '@/components/reviews/PublicReviews';
import { PlatformIcon } from '@/components/PlatformIcon';
import { useAuth } from '@/hooks/useAuth';
import { ThemeToggle } from '@/components/ThemeToggle';
import { supabase } from '@/integrations/supabase/client';
import './zolo-home.css';

const navLinks = [
  { label: 'Services', href: '#services' },
  { label: 'Why ZoloSMM', href: '#why' },
  { label: 'How It Works', href: '#how' },
  { label: 'FAQ', href: '#faq' },
];

const platformStrip = [
  { key: 'instagram', name: 'Instagram', color: '#e1306c' },
  { key: 'tiktok', name: 'TikTok', color: '#25f4ee' },
  { key: 'youtube', name: 'YouTube', color: '#ff0033' },
  { key: 'telegram', name: 'Telegram', color: '#229ed9' },
  { key: 'facebook', name: 'Facebook', color: '#1877f2' },
  { key: 'twitter', name: 'Twitter / X', color: '#e7e9ea' },
];

const serviceRows = [
  { key: 'instagram', name: 'Instagram', color: '#e1306c', items: ['Likes', 'Views', 'Comments', 'Shares', 'Saves', 'Followers'] },
  { key: 'tiktok', name: 'TikTok', color: '#25f4ee', items: ['Views', 'Likes', 'Shares', 'Saves', 'Followers'] },
  { key: 'youtube', name: 'YouTube', color: '#ff0033', items: ['Views', 'Likes', 'Subscribers', 'Shorts Views'] },
  { key: 'telegram', name: 'Telegram', color: '#229ed9', items: ['Members', 'Post Views', 'Reactions'] },
  { key: 'facebook', name: 'Facebook', color: '#1877f2', items: ['Followers', 'Likes', 'Views'] },
  { key: 'twitter', name: 'Twitter / X', color: '#e7e9ea', items: ['Followers', 'Likes', 'Views', 'Reposts'] },
];

const bundleCards = [
  {
    key: 'instagram', name: 'Instagram Engagement Bundle', color: '#e1306c',
    text: 'Likes, views, comments, shares and saves for your post or Reel — one order, delivered together at a natural pace.',
    chips: ['Likes', 'Views', 'Comments', 'Shares', 'Saves'],
  },
  {
    key: 'tiktok', name: 'TikTok Engagement Bundle', color: '#25f4ee',
    text: 'Views, likes, shares and saves for your video in a single bundle, paced like real audience growth.',
    chips: ['Views', 'Likes', 'Shares', 'Saves'],
  },
];

const bigCards = [
  {
    key: 'instagram', color: '#e1306c', title: 'Instagram Engagement',
    text: 'Full bundles for posts and Reels — likes, views, comments, shares and saves that grow together, not in a fake spike.',
  },
  {
    key: 'tiktok', color: '#25f4ee', title: 'TikTok Engagement',
    text: 'Views, likes, shares and saves for your videos, delivered steadily so your growth curve looks organic.',
  },
  {
    key: 'youtube', color: '#ff0033', title: 'YouTube Engagement',
    text: 'Views and likes for videos and Shorts, paced over time with live tracking from your dashboard.',
  },
];

const platformCurves = {
  instagram: {
    label: 'Instagram', color: '#e1306c',
    note: 'Instagram: a steady S-curve — likes, comments and saves build up through the week.',
    pts: [2, 7, 18, 38, 62, 82, 93, 100],
  },
  tiktok: {
    label: 'TikTok', color: '#25f4ee',
    note: 'TikTok: a fast early push in the first hours, then a smooth top-up as views settle.',
    pts: [2, 22, 52, 78, 90, 96, 99, 100],
  },
  youtube: {
    label: 'YouTube', color: '#ff0033',
    note: 'YouTube: a slower, longer climb — views keep compounding over the days.',
    pts: [2, 5, 11, 20, 34, 52, 74, 100],
  },
  facebook: {
    label: 'Facebook', color: '#1877f2',
    note: 'Facebook: even, gentle delivery across the whole week for posts and Reels.',
    pts: [3, 10, 22, 40, 58, 74, 88, 100],
  },
} as const;
type PlatformKey = keyof typeof platformCurves;

const trustedCards = [
  { icon: '/icons3d/locked.png', title: 'No Password Required', text: 'We only need your public post link. Your account password is never asked for and never needed.' },
  { icon: '/icons3d/credit-card.png', title: 'Secure Payments', text: 'Top up your wallet with UPI or USDT crypto. See the full price before you order — no hidden charges.' },
  { icon: '/icons3d/shield.png', title: 'Reliable Engagement', text: 'Human-paced delivery with natural growth curves, so your post grows the way a real viral post does.' },
  { icon: '/icons3d/handshake.png', title: 'Built for Creators & Resellers', text: 'One wallet for every platform, live order tracking, and a standard API v2 for reseller panels.' },
];

const whyCards = [
  { icon: '/icons3d/check-button.png', title: 'Guarantee Service', text: 'Every order is monitored from start to finish, with live status in your dashboard.' },
  { icon: '/icons3d/high-voltage.png', title: 'Fast Start', text: 'Most campaigns begin within minutes. Bigger volumes are paced over hours or days.' },
  { icon: '/icons3d/headphone.png', title: 'Support When You Need It', text: 'Live chat on the site and a support ticket system inside your account.' },
  { icon: '/icons3d/gem.png', title: 'Quality Engagement', text: 'Real, organic-style interaction — no bot bursts and no fake spikes on your profile.' },
  { icon: '/icons3d/timer.png', title: 'Instant Order Processing', text: 'Paste your link, pick a bundle, and your order starts moving right away.' },
  { icon: '/icons3d/locked-key.png', title: 'Privacy & Confidentiality', text: 'Only a public link is needed. Your login details stay yours, always.' },
];

const steps = [
  { icon: '/icons3d/id-card.png', title: 'Create your free account', text: 'Sign up in seconds with just your email. No credit card needed.' },
  { icon: '/icons3d/money-bag.png', title: 'Add balance', text: 'Top up your wallet with any UPI app or USDT crypto — balance updates automatically.' },
  { icon: '/icons3d/package.png', title: 'Place your engagement order', text: 'Paste your post link, pick a full engagement bundle, and watch it grow at a natural pace.' },
];

const faqs = [
  {
    q: 'What is an engagement panel?',
    a: 'It is a dashboard where you order social media engagement — likes, views, comments, shares and saves — for your posts, and track delivery live from one wallet.',
  },
  {
    q: 'How do engagement bundles work?',
    a: 'Instead of ordering likes, views and comments separately, a bundle delivers them together in one order, paced naturally so the growth looks organic.',
  },
  {
    q: 'Is the engagement really organic?',
    a: 'Delivery is human-paced with natural growth curves — slow start, strong middle, gentle finish. No bot bursts, no fake spikes, nothing machine-made on your profile.',
  },
  {
    q: 'How do I add balance to my account?',
    a: 'Top up your wallet with UPI or USDT crypto. Your balance updates automatically and is only used for orders you place.',
  },
  {
    q: 'Do you need my password?',
    a: 'Never. We only need the public link to your post or profile. Your password is never asked for.',
  },
  {
    q: 'How fast does an order start?',
    a: 'Most campaigns begin within minutes. Bigger volumes are spread over hours or days so growth stays natural.',
  },
  {
    q: 'Which platforms are supported?',
    a: 'Instagram (including Reels), TikTok, YouTube (including Shorts), Telegram, Facebook and Twitter / X — all from one wallet.',
  },
  {
    q: 'Can resellers connect their own panel?',
    a: 'Yes. ZoloSMM offers a standard API v2 so you can connect your own panel in minutes.',
  },
];

function ArrowChip() {
  return <span className="zl-chip" aria-hidden="true"><ArrowRight size={15} strokeWidth={2.6} /></span>;
}

function CurveChart({ pts }: { pts: readonly number[] }) {
  const { d, area, xy } = useMemo(() => {
    const w = 640, h = 260, pad = 14;
    const points = pts.map((p, i) => [(i / (pts.length - 1)) * (w - pad * 2) + pad, h - (p / 100) * (h - 44) - 26]);
    let path = `M ${points[0][0]} ${points[0][1]}`;
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1]; const [x1, y1] = points[i]; const cx = (x0 + x1) / 2;
      path += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
    }
    return { d: path, area: `${path} L ${points[points.length - 1][0]} ${h - 8} L ${points[0][0]} ${h - 8} Z`, xy: points };
  }, [pts]);
  return (
    <svg viewBox="0 0 640 260" className="zl-chart" role="img" aria-label="Illustrative engagement growth chart">
      <defs>
        <linearGradient id="zlArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a6ff00" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#a6ff00" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[52, 104, 156, 208].map((y) => <line key={y} x1="14" x2="626" y1={y} y2={y} className="zl-grid" />)}
      <path d={area} fill="url(#zlArea)" />
      <path d={d} className="zl-line" />
      {xy.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" className="zl-dot" />)}
    </svg>
  );
}

/* ---- Platform delivery curves (restored from old UI, new theme) ---- */
type PacingPlatform = {
  key: string; icon: string; label: string; color: string; bestFor: string; desc: string;
  rec: string; detail: string; warm: number; peak: number; pts: number[];
};

const pacingPlatforms: PacingPlatform[] = [
  { key: 'organic', icon: '/icons3d/sunrise.png', label: 'Organic', color: '#a855f7', bestFor: 'Standard viral reels & organic growth', desc: 'Mimics a typical viral trajectory where views build up slowly, peak, and then decay naturally.', rec: '24h - 168h (1-7 days)', detail: 'Warmup: 4h · Peak: 8h. Ideal for natural algorithmic growth.', warm: 0.2, peak: 0.67, pts: [0.02, 0.05, 0.18, 0.45, 0.78, 0.92, 0.97] },
  { key: 'universal', icon: '/icons3d/globe.png', label: 'Universal', color: '#6366f1', bestFor: 'Any post, any niche', desc: 'Balanced linear pacing that works for every type of content without big spikes.', rec: '12h - 72h', detail: 'Warmup: 3h · Peak: 12h. Even, steady flow.', warm: 0.15, peak: 0.7, pts: [0.02, 0.17, 0.33, 0.5, 0.66, 0.83, 0.98] },
  { key: 'whop', icon: '/icons3d/credit-card.png', label: 'Whop', color: '#10b981', bestFor: 'Whop membership drops & product launches', desc: 'Optimized for midday commerce traffic. Provides a sustained high-volume plateau during active shopping hours.', rec: '24h - 48h', detail: 'Warmup: 5h · Peak: 10h. Sustained plateau to match drop events.', warm: 0.21, peak: 0.67, pts: [0.03, 0.1, 0.27, 0.42, 0.62, 0.78, 0.9] },
  { key: 'clipstake', icon: '/icons3d/game-die.png', label: 'Clipstake', color: '#f59e0b', bestFor: 'Clip campaigns paid per view', desc: 'Fast front-loaded start so clips qualify early, then a smooth taper.', rec: '12h - 48h', detail: 'Warmup: 2h · Peak: 6h. Early qualifying volume.', warm: 0.1, peak: 0.45, pts: [0.05, 0.4, 0.65, 0.8, 0.9, 0.95, 0.99] },
  { key: 'clipster', icon: '/icons3d/star.png', label: 'Clipster', color: '#eab308', bestFor: 'Short clip creators', desc: 'Two gentle waves that look like shares from different audiences.', rec: '24h - 72h', detail: 'Warmup: 3h · Peak: 2 waves. Natural share bursts.', warm: 0.15, peak: 0.75, pts: [0.02, 0.25, 0.38, 0.45, 0.7, 0.85, 0.96] },
  { key: 'picsart', icon: '/icons3d/artist-palette.png', label: 'Picsart', color: '#ec4899', bestFor: 'Picsart designers & creative portfolios', desc: 'Tailored to creative traffic, peaking in the afternoon with dynamic engagement pacing matching peak creative hours.', rec: '24h - 72h', detail: 'Warmup: 4h · Peak: 8h. Designed for designer portfolios.', warm: 0.2, peak: 0.67, pts: [0.03, 0.18, 0.33, 0.37, 0.55, 0.78, 0.88] },
  { key: 'crosswave', icon: '/icons3d/water-wave.png', label: 'Crosswave', color: '#0ea5e9', bestFor: 'Cross-posting on many platforms', desc: 'Rolling waves that keep each repost alive longer.', rec: '48h - 168h', detail: 'Warmup: 6h · Peak: rolling. Multi-platform reach.', warm: 0.12, peak: 0.8, pts: [0.02, 0.2, 0.3, 0.5, 0.6, 0.8, 0.95] },
  { key: 'vyro', icon: '/icons3d/high-voltage.png', label: 'Vyro', color: '#ef4444', bestFor: 'Fast trend-jacking posts', desc: 'Explosive start to ride a trend while it is hot.', rec: '6h - 24h', detail: 'Warmup: 1h · Peak: 4h. Maximum early speed.', warm: 0.05, peak: 0.35, pts: [0.08, 0.55, 0.78, 0.88, 0.94, 0.97, 0.99] },
  { key: 'clipping', icon: '/icons3d/scroll.png', label: 'Clipping.net', color: '#8b5cf6', bestFor: 'Clipping agencies', desc: 'Slow steady build that stays under platform radar.', rec: '48h - 168h', detail: 'Warmup: 8h · Peak: 24h. Low-risk drip.', warm: 0.25, peak: 0.75, pts: [0.01, 0.06, 0.15, 0.3, 0.5, 0.72, 0.93] },
  { key: 'rewards', icon: '/icons3d/trophy.png', label: 'Content Rewards', color: '#f97316', bestFor: 'Reward / bounty campaigns', desc: 'Hits milestone counts on time for payout checks.', rec: '24h - 72h', detail: 'Warmup: 3h · Peak: 10h. Milestone-paced.', warm: 0.15, peak: 0.6, pts: [0.03, 0.2, 0.42, 0.62, 0.8, 0.92, 0.98] },
  { key: 'promote', icon: '/icons3d/rocket.png', label: 'Promote.fun', color: '#14b8a6', bestFor: 'Promo pushes & giveaways', desc: 'Strong launch burst followed by a long natural tail.', rec: '12h - 48h', detail: 'Warmup: 2h · Peak: 5h. Launch spike.', warm: 0.1, peak: 0.4, pts: [0.06, 0.45, 0.62, 0.72, 0.82, 0.9, 0.96] },
  { key: 'affiliates', icon: '/icons3d/shopping-bags.png', label: 'ClipAffiliates', color: '#3b82f6', bestFor: 'Affiliate product clips', desc: 'Evening-heavy pacing when buyers scroll the most.', rec: '24h - 72h', detail: 'Warmup: 6h · Peak: 6h evening. Buyer hours.', warm: 0.3, peak: 0.75, pts: [0.02, 0.06, 0.12, 0.3, 0.62, 0.86, 0.95] },
  { key: 'overlay', icon: '/icons3d/robot.png', label: 'Overlay AI', color: '#64748b', bestFor: 'AI-generated content', desc: 'Smooth logistic curve with small random variance.', rec: '24h - 96h', detail: 'Warmup: 4h · Peak: 12h. Smooth AI-friendly ramp.', warm: 0.18, peak: 0.7, pts: [0.02, 0.08, 0.25, 0.5, 0.75, 0.9, 0.97] },
  { key: 'genni', icon: '/icons3d/sparkles.png', label: 'Genni', color: '#d946ef', bestFor: 'New accounts & fresh pages', desc: 'Very gentle warm-up so new accounts grow safely.', rec: '72h - 168h', detail: 'Warmup: 12h · Peak: 36h. Safest pacing.', warm: 0.3, peak: 0.8, pts: [0.01, 0.03, 0.08, 0.2, 0.42, 0.7, 0.92] },
];

const pacingArch = [
  { key: 'network', icon: '/icons3d/high-voltage.png', label: 'Delivery Network', title: 'High-speed timing delivery network', text: 'We deliver views and engagement through our timing network. Add funds to your wallet to start campaigns instantly.' },
  { key: 'scurve', icon: '/icons3d/chart.png', label: 'S-Curve', title: 'Natural S-curve pacing', text: 'Every order is split into many small runs that follow the selected curve, so growth looks real instead of arriving all at once.' },
  { key: 'infra', icon: '/icons3d/shield.png', label: 'Infrastructure', title: 'Multiple providers, automatic fallback', text: 'Runs are spread across several providers. If one is slow, the next run goes to another so your timeline stays on track.' },
  { key: 'live', icon: '/icons3d/eye.png', label: 'Live Preview', title: 'See every run before you pay', text: 'The order page shows each run, its time and quantity. After placing, track every run live in your order history.' },
  { key: 'agency', icon: '/icons3d/office-building.png', label: 'Agencies & Scale', title: 'Built for agencies and bulk orders', text: 'Mass orders, saved bundles and API access let agencies run hundreds of posts with the same natural pacing.' },
];

const pacingDurations = [12, 24, 48, 72];

function textOn(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#14141c' : '#ffffff';
}

function PacingSection() {
  const [pk, setPk] = useState('whop');
  const [hours, setHours] = useState(24);
  const p = pacingPlatforms.find((x) => x.key === pk) ?? pacingPlatforms[0];
  const [disp, setDisp] = useState({ pts: p.pts, warm: p.warm, peak: p.peak });
  const dispRef = useRef(disp);
  useEffect(() => {
    const from = dispRef.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 650);
      const e = 1 - Math.pow(1 - t, 3);
      const next = {
        pts: p.pts.map((v, i) => from.pts[i] + (v - from.pts[i]) * e),
        warm: from.warm + (p.warm - from.warm) * e,
        peak: from.peak + (p.peak - from.peak) * e,
      };
      dispRef.current = next;
      setDisp(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pk]);

  const W = 640, H = 280, padX = 14, top = 18, bottom = 252;
  const xy = disp.pts.map((v, i) => [padX + (i / (disp.pts.length - 1)) * (W - padX * 2), bottom - v * (bottom - top - 8)]);
  let d = `M ${xy[0][0]} ${xy[0][1]}`;
  for (let i = 1; i < xy.length; i++) {
    const [x0, y0] = xy[i - 1]; const [x1, y1] = xy[i]; const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  const area = `${d} L ${W - padX} ${bottom} L ${padX} ${bottom} Z`;
  const xWarm = padX + disp.warm * (W - padX * 2);
  const xPeak = padX + disp.peak * (W - padX * 2);
  const wH = Math.round(hours * p.warm), kH = Math.round(hours * p.peak);

  return (
    <section id="platform-curves" className="zl-wrap zl-section">
      <h2>Delivery Curves for <span className="zl-hl zl-hl-lime"><img src="/icons3d/chart.png" alt="" aria-hidden="true" loading="lazy" className="zl-hl-icon zl-hl-img" /> Every Creator Platform</span></h2>
      <p className="zl-sub">
        Whop, Clipster, Clipstake and more — every platform rewards a different growth shape.
        Pick a platform curve below to simulate how your views and engagement are paced over time.
      </p>

      <div className="zl-pace-card">
        <div className="zl-pace-head">
          <span className="zl-pace-label">Select delivery algorithm ({pacingPlatforms.length} platform curves)</span>
          <b style={{ color: p.color }}>{p.label} Curve</b>
        </div>
        <div className="zl-pace-pills" role="tablist" aria-label="Platform curves">
          {pacingPlatforms.map((x) => (
            <button
              key={x.key} role="tab" aria-selected={pk === x.key} onClick={() => setPk(x.key)}
              className={`zl-pace-pill ${pk === x.key ? 'active' : ''}`}
              style={pk === x.key ? { background: x.color, borderColor: x.color, color: textOn(x.color), boxShadow: `0 10px 28px -10px ${x.color}aa` } : undefined}
            >
              <img src={x.icon} alt="" aria-hidden="true" loading="lazy" className="zl-pace-pill-img" />
              {x.label}
            </button>
          ))}
        </div>

        <div className="zl-pace-grid">
          <div className="zl-pace-info">
            <div className="zl-pace-strategy">
              <div className="zl-pace-head">
                <b style={{ color: p.color }}>{p.label} Strategy</b>
                <span className="zl-pace-badge">Optimal FYP Discovery</span>
              </div>
              <p className="zl-pace-best">
                <img src="/icons3d/bullseye.png" alt="" aria-hidden="true" loading="lazy" className="zl-note-img" />
                <span><b>Best For:</b> <span style={{ color: p.color }}>{p.bestFor}</span></span>
              </p>
              <p className="zl-pace-text">{p.desc}</p>
              <div className="zl-pace-meta">
                <span><img src="/icons3d/timer.png" alt="" aria-hidden="true" loading="lazy" className="zl-note-img" /> Rec. Duration: {p.rec}</span>
                <span>{p.detail}</span>
              </div>
            </div>

            <div className="zl-pace-duration">
              <div className="zl-pace-head">
                <span className="zl-pace-label">Pacing duration</span>
                <div className="zl-pace-durs">
                  {pacingDurations.map((h) => (
                    <button key={h} onClick={() => setHours(h)} className={hours === h ? 'active' : ''}>{h}h</button>
                  ))}
                </div>
              </div>
              <div className="zl-pace-slider">
                <input type="range" min={6} max={168} step={1} value={hours} onChange={(e) => setHours(Number(e.target.value))} aria-label="Pacing duration in hours" />
                <b style={{ color: p.color }}>{hours} Hours</b>
              </div>
            </div>
          </div>

          <div className="zl-pace-chartbox">
            <div className="zl-pace-head">
              <span className="zl-pace-label">Algorithmic spline simulation</span>
              <b style={{ color: p.color }}>{p.label.toUpperCase()} • {hours}h</b>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} className="zl-chart" role="img" aria-label={`${p.label} delivery curve over ${hours} hours`}>
              <defs>
                <linearGradient id="zlPaceArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={p.color} stopOpacity="0.42" className="zl-pace-stop" />
                  <stop offset="100%" stopColor={p.color} stopOpacity="0.02" className="zl-pace-stop" />
                </linearGradient>
              </defs>
              <rect className="zl-pace-band-shade" x={padX} y={top} width={Math.max(0, xWarm - padX)} height={bottom - top} fill="rgba(255,255,255,0.025)" />
              <rect x={xWarm} y={top} width={Math.max(0, xPeak - xWarm)} height={bottom - top} fill={p.color} opacity="0.07" className="zl-pace-band" />
              <rect className="zl-pace-band-shade" x={xPeak} y={top} width={Math.max(0, W - padX - xPeak)} height={bottom - top} fill="rgba(255,255,255,0.012)" />
              {[0.25, 0.5, 0.75].map((f) => (
                <line key={f} x1={padX} x2={W - padX} y1={top + f * (bottom - top)} y2={top + f * (bottom - top)} className="zl-grid" />
              ))}
              <line x1={xWarm} x2={xWarm} y1={top} y2={bottom} className="zl-pace-divider" />
              <line x1={xPeak} x2={xPeak} y1={top} y2={bottom} className="zl-pace-divider" />
              <path d={area} fill="url(#zlPaceArea)" />
              <path d={d} fill="none" stroke={p.color} strokeWidth="3.5" strokeLinecap="round" className="zl-pace-line" style={{ filter: `drop-shadow(0 0 10px ${p.color}73)` }} />
              {xy.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="5" fill="var(--zl-card-3)" stroke={p.color} strokeWidth="3" className="zl-pace-dot" />
              ))}
            </svg>
            <div className="zl-chart-axis">
              {[0, 0.25, 0.5, 0.75, 1].map((f) => <span key={f}>{Math.round(hours * f)}h</span>)}
            </div>
            <div className="zl-pace-phases">
              <div>
                <span><img src="/icons3d/sunrise.png" alt="" aria-hidden="true" loading="lazy" className="zl-note-img" /> Warmup</span>
                <b style={{ color: p.color }}>0–{wH}h</b><small>Gradual Pacing</small>
              </div>
              <div>
                <span><img src="/icons3d/high-voltage.png" alt="" aria-hidden="true" loading="lazy" className="zl-note-img" /> Peak</span>
                <b style={{ color: p.color }}>{wH}–{kH}h</b><small>High Volume</small>
              </div>
              <div>
                <span><img src="/icons3d/crescent-moon.png" alt="" aria-hidden="true" loading="lazy" className="zl-note-img" /> Decay</span>
                <b style={{ color: p.color }}>{kH}–{hours}h</b><small>Natural Cooldown</small>
              </div>
            </div>
            <p className="zl-chart-note"><em>(illustrative curve — your runs follow this shape)</em></p>
          </div>
        </div>
      </div>

      <div className="zl-pace-arch">
        {pacingArch.map((a) => (
          <article key={a.key} className="zl-card zl-pace-arch-card">
            <span className="zl-tile zl-tile-sm"><img src={a.icon} alt="" aria-hidden="true" loading="lazy" className="zl-tile-img zl-tile-img-sm" /></span>
            <span className="zl-pace-arch-label">{a.label}</span>
            <h3>{a.title}</h3>
            <p>{a.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

const Index = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [platform, setPlatform] = useState<PlatformKey>('instagram');
  const [displayPts, setDisplayPts] = useState<readonly number[]>(platformCurves.instagram.pts);
  const ptsRef = useRef<readonly number[]>(platformCurves.instagram.pts);
  useEffect(() => {
    const from = ptsRef.current;
    const to = platformCurves[platform].pts;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 650);
      const ease = 1 - Math.pow(1 - t, 3);
      const next = to.map((v, i) => from[i] + (v - from[i]) * ease);
      ptsRef.current = next;
      setDisplayPts(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [platform]);
  type AuthMode = 'signin' | 'signup' | 'forgot' | 'reset';
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [loginError, setLoginError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const { signIn, signUp, user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const authCardRef = useRef<HTMLDivElement>(null);

  const scrollToAuth = () => {
    window.setTimeout(() => {
      authCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const goAuth = (mode: AuthMode) => {
    setAuthMode(mode);
    setLoginError('');
    setAuthSuccess('');
    try { window.history.replaceState(null, '', `/?mode=${mode}#auth`); } catch { /* ignore */ }
    scrollToAuth();
  };

  // Deep links: /?mode=signup#auth, /#auth, and Supabase email links
  // (password recovery arrives with type=recovery in the hash).
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const mode = params.get('mode');
    const hash = location.hash || '';
    if (hash.includes('type=recovery')) {
      setAuthMode('reset');
      setAuthSuccess('Set a new password for your account.');
      scrollToAuth();
      return;
    }
    if (hash.includes('error_description=')) {
      const desc = new URLSearchParams(hash.slice(1)).get('error_description');
      if (desc) setLoginError(desc.replace(/\+/g, ' '));
      setAuthMode('forgot');
      scrollToAuth();
      return;
    }
    if (mode === 'signup' || mode === 'signin' || mode === 'forgot') {
      setAuthMode(mode);
      scrollToAuth();
    } else if (hash === '#auth' || hash === '#login') {
      scrollToAuth();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search, location.hash]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setAuthSuccess('');
    const trimmedEmail = email.trim().toLowerCase();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    setSigningIn(true);
    try {
      if (authMode === 'forgot') {
        if (!emailOk) { setLoginError('Please enter a valid email address'); return; }
        const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
          redirectTo: `${window.location.origin}/`,
        });
        if (error) setLoginError(error.message);
        else setAuthSuccess('Password reset email sent! Check your inbox.');
        return;
      }
      if (authMode === 'reset') {
        if (password.length < 6) { setLoginError('Password must be at least 6 characters.'); return; }
        const { error } = await supabase.auth.updateUser({ password });
        if (error) { setLoginError(error.message || 'Could not update password. Request a new reset link.'); return; }
        setAuthSuccess('Password updated! Taking you to your panel…');
        window.setTimeout(() => navigate('/engagement-order', { replace: true }), 900);
        return;
      }
      if (!emailOk) { setLoginError('Please enter a valid email address'); return; }
      if (!password) { setLoginError('Enter your email and password.'); return; }
      if (authMode === 'signup') {
        if (fullName.trim().length < 2) { setLoginError('Name must be at least 2 characters'); return; }
        if (password.length < 6) { setLoginError('Password must be at least 6 characters.'); return; }
        const { error } = await signUp(trimmedEmail, password, fullName.trim());
        if (error) {
          const msg = error.message.toLowerCase();
          if (msg.includes('already registered')) setLoginError('This email is already registered. Sign in instead.');
          else if (msg.includes('rate limit')) setLoginError('Too many attempts. Wait 5 minutes.');
          else setLoginError(error.message || 'Signup failed.');
          return;
        }
        navigate('/engagement-order', { replace: true });
        return;
      }
      const { error } = await signIn(trimmedEmail, password);
      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes('invalid login credentials')) setLoginError('Incorrect email or password.');
        else if (msg.includes('email not confirmed')) setLoginError('Please verify your email first.');
        else if (msg.includes('rate limit')) setLoginError('Too many attempts. Try again in 5 mins.');
        else setLoginError(error.message || 'Login failed. Please try again.');
        return;
      }
      navigate('/engagement-order', { replace: true });
    } catch {
      setLoginError('Something went wrong. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="zl">
      <PageMeta
        title="ZoloSMM — Engagement Panel for Social Media Growth"
        description="Full engagement bundles for Instagram, TikTok, YouTube and more — likes, views, comments, shares and saves delivered at a natural pace, with UPI & USDT wallet and live tracking."
        canonicalPath="/"
        breadcrumbs={[{ name: 'Home', path: '/' }]}
      />

      <header className="zl-nav">
        <div className="zl-wrap zl-nav-row">
          <Link to="/" className="zl-brand" aria-label="ZoloSMM home">
            <img src="/zolo-logo.png" alt="" className="zl-logo" />
            <span>Zolo<b>SMM</b></span>
          </Link>
          <nav className="zl-nav-links">
            {navLinks.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
          </nav>
          <div className="zl-nav-cta">
            <ThemeToggle />
            <Link to="/support" className="zl-live-pill">
              <span className="zl-live-dot"><img src="/icons3d/headphone.png" alt="" aria-hidden="true" className="zl-live-img" /></span>
              <span className="zl-live-text"><strong>Live chat</strong><em>Online now</em></span>
            </Link>
            <a href="/?mode=signup#auth" className="zl-btn zl-btn-lime" onClick={(e) => { e.preventDefault(); goAuth('signup'); }}>Sign up <ArrowChip /></a>
          </div>
          <button className="zl-menu" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {menuOpen && (
          <div className="zl-wrap zl-mobile-menu">
            {navLinks.map((l) => <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)}>{l.label}</a>)}
            <Link to="/support" onClick={() => setMenuOpen(false)}>Live chat / Support</Link>
            <ThemeToggle withLabel />
            <a href="/?mode=signup#auth" className="zl-btn zl-btn-lime" onClick={(e) => { e.preventDefault(); setMenuOpen(false); goAuth('signup'); }}>Sign up <ArrowChip /></a>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="zl-wrap zl-hero">
        <h1>
          The Best{' '}
          <span className="zl-hl zl-hl-lime"><img src="/icons3d/rocket.png" alt="" aria-hidden="true" className="zl-hl-icon zl-hl-img" /> Engagement</span>
          <br />Panel for Social Media Growth
        </h1>
        <p className="zl-hero-sub">
          Full engagement bundles — likes, views, comments, shares and saves — delivered at a
          natural, human pace for Instagram, TikTok, YouTube, Telegram, Facebook and X.
          Paste your link, pick a bundle, and watch your post grow.
        </p>

        <div id="auth" ref={authCardRef} className="zl-auth-anchor">
        {user && !authLoading && authMode !== 'reset' ? (
          <div className="zl-login-card zl-welcome-card">
            <p className="zl-welcome-title">
              Welcome back{(user.user_metadata?.full_name || '').trim() ? `, ${(user.user_metadata.full_name as string).trim().split(' ')[0]}` : ''}! 👋
            </p>
            <p className="zl-welcome-sub">You are signed in as {user.email}. Pick up where you left off.</p>
            <div className="zl-welcome-actions">
              <Link to="/engagement-order" className="zl-btn zl-btn-lime zl-btn-login">Place Engagement Order <ArrowChip /></Link>
              <Link to="/dashboard" className="zl-btn zl-btn-dark zl-btn-login">Go to Dashboard</Link>
            </div>
          </div>
        ) : (
        <form className="zl-login-card" onSubmit={handleAuth}>
          {(authMode === 'signin' || authMode === 'signup') && (
            <div className="zl-auth-tabs" role="tablist" aria-label="Sign in or sign up">
              <button type="button" role="tab" aria-selected={authMode === 'signin'}
                className={authMode === 'signin' ? 'zl-auth-tab is-active' : 'zl-auth-tab'}
                onClick={() => goAuth('signin')}>Sign in</button>
              <button type="button" role="tab" aria-selected={authMode === 'signup'}
                className={authMode === 'signup' ? 'zl-auth-tab is-active' : 'zl-auth-tab'}
                onClick={() => goAuth('signup')}>Sign up</button>
            </div>
          )}
          {(authMode === 'forgot' || authMode === 'reset') && (
            <p className="zl-auth-heading">{authMode === 'forgot' ? 'Reset your password' : 'Set a new password'}</p>
          )}
          <div className={authMode === 'signup' ? 'zl-login-row zl-login-row-signup' : 'zl-login-row'}>
            {authMode === 'signup' && (
              <label className="zl-field">
                <User size={17} />
                <input type="text" placeholder="Full name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </label>
            )}
            {authMode !== 'reset' && (
              <label className="zl-field">
                <Mail size={17} />
                <input type="email" placeholder="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
            )}
            {authMode !== 'forgot' && (
              <label className="zl-field">
                <Lock size={17} />
                <input type="password" placeholder={authMode === 'reset' ? 'New password' : 'Password'}
                  autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
                  value={password} onChange={(e) => setPassword(e.target.value)} />
              </label>
            )}
            <button type="submit" className="zl-btn zl-btn-lime zl-btn-login" disabled={signingIn} aria-busy={signingIn}>
              {signingIn ? <>
                <Loader2 size={20} strokeWidth={2.5} className="zl-spin" aria-hidden="true" />
                {authMode === 'signup' ? 'Creating account…' : authMode === 'forgot' ? 'Sending…' : authMode === 'reset' ? 'Saving…' : 'Signing in…'}
              </> : <>
                {authMode === 'signup' ? 'Create account' : authMode === 'forgot' ? 'Send reset link' : authMode === 'reset' ? 'Set new password' : 'Sign in'}
                {' '}<ArrowChip />
              </>}
            </button>
          </div>
          {loginError && <p className="zl-login-error">{loginError}</p>}
          {authSuccess && <p className="zl-login-success">{authSuccess}</p>}
          <div className="zl-login-meta">
            {authMode === 'signin' && (<>
              <label className="zl-remember">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me
              </label>
              <button type="button" className="zl-forgot zl-link-btn" onClick={() => goAuth('forgot')}>Forgot password?</button>
              <span className="zl-login-signup">Don&apos;t have an account?{' '}
                <button type="button" className="zl-link-btn zl-signup-link" onClick={() => goAuth('signup')}>Sign up for free!</button>
              </span>
            </>)}
            {authMode === 'signup' && (
              <span className="zl-login-signup">Already have an account?{' '}
                <button type="button" className="zl-link-btn zl-signup-link" onClick={() => goAuth('signin')}>Sign in</button>
              </span>
            )}
            {(authMode === 'forgot' || authMode === 'reset') && (
              <button type="button" className="zl-forgot zl-link-btn" onClick={() => goAuth('signin')}>← Back to sign in</button>
            )}
          </div>
        </form>
        )}
        </div>

        <div className="zl-hero-cta">
          <a href="#services" className="zl-btn zl-btn-lime zl-btn-lg">Our Services <ArrowChip /></a>
          <a href="#how" className="zl-btn zl-btn-dark zl-btn-lg"><span className="zl-play"><Play size={13} fill="currentColor" /></span> How It Works</a>
        </div>

        <ul className="zl-hero-points">
          <li><img src="/icons3d/check-button.png" alt="" aria-hidden="true" className="zl-point-img" /> No password needed</li>
          <li><img src="/icons3d/check-button.png" alt="" aria-hidden="true" className="zl-point-img" /> UPI + USDT wallet</li>
          <li><img src="/icons3d/check-button.png" alt="" aria-hidden="true" className="zl-point-img" /> Live order tracking</li>
          <li><img src="/icons3d/check-button.png" alt="" aria-hidden="true" className="zl-point-img" /> Reseller API v2</li>
        </ul>
      </section>

      {/* PLATFORM STRIP */}
      <section className="zl-strip" aria-label="Supported platforms">
        <p>Engagement for the platforms you use</p>
        <div className="zl-strip-row">
          {platformStrip.map((p) => (
            <span key={p.key} className="zl-strip-item" style={{ color: p.color }}>
              <PlatformIcon platform={p.key} className="zl-strip-icon" />
              <em>{p.name}</em>
            </span>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="zl-wrap zl-section">
        <h2>Our <span className="zl-hl zl-hl-lime"><img src="/icons3d/sparkles.png" alt="" aria-hidden="true" loading="lazy" className="zl-hl-icon zl-hl-img" /> Services</span></h2>
        <p className="zl-sub">
          Explore engagement services for likes, views, comments, shares, saves and followers
          across the platforms you already post on. Choose a bundle that fits your goal and
          manage everything from one dashboard.
        </p>

        <div className="zl-bundles">
          {bundleCards.map((b) => (
            <article key={b.key} className="zl-bundle-card">
              <span className="zl-bundle-icon" style={{ color: b.color, boxShadow: `0 0 34px ${b.color}55` }}>
                <PlatformIcon platform={b.key} className="zl-bundle-svg" />
              </span>
              <h3>{b.name}</h3>
              <p>{b.text}</p>
              <div className="zl-chips">{b.chips.map((c) => <span key={c}>{c}</span>)}</div>
              <Link to="/engagement-order" className="zl-view-link">Order Bundle <ArrowRight size={15} /></Link>
            </article>
          ))}
        </div>

        <div className="zl-service-grid">
          {serviceRows.map((s) => (
            <article key={s.key} className="zl-service-row">
              <span className="zl-service-icon" style={{ color: s.color }}>
                <PlatformIcon platform={s.key} className="zl-service-svg" />
              </span>
              <div>
                <h3>{s.name}</h3>
                <p>{s.items.join(' · ')}</p>
              </div>
              <Link to="/engagement-order" aria-label={`${s.name} services`} className="zl-service-go"><Plus size={16} /></Link>
            </article>
          ))}
        </div>
      </section>

      {/* ONE PANEL */}
      <section className="zl-wrap zl-section">
        <h2>One Panel for <span className="zl-hl zl-hl-violet"><img src="/icons3d/globe.png" alt="" aria-hidden="true" loading="lazy" className="zl-hl-icon zl-hl-img" /> All Your Engagement</span><br />Across Every Platform</h2>
        <p className="zl-sub">
          Manage engagement across Instagram, TikTok, YouTube, Telegram, Facebook and X from
          one dashboard. Find the bundle you need and track every order live.
        </p>
        <div className="zl-big-grid">
          {bigCards.map((c) => (
            <article key={c.key} className="zl-big-card" style={{ boxShadow: `0 24px 60px -30px ${c.color}88` }}>
              <span className="zl-big-icon" style={{ color: c.color, boxShadow: `0 0 30px ${c.color}66` }}>
                <PlatformIcon platform={c.key} className="zl-big-svg" />
              </span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
              <Link to="/engagement-order" className="zl-view-link">View Service <ArrowRight size={15} /></Link>
            </article>
          ))}
        </div>
      </section>

      {/* GROWTH CHART */}
      <section id="curves" className="zl-wrap zl-section">
        <h2>See Your Engagement <span className="zl-hl zl-hl-lime"><img src="/icons3d/chart.png" alt="" aria-hidden="true" loading="lazy" className="zl-hl-icon zl-hl-img" /> Grow Naturally</span></h2>
        <p className="zl-sub">
          No sudden spikes that look machine-made. Every platform grows in its own shape —
          pick yours and see how engagement builds over the week.
        </p>
        <div className="zl-chart-card">
          <div className="zl-chart-head">
            <div className="zl-chart-legend">
              <span><img src="/icons3d/heart.png" alt="" aria-hidden="true" loading="lazy" className="zl-legend-img" /> Likes</span>
              <span><img src="/icons3d/eye.png" alt="" aria-hidden="true" loading="lazy" className="zl-legend-img" /> Views</span>
              <span><img src="/icons3d/speech.png" alt="" aria-hidden="true" loading="lazy" className="zl-legend-img" /> Comments</span>
              <span><img src="/icons3d/megaphone.png" alt="" aria-hidden="true" loading="lazy" className="zl-legend-img" /> Shares</span>
              <span><img src="/icons3d/bookmark.png" alt="" aria-hidden="true" loading="lazy" className="zl-legend-img" /> Saves</span>
            </div>
            <div className="zl-curve-tabs" role="tablist" aria-label="Platform">
              {(Object.keys(platformCurves) as PlatformKey[]).map((k) => (
                <button key={k} role="tab" aria-selected={platform === k} className={platform === k ? 'active' : ''} onClick={() => setPlatform(k)}>
                  <span className="zl-tab-icon" style={{ color: platform === k ? '#14240a' : platformCurves[k].color }}>
                    <PlatformIcon platform={k} className="zl-tab-svg" />
                  </span>
                  {platformCurves[k].label}
                </button>
              ))}
            </div>
          </div>
          <CurveChart pts={displayPts} />
          <div className="zl-chart-axis">
            <span>Day 1</span><span>Day 2</span><span>Day 3</span><span>Day 4</span><span>Day 5</span><span>Day 6</span><span>Day 7</span>
          </div>
          <p className="zl-chart-note"><img src="/icons3d/high-voltage.png" alt="" aria-hidden="true" loading="lazy" className="zl-note-img" /> {platformCurves[platform].note} <em>(illustrative curve)</em></p>
        </div>
      </section>

      {/* PLATFORM DELIVERY CURVES (Whop, Clipster, ...) */}
      <PacingSection />

      {/* AFFORDABLE */}
      <section className="zl-wrap zl-section zl-centre">
        <h2>Affordable, Fast and <span className="zl-hl zl-hl-lime"><img src="/icons3d/rocket.png" alt="" aria-hidden="true" loading="lazy" className="zl-hl-icon zl-hl-img" /> Built for Engagement</span></h2>
        <p className="zl-sub">
          ZoloSMM brings together engagement bundles, a simple wallet and live tracking in one
          panel. From likes and views to comments, shares and saves, you see the price before
          you order — and top up in seconds with UPI or USDT.
        </p>
        <div className="zl-highlights">
          <div><strong>24/7</strong><span>Live Order Tracking</span></div>
          <div><strong>UPI + USDT</strong><span>Instant Wallet Top-up</span></div>
          <div><strong>API v2</strong><span>Reseller Ready</span></div>
        </div>
      </section>

      {/* TRUSTED */}
      <section className="zl-wrap zl-section">
        <h2>Trusted and Proven <span className="zl-hl zl-hl-blue"><img src="/icons3d/shield.png" alt="" aria-hidden="true" loading="lazy" className="zl-hl-icon zl-hl-img" /> Engagement Services</span></h2>
        <p className="zl-sub">
          Every platform has different growth needs, and choosing the right engagement starts
          with clear options. ZoloSMM keeps it simple: public link in, natural growth out.
        </p>
        <div className="zl-card-grid zl-grid-4">
          {trustedCards.map(({ icon, title, text }) => (
            <article key={title} className="zl-card">
              <span className="zl-tile"><img src={icon} alt="" aria-hidden="true" loading="lazy" className="zl-tile-img" /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* REVIEWS (real, from database) */}
      <PublicReviews />

      {/* HOW IT WORKS */}
      <section id="how" className="zl-wrap zl-section">
        <h2>How to Use the <span className="zl-hl zl-hl-blue"><img src="/icons3d/rocket.png" alt="" aria-hidden="true" loading="lazy" className="zl-hl-icon zl-hl-img" /> ZoloSMM</span> Panel</h2>
        <p className="zl-sub">
          Get started in three simple steps. Create your account, add funds to your balance,
          and place your first engagement order.
        </p>
        <div className="zl-card-grid zl-grid-3">
          {steps.map(({ icon, title, text }, i) => (
            <article key={title} className="zl-card zl-step">
              <span className="zl-step-num">{i + 1}</span>
              <span className="zl-tile"><img src={icon} alt="" aria-hidden="true" loading="lazy" className="zl-tile-img" /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* WHY */}
      <section id="why" className="zl-wrap zl-section">
        <h2>Why Choose <span className="zl-hl zl-hl-violet"><img src="/icons3d/sparkles.png" alt="" aria-hidden="true" loading="lazy" className="zl-hl-icon zl-hl-img" /> ZoloSMM?</span></h2>
        <p className="zl-sub">
          ZoloSMM combines affordable engagement bundles, natural-paced delivery and real
          support in one panel. Track orders, manage your wallet and grow every platform
          from a single dashboard.
        </p>
        <div className="zl-card-grid zl-grid-3">
          {whyCards.map(({ icon, title, text }) => (
            <article key={title} className="zl-card">
              <span className="zl-tile"><img src={icon} alt="" aria-hidden="true" loading="lazy" className="zl-tile-img" /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="zl-wrap zl-section">
        <h2><span className="zl-hl zl-hl-blue"><img src="/icons3d/speech.png" alt="" aria-hidden="true" loading="lazy" className="zl-hl-icon zl-hl-img" /> FAQ</span></h2>
        <p className="zl-sub">
          Find answers to common questions about engagement bundles, adding balance and
          tracking orders. Still stuck? <Link to="/support" className="zl-inline-link">Talk to support</Link>.
        </p>
        <div className="zl-faq-grid">
          {faqs.map((f, i) => (
            <div key={f.q} className={`zl-faq-item ${openFaq === i ? 'open' : ''}`}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}>
                <span>{f.q}</span>
                <span className="zl-faq-toggle">{openFaq === i ? <X size={15} /> : <Plus size={15} />}</span>
              </button>
              {openFaq === i && <p>{f.a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="zl-wrap zl-cta">
        <h2>Ready to grow your <span className="zl-hl zl-hl-lime">engagement?</span></h2>
        <p>Create your free ZoloSMM account and place your first bundle order today.</p>
        <a href="/?mode=signup#auth" className="zl-btn zl-btn-lime zl-btn-lg" onClick={(e) => { e.preventDefault(); goAuth('signup'); }}>Get Started Free <ArrowChip /></a>
      </section>

      {/* FOOTER */}
      <footer className="zl-footer">
        <div className="zl-wrap zl-foot-grid">
          <div className="zl-foot-brand">
            <Link to="/" className="zl-brand">
              <img src="/zolo-logo.png" alt="" className="zl-logo" />
              <span>Zolo<b>SMM</b></span>
            </Link>
            <p>Full engagement bundles with natural-paced delivery, live tracking, a simple wallet and a reseller API.</p>
            <div className="zl-foot-socials">
              {platformStrip.slice(0, 5).map((p) => (
                <span key={p.key} style={{ color: p.color }}><PlatformIcon platform={p.key} className="zl-foot-svg" /></span>
              ))}
            </div>
          </div>
          <div>
            <h4>Services</h4>
            <a href="#services">Engagement Bundles</a>
            <a href="#curves">Delivery Curves</a>
            <Link to="/engagement-order">Place an Order</Link>
            <Link to="/api-access">Reseller API</Link>
          </div>
          <div>
            <h4>Company</h4>
            <Link to="/about">About us</Link>
            <Link to="/reviews">Reviews</Link>
            <Link to="/referrals">Referrals</Link>
            <Link to="/contact">Contact</Link>
          </div>
          <div>
            <h4>Support</h4>
            <Link to="/support"><LifeBuoy size={14} /> Support</Link>
            <a href="#faq">FAQ</a>
            <a href="/?mode=signin#auth" onClick={(e) => { e.preventDefault(); goAuth('signin'); }}>Sign in</a>
            <a href="/?mode=signup#auth" onClick={(e) => { e.preventDefault(); goAuth('signup'); }}>Sign up</a>
          </div>
          <div>
            <h4>Legal</h4>
            <Link to="/terms">Terms</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/refund">Refunds</Link>
            <Link to="/cookies">Cookies</Link>
          </div>
        </div>
        <div className="zl-wrap zl-copy">
          <span>© {new Date().getFullYear()} ZoloSMM. All rights reserved.</span>
          <span className="zl-copy-note"><Send size={13} /> Engagement, delivered naturally.</span>
        </div>
      </footer>
    </div>
  );
};

export default Index;
