// The board's markup: a settings and checkout screen for a made-up app, one card per micro-interaction
const HEART =
  'M12 20.5C5 15.6 2.5 12.3 2.5 8.7 2.5 6 4.5 4 7 4c1.9 0 3.7 1 5 2.9C13.3 5 15.1 4 17 4c2.5 0 4.5 2 4.5 4.7 0 3.6-2.5 6.9-9.5 11.8z';
const RING = 'M28 6a22 22 0 0 1 0 44a22 22 0 0 1 0 -44';
const CHECK = 'M17 29.5L25 37.5L40 20';

const switchRow = (label: string, hint: string, on: boolean): string => `
  <li class="mi-row">
    <div class="mi-row-text"><b>${label}</b><span>${hint}</span></div>
    <button class="mi-switch" type="button" role="switch" aria-checked="${on}" aria-label="${label}" data-label="${label}">
      <i class="mi-thumb"></i>
    </button>
  </li>`;

const sparks = Array.from({ length: 12 }, () => '<i class="mi-spark"></i>').join('');
const toast = `
  <div class="mi-toast is-hidden" role="status">
    <i class="mi-toast-dot"></i>
    <div class="mi-toast-text"><b></b><span></span></div>
    <button class="mi-toast-x" type="button" aria-label="Dismiss notification">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12"/></svg>
    </button>
    <i class="mi-toast-bar"></i>
  </div>`;

export function boardHTML(): string {
  return `
<div class="mi-board" tabindex="-1">
  <header class="mi-top">
    <button class="mi-burger" type="button" aria-label="Open menu" aria-expanded="false">
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <path class="mi-b1" d="M5 8L23 8"/><path class="mi-b2" d="M5 14L23 14"/><path class="mi-b3" d="M5 20L23 20"/>
        <g class="mi-targets">
          <path data-t="b1-open" d="M7.5 7.5L20.5 20.5"/><path data-t="b2-open" d="M14 14L14 14"/>
          <path data-t="b3-open" d="M7.5 20.5L20.5 7.5"/>
          <path data-t="b1-shut" d="M5 8L23 8"/><path data-t="b2-shut" d="M5 14L23 14"/><path data-t="b3-shut" d="M5 20L23 20"/>
        </g>
      </svg>
    </button>
    <div class="mi-brand"><i class="mi-logo"></i><b>Lumen</b><span class="mi-tag">Pro</span></div>
    <span class="mi-account">Account &middot; Ada Okafor</span>
    <nav class="mi-menu" aria-label="Main menu">
      <a href="#/animejs/micro-interactions" data-nav>Overview</a><a href="#/animejs/micro-interactions" data-nav>Billing</a>
      <a href="#/animejs/micro-interactions" data-nav>Team</a><a href="#/animejs/micro-interactions" data-nav>Sign out</a>
    </nav>
  </header>

  <div class="mi-grid">
    <section class="mi-card" data-card="prefs">
      <h2>Preferences</h2><p class="mi-sub">How Lumen reaches you.</p>
      <ul class="mi-rows">
        ${switchRow('Push notifications', 'Mentions and replies', false)}
        ${switchRow('Weekly digest', 'Sunday evening summary', true)}
        ${switchRow('Auto-update', 'Install releases quietly', false)}
      </ul>
    </section>

    <section class="mi-card" data-card="plan">
      <h2>Plan</h2><p class="mi-sub">Billed to the card ending 4242.</p>
      <div class="mi-seg" role="radiogroup" aria-label="Billing period">
        <i class="mi-ind"></i>
        <button type="button" role="radio" aria-checked="true" data-price="12" data-per="per month">Monthly</button>
        <button type="button" role="radio" aria-checked="false" data-price="108" data-per="per year">Yearly</button>
        <button type="button" role="radio" aria-checked="false" data-price="240" data-per="once">Lifetime</button>
      </div>
      <div class="mi-price"><span class="mi-cur">$</span><span class="mi-amount"></span><span class="mi-per"></span></div>
      <div class="mi-dl-wrap">
        <button class="mi-dl" type="button" aria-label="Download invoice">
          <span class="mi-dl-label">Download invoice</span>
          <svg class="mi-dl-svg" viewBox="0 0 56 56" aria-hidden="true">
            <circle class="mi-dl-track" cx="28" cy="28" r="22"/>
            <path class="mi-dl-bar" d="${RING}"/>
            <g class="mi-targets"><path data-t="ring" d="${RING}"/><path data-t="check" d="${CHECK}"/></g>
          </svg>
        </button>
      </div>
    </section>

    <section class="mi-card mi-card-toasts" data-card="activity">
      <h2>Activity</h2><p class="mi-sub">Newest first, three at a time.</p>
      <div class="mi-toasts">${toast.repeat(4)}</div>
      <div class="mi-actions">
        <button class="mi-btn mi-btn-quiet" type="button" data-act="ping">Send a test</button>
        <button class="mi-btn mi-btn-quiet" type="button" data-act="clear">Clear all</button>
      </div>
    </section>

    <section class="mi-card" data-card="notes">
      <h2>Lumen 4.2 &ldquo;Orbit&rdquo;</h2>
      <p class="mi-sub">Shared cursors, offline drafts and a calmer inbox. Did the update land well?</p>
      <button class="mi-like" type="button" aria-pressed="false" aria-label="Like this release">
        <span class="mi-burst" aria-hidden="true"><i class="mi-shock"></i>${sparks}</span>
        <svg class="mi-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART}"/></svg>
        <span class="mi-count"></span>
      </button>
    </section>

    <section class="mi-card" data-card="receipts">
      <h2>Receipts</h2><p class="mi-sub">We send one per payment.</p>
      <form class="mi-form" novalidate>
        <label class="mi-field"><span class="mi-label">Email address</span>
          <span class="mi-input">
            <input type="text" name="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="you@studio.com"/>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path class="mi-input-check" d="M5 12.5L10 17.5L19 7"/></svg>
          </span>
        </label>
        <p class="mi-msg" role="status"></p>
        <button class="mi-btn" type="submit">Send receipts</button>
      </form>
    </section>

    <section class="mi-card" data-card="invite">
      <h2>Invite a teammate</h2><p class="mi-sub">Anyone with this code joins your workspace.</p>
      <button class="mi-chip" type="button" aria-label="Copy invite code">
        <span class="mi-chip-face">
          <svg class="mi-ic-copy" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A1.5 1.5 0 0 1 6.5 5H15"/></svg>
          <svg class="mi-ic-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5L10 17.5L19 7"/></svg>
          <span class="mi-chip-text">LUMEN-4H7K-92</span>
        </span>
      </button>
      <p class="mi-fine">Codes expire after seven days.</p>
    </section>
  </div>
</div>`;
}
