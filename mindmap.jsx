// MindMap components — node positioning, hover detail card, decorative bits.

const { useState, useRef, useEffect, useMemo } = React;

const polar = (cx, cy, angleDeg, r) => {
  const a = angleDeg * Math.PI / 180;
  return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
};

// ─── Decorative bits ─────────────────────────────────────────────────────
function StarBurst({ size = 110, children, className = "", rotate = -8, style }) {
  const points = 12;
  const path = useMemo(() => {
    let d = "";
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? 50 : 41;
      const a = i * Math.PI / points - Math.PI / 2;
      const x = 50 + Math.cos(a) * r;
      const y = 50 + Math.sin(a) * r;
      d += (i === 0 ? "M" : "L") + x.toFixed(2) + "," + y.toFixed(2) + " ";
    }
    return d + "Z";
  }, []);
  return (
    <div className={"starburst " + className} style={{ width: size, height: size, transform: `rotate(${rotate}deg)`, ...style }}>
      <svg viewBox="0 0 100 100" width={size} height={size}>
        <path d={path} fill="var(--ink)" />
      </svg>
      <div className="starburst-text">{children}</div>
    </div>
  );
}

function Blob({ width = 180, height = 80, children, rotate = -4, className = "", style }) {
  return (
    <div className={"blob " + className} style={{ width, height, transform: `rotate(${rotate}deg)`, ...style }}>
      <svg viewBox="0 0 200 90" width={width} height={height} preserveAspectRatio="none">
        <path d="M 12 45 C 12 18, 60 6, 100 6 C 150 6, 192 22, 192 46 C 192 72, 145 84, 98 84 C 55 84, 12 72, 12 45 Z" fill="var(--ink)" />
      </svg>
      <div className="blob-text">{children}</div>
    </div>
  );
}

// ─── Connectors ──────────────────────────────────────────────────────────
function Connectors({ width, height, placed, center }) {
  const lines = [];
  placed.forEach((b) => {
    const dash = b.id === "venture" ? "5 6" : null;
    lines.push(
      <line key={"v-" + b.id} x1={center.x} y1={center.y} x2={b.x} y2={b.y}
        stroke="var(--line)" strokeWidth="1.4" strokeDasharray={dash || undefined} />
    );
    (b.children || []).forEach((c) => {
      lines.push(
        <line key={b.id + "-" + c.id} x1={b.x} y1={b.y} x2={c.x} y2={c.y}
          stroke="var(--line)" strokeWidth="1.2" />
      );
    });
  });
  return (
    <svg className="connectors" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {lines}
    </svg>
  );
}

// ─── Nodes ───────────────────────────────────────────────────────────────
function CenterNode({ x, y, title, subtitle, size = 180 }) {
  return (
    <div className="node center-node" style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}>
      <div className="center-title">{title}</div>
      <div className="center-sub">{subtitle}</div>
    </div>
  );
}

function YearNode({ x, y, b, size, onEnter, onLeave, active, dimmed }) {
  return (
    <button
      className={`node year-node tone-${b.tone}${b.big ? " big" : ""}${active ? " active" : ""}${dimmed ? " dimmed" : ""}`}
      style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
      onMouseEnter={() => onEnter(b.id)}
      onMouseLeave={onLeave}
      onFocus={() => onEnter(b.id)}
      onBlur={onLeave}>
      <div className="year-label">
        {b.label.split("\n").map((part, i, arr) => (
          <React.Fragment key={i}>{part}{i < arr.length - 1 && <br />}</React.Fragment>
        ))}
      </div>
      <div className="year-sub">{b.sub}</div>
    </button>
  );
}

// Note: YearNode component is unused — we inline the button in the main render
//       so the venture node can also wire onClick to open the takeover.

function ChildNode({ x, y, c, size = 84, dimmed, onEnter, onLeave, active }) {
  return (
    <button
      className={`node child-node${active ? " active" : ""}${dimmed ? " dimmed" : ""}`}
      style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
      onMouseEnter={() => onEnter(c)}
      onMouseLeave={onLeave}
      onFocus={() => onEnter(c)}
      onBlur={onLeave}>
      <span>{c.label}</span>
    </button>
  );
}

// ─── Detail card ─────────────────────────────────────────────────────────
function DetailCard({ detail, keyId }) {
  if (!detail) return null;
  const d = detail;
  return (
    <div className="detail-backdrop" key={keyId}>
      <div className="detail-card">
        <div className="detail-kicker">{d.kicker}</div>
        <h2 className="detail-title">{d.title}</h2>
        <p className="detail-body">{d.body}</p>
        <div className="detail-section">
          <div className="detail-section-label">Goals</div>
          <ul className="detail-goals">
            {d.goals.map((g, i) => <li key={i}><span className="arrow">→</span>{g}</li>)}
          </ul>
        </div>
        <div className="detail-section">
          <div className="detail-section-label">Skills</div>
          <div className="detail-skills">
            {d.skills.map((s, i) => <span className="skill-tag" key={i}>{s}</span>)}
          </div>
        </div>
        <div className="detail-coda-rule" />
        <div className="detail-coda">{d.coda}</div>
      </div>
    </div>
  );
}

// ─── Happy Hour Takeover ────────────────────────────────────────────────
function HappyHourTakeover({ images, onBack }) {
  // Predetermined positions in a viewport-safe grid — every image fully visible.
  // Positions are in % of viewport, sized to never overflow.
  const slots = [
    { top: 6,  left: 4,  w: 22, rot: -7 },
    { top: 8,  left: 56, w: 22, rot: 5 },
    { top: 38, left: 30, w: 24, rot: -3 },
    { top: 52, left: 4,  w: 20, rot: 4 },
    { top: 56, left: 60, w: 22, rot: -6 },
    { top: 14, left: 30, w: 18, rot: 2 },
    { top: 64, left: 28, w: 18, rot: 7 },
    { top: 30, left: 78, w: 18, rot: -5 },
    { top: 30, left: 4,  w: 18, rot: 3 },
  ];

  const placed = images.map((src, i) => ({ src, ...slots[i % slots.length] }));

  return (
    <div className="hh-takeover">
      <div className="hh-bg" />
      <button className="hh-back" onClick={onBack}>← back</button>
      <div className="hh-title">happy hour.</div>
      {placed.map((p, i) => (
        <div key={i} className="hh-img"
             style={{
               top: p.top + "vh",
               left: p.left + "vw",
               width: p.w + "vw",
               transform: `rotate(${p.rot}deg)`,
               zIndex: i + 10,
             }}>
          {p.src.startsWith("placeholder:") ? (
            <div className="hh-placeholder" style={{ aspectRatio: "4/3" }}>
              {p.src.replace("placeholder:", "")}
            </div>
          ) : (
            <img src={p.src} alt="" />
          )}
        </div>
      ))}
    </div>
  );
}
function MindMap({ tweaks }) {
  const data = window.PLAN_DATA;
  const [hovered, setHovered] = useState(null);
  const [hhOpen, setHhOpen] = useState(false);
  const canvasRef = useRef(null);

  const W = 1600, H = 1000;

  useEffect(() => {
    const fit = () => {
      const el = canvasRef.current;
      if (!el) return;
      const s = Math.min(window.innerWidth / W, window.innerHeight / H);
      el.style.transform = `scale(${s})`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const center = { x: W / 2, y: H / 2 + 10 };
  const yearDist = 300;
  const childDist = 165;

  const placed = data.branches.map((b) => {
    const p = polar(center.x, center.y, b.angle, yearDist);
    const children = (b.children || []).map((c) => {
      const cp = polar(p.x, p.y, c.angle, childDist * (c.dist || 1));
      return { ...c, x: cp.x, y: cp.y, parentId: b.id };
    });
    return { ...b, x: p.x, y: p.y, children };
  });

  const hoveredDetail = hovered ? hovered.detail : null;
  const activeBranchId = hovered ? (hovered.type === "year" ? hovered.id : hovered.parentId) : null;
  const activeChildId = hovered && hovered.type === "child" ? hovered.id : null;

  const enterYear = (b) => setHovered({ type: "year", id: b.id, detail: b.detail });
  const enterChild = (c) => setHovered({ type: "child", id: c.id, detail: c.detail, parentId: c.parentId });
  const leave = () => setHovered(null);

  // HAPPY HOUR images — replace with real ones later
  const hhImages = (window.HAPPY_HOUR_IMAGES && window.HAPPY_HOUR_IMAGES.length)
    ? window.HAPPY_HOUR_IMAGES
    : [
        "placeholder:moodboard 01", "placeholder:studio sketch", "placeholder:venture brand",
        "placeholder:morning ritual", "placeholder:product shot", "placeholder:team day",
        "placeholder:first ship", "placeholder:launch poster", "placeholder:01",
      ];

  // Position the burst & blob next to the HAPPY HOUR (venture) node
  const venture = placed.find((p) => p.id === "venture");

  return (
    <div className="stage" data-paper={tweaks.paper} data-accent={tweaks.accent} data-font={tweaks.font}>
      <div className="paper-grain" />

      {/* Top-left name */}
      <div className="page-name">{window.PLAN_OWNER || "your name"}</div>

      {/* Top-right nav */}
      <nav className="page-nav">
        <a href={(window.PLAN_LINKS && window.PLAN_LINKS.resume) || "#"} target="_blank" rel="noopener">resume</a>
        <span className="nav-sep">·</span>
        <a href={(window.PLAN_LINKS && window.PLAN_LINKS.website) || "#"} target="_blank" rel="noopener">website</a>
        <span className="nav-sep">·</span>
        <a href={(window.PLAN_LINKS && window.PLAN_LINKS.linkedin) || "#"} target="_blank" rel="noopener">linkedin</a>
      </nav>

      <div className="canvas" ref={canvasRef} style={{ width: W, height: H }}>
        <Connectors width={W} height={H} placed={placed} center={center} />

        <CenterNode x={center.x} y={center.y} title={data.center.title} subtitle={data.center.subtitle} />

        {placed.map((b) => (
          <React.Fragment key={b.id}>
            {b.children.map((c) => (
              <ChildNode key={c.id} x={c.x} y={c.y} c={c}
                onEnter={enterChild} onLeave={leave}
                active={activeChildId === c.id}
                dimmed={!!hovered && activeBranchId !== b.id} />
            ))}
            <button
              className={`node year-node tone-${b.tone}${b.big ? " big" : ""}${activeBranchId === b.id && !activeChildId ? " active" : ""}${!!hovered && activeBranchId !== b.id ? " dimmed" : ""}`}
              style={{ left: b.x - (b.big ? 178 : 144) / 2, top: b.y - (b.big ? 178 : 144) / 2, width: b.big ? 178 : 144, height: b.big ? 178 : 144 }}
              onMouseEnter={() => enterYear(b)}
              onMouseLeave={leave}
              onFocus={() => enterYear(b)}
              onBlur={leave}
              onClick={() => { if (b.id === "venture") setHhOpen(true); }}>
              <div className="year-label">
                {b.label.split("\n").map((part, i, arr) => (
                  <React.Fragment key={i}>{part}{i < arr.length - 1 && <br />}</React.Fragment>
                ))}
              </div>
              <div className="year-sub">{b.sub}</div>
            </button>
          </React.Fragment>
        ))}

        {venture && (
          <>
            <StarBurst size={86} rotate={-18} style={{ left: venture.x - 130, top: venture.y - 50 }}>
              the<br />north star
            </StarBurst>
            <Blob width={190} height={62} rotate={6} style={{ left: venture.x + 80, top: venture.y - 30 }}>
              click to peek inside
            </Blob>
          </>
        )}
      </div>

      <DetailCard detail={hoveredDetail} keyId={hovered ? hovered.id : null} />

      {hhOpen && <HappyHourTakeover images={hhImages} onBack={() => setHhOpen(false)} />}
    </div>
  );
}

window.MindMap = MindMap;
