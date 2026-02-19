/* ============================================================
   KODBANK — React App (JSX via Babel Standalone)
   Single-page banking demo — no backend required
   PIN: 1234  |  Balance: ₹1,00,000
   ============================================================ */

'use strict';

const { useState, useEffect, useRef, useCallback } = React;

// ─── Constants ────────────────────────────────────────────────
const CORRECT_PIN = '1234';
const BALANCE_INR = '₹1,00,000';
const ACCOUNT_NO = '•••• •••• 4521';
const IFSC = 'KODB0001234';
const KEYPAD_ROWS = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['✕', '0', '⌫'],
];

// ─── Utility: Random Int ──────────────────────────────────────
const rand = (min, max) => Math.random() * (max - min) + min;

// ─── Particle Background ──────────────────────────────────────
function useParticles() {
    useEffect(() => {
        const canvas = document.getElementById('particle-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let width, height, particles, animId;

        const COLORS = ['#7c3aed', '#a855f7', '#6366f1', '#8b5cf6', '#c4b5fd'];

        class Particle {
            constructor() { this.reset(true); }
            reset(random) {
                this.x = rand(0, width);
                this.y = random ? rand(0, height) : height + 10;
                this.r = rand(1, 3);
                this.vx = rand(-0.3, 0.3);
                this.vy = -rand(0.2, 0.6);
                this.alpha = rand(0.15, 0.5);
                this.color = COLORS[Math.floor(rand(0, COLORS.length))];
            }
            update() {
                this.x += this.vx; this.y += this.vy;
                if (this.y < -10) this.reset(false);
            }
            draw() {
                ctx.save();
                ctx.globalAlpha = this.alpha;
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        function init() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            particles = Array.from({ length: 90 }, () => new Particle());
        }

        function loop() {
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => { p.update(); p.draw(); });
            animId = requestAnimationFrame(loop);
        }

        init();
        loop();
        window.addEventListener('resize', init);
        return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', init); };
    }, []);
}

// ─── Confetti Burst ───────────────────────────────────────────
function ConfettiWrapper() {
    const pieces = Array.from({ length: 48 }, (_, i) => ({
        id: i,
        left: `${rand(0, 100)}%`,
        color: ['#10b981', '#a855f7', '#f59e0b', '#6366f1', '#ec4899', '#34d399'][i % 6],
        duration: `${rand(1.5, 2.8)}s`,
        delay: `${rand(0, 0.6)}s`,
        width: `${rand(6, 14)}px`,
        height: `${rand(6, 14)}px`,
        borderRadius: i % 3 === 0 ? '50%' : '2px',
    }));

    return (
        <div className="kb-confetti-wrapper">
            {pieces.map(p => (
                <div
                    key={p.id}
                    className="confetti-piece"
                    style={{
                        left: p.left,
                        backgroundColor: p.color,
                        width: p.width,
                        height: p.height,
                        borderRadius: p.borderRadius,
                        animationDuration: p.duration,
                        animationDelay: p.delay,
                    }}
                />
            ))}
        </div>
    );
}

// ─── Header ───────────────────────────────────────────────────
function KodHeader() {
    return (
        <header className="kb-header">
            <div className="kb-logo">
                <div className="kb-logo-icon">💎</div>
                <span className="kb-logo-text">KODBANK</span>
            </div>
            <div className="kb-header-badge">● Secure</div>
        </header>
    );
}

// ─── PIN Dots ─────────────────────────────────────────────────
function PinDots({ length }) {
    return (
        <div className="kb-pin-dots">
            {[0, 1, 2, 3].map(i => (
                <div key={i} className={`kb-pin-dot ${i < length ? 'filled' : ''}`} />
            ))}
        </div>
    );
}

// ─── Check Balance Panel ─────────────────────────────────────
function CheckBalance() {
    const [pin, setPin] = useState('');
    const [status, setStatus] = useState('idle');   // idle | success | error
    const [shaking, setShaking] = useState(false);
    const [showConf, setShowConf] = useState(false);
    const dotsRef = useRef(null);

    const handleKey = useCallback((key) => {
        if (status === 'success') return;

        if (key === '✕') { setPin(''); setStatus('idle'); return; }
        if (key === '⌫') { setPin(p => p.slice(0, -1)); return; }
        if (pin.length >= 4) return;

        const next = pin + key;
        setPin(next);

        if (next.length === 4) {
            if (next === CORRECT_PIN) {
                setStatus('success');
                setShowConf(true);
                setTimeout(() => setShowConf(false), 3000);
            } else {
                setShaking(true);
                setStatus('error');
                setTimeout(() => { setShaking(false); setPin(''); setStatus('idle'); }, 800);
            }
        }
    }, [pin, status]);

    return (
        <div>
            {showConf && <ConfettiWrapper />}

            {status === 'success' ? (
                <div>
                    <p className="kb-section-title">Account Overview</p>
                    <p className="kb-section-subtitle">Your available balance as of today</p>

                    <div className="kb-balance-card">
                        <div className="kb-balance-label">Available Balance</div>
                        <div className="kb-balance-amount">{BALANCE_INR}</div>
                        <div className="kb-balance-sub">Updated just now • All amounts in INR</div>
                    </div>

                    <div className="kb-account-row">
                        <span className="kb-account-label">Account</span>
                        <span className="kb-account-value">{ACCOUNT_NO}</span>
                    </div>
                    <div className="kb-account-row">
                        <span className="kb-account-label">IFSC</span>
                        <span className="kb-account-value">{IFSC}</span>
                    </div>

                    <button
                        id="btn-check-again"
                        className="kb-btn kb-btn-ghost"
                        onClick={() => { setPin(''); setStatus('idle'); }}
                    >
                        ← Back to PIN Entry
                    </button>
                </div>
            ) : (
                <div>
                    <p className="kb-section-title">Check Balance</p>
                    <p className="kb-section-subtitle">Enter your 4-digit secure PIN to view your account balance.</p>

                    <label className="kb-pin-label">Enter PIN</label>

                    <div ref={dotsRef} className={shaking ? 'shake' : ''}>
                        <PinDots length={pin.length} />
                    </div>

                    {status === 'error' && (
                        <div className="kb-error-msg">Incorrect PIN. Please try again.</div>
                    )}

                    <div className="kb-keypad" style={{ marginTop: status === 'error' ? 20 : 0 }}>
                        {KEYPAD_ROWS.flat().map((key, i) => (
                            <button
                                key={i}
                                id={`keypad-${key}`}
                                className={`kb-key ${key === '⌫' ? 'key-delete' : ''}`}
                                onClick={() => handleKey(key)}
                                aria-label={key === '⌫' ? 'Backspace' : key === '✕' ? 'Clear' : key}
                            >
                                {key}
                            </button>
                        ))}
                    </div>

                    <div style={{ marginTop: 8, textAlign: 'center' }}>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            🔒 Secured with 256-bit encryption
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── Transfer Money Panel ─────────────────────────────────────
function TransferMoney() {
    const [account, setAccount] = useState('');
    const [amount, setAmount] = useState('');
    const [ifsc, setIfsc] = useState('');
    const [name, setName] = useState('');
    const [status, setStatus] = useState('idle');  // idle | loading | success

    const refNo = useRef(`KODB${Date.now().toString().slice(-8)}`);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!account || !amount || !ifsc || !name) return;
        setStatus('loading');
        setTimeout(() => setStatus('success'), 1800);
    };

    const formatted = amount
        ? `₹${Number(amount.replace(/,/g, '')).toLocaleString('en-IN')}`
        : '';

    if (status === 'success') {
        return (
            <div className="kb-success-card">
                <div className="kb-success-icon">✓</div>
                <p className="kb-success-title">Transfer Successful!</p>
                <p className="kb-success-subtitle">
                    Funds sent to <strong style={{ color: 'var(--text-primary)' }}>{name}</strong>
                </p>
                <div className="kb-success-amount">{formatted}</div>
                <p className="kb-success-subtitle">has been debited from your account.</p>
                <p className="kb-success-ref">
                    Ref No: <span>{refNo.current}</span>
                </p>

                <div className="kb-divider" />

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                        { label: 'To Account', value: `•••• ${account.slice(-4)}` },
                        { label: 'IFSC', value: ifsc.toUpperCase() },
                        { label: 'Date & Time', value: new Date().toLocaleString('en-IN') },
                    ].map(row => (
                        <div key={row.label} className="kb-account-row">
                            <span className="kb-account-label">{row.label}</span>
                            <span className="kb-account-value">{row.value}</span>
                        </div>
                    ))}
                </div>

                <button
                    id="btn-new-transfer"
                    className="kb-btn kb-btn-primary"
                    style={{ marginTop: 24 }}
                    onClick={() => {
                        setAccount(''); setAmount(''); setIfsc(''); setName('');
                        setStatus('idle');
                        refNo.current = `KODB${Date.now().toString().slice(-8)}`;
                    }}
                >
                    Make Another Transfer
                </button>
            </div>
        );
    }

    return (
        <div>
            <div className="kb-transfer-header">
                <div className="kb-transfer-icon">💸</div>
                <div>
                    <p className="kb-section-title" style={{ marginBottom: 2 }}>Transfer Money</p>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Instant IMPS transfer</p>
                </div>
            </div>

            <form id="transfer-form" onSubmit={handleSubmit} noValidate>
                {/* Beneficiary Name */}
                <div className="kb-input-group">
                    <label className="kb-input-label" htmlFor="bene-name">Beneficiary Name</label>
                    <input
                        id="bene-name"
                        className="kb-input"
                        type="text"
                        placeholder="Full name as per bank"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        autoComplete="off"
                        required
                    />
                </div>

                {/* Account Number */}
                <div className="kb-input-group">
                    <label className="kb-input-label" htmlFor="account-number">Account Number</label>
                    <input
                        id="account-number"
                        className="kb-input"
                        type="text"
                        placeholder="Enter 11-16 digit account number"
                        value={account}
                        onChange={e => setAccount(e.target.value.replace(/\D/g, '').slice(0, 16))}
                        autoComplete="off"
                        maxLength={16}
                        required
                    />
                </div>

                {/* IFSC Code */}
                <div className="kb-input-group">
                    <label className="kb-input-label" htmlFor="ifsc-code">IFSC Code</label>
                    <input
                        id="ifsc-code"
                        className="kb-input"
                        type="text"
                        placeholder="e.g. HDFC0001234"
                        value={ifsc}
                        onChange={e => setIfsc(e.target.value.slice(0, 11))}
                        autoComplete="off"
                        style={{ textTransform: 'uppercase', letterSpacing: 1 }}
                        required
                    />
                </div>

                {/* Amount */}
                <div className="kb-input-group">
                    <label className="kb-input-label" htmlFor="transfer-amount">Amount (₹)</label>
                    <div className="kb-input-prefix">
                        <span className="prefix-symbol">₹</span>
                        <input
                            id="transfer-amount"
                            className="kb-input"
                            type="number"
                            placeholder="0.00"
                            min="1"
                            max="100000"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            required
                        />
                    </div>
                </div>

                {/* Limits note */}
                <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    fontSize: 11, color: 'var(--text-muted)', marginBottom: 22, padding: '0 2px'
                }}>
                    <span>Min: ₹1</span>
                    <span>IMPS Limit: ₹1,00,000/day</span>
                </div>

                <button
                    id="btn-transfer"
                    type="submit"
                    className="kb-btn kb-btn-primary"
                    disabled={status === 'loading' || !account || !amount || !ifsc || !name}
                >
                    {status === 'loading' ? (
                        <span>Processing… ⏳</span>
                    ) : (
                        <span>Send Money  →</span>
                    )}
                </button>
            </form>

            <div style={{ marginTop: 20, textAlign: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    🔒 End-to-end encrypted  •  RBI Regulated Demo
                </span>
            </div>
        </div>
    );
}

// ─── Root App ─────────────────────────────────────────────────
function App() {
    const [tab, setTab] = useState('balance');
    useParticles();

    return (
        <>
            <KodHeader />

            <main className="kb-card">
                {/* Tabs */}
                <nav className="kb-tabs" role="tablist">
                    <button
                        id="tab-balance"
                        role="tab"
                        aria-selected={tab === 'balance'}
                        className={`kb-tab ${tab === 'balance' ? 'active' : ''}`}
                        onClick={() => setTab('balance')}
                    >
                        💰 Check Balance
                    </button>
                    <button
                        id="tab-transfer"
                        role="tab"
                        aria-selected={tab === 'transfer'}
                        className={`kb-tab ${tab === 'transfer' ? 'active' : ''}`}
                        onClick={() => setTab('transfer')}
                    >
                        💸 Transfer Money
                    </button>
                </nav>

                {/* Panel */}
                {tab === 'balance' ? <CheckBalance /> : <TransferMoney />}
            </main>

            <footer className="kb-footer">
                <p className="kb-footer-text">
                    © 2025 <span>KODBANK</span> · Demo App · PIN: <span>1234</span>
                </p>
            </footer>
        </>
    );
}

// ─── Mount ────────────────────────────────────────────────────
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
