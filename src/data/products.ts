export type ProductId = 'specter' | 'maxploit' | 'suite';
export type BillingCycle = 'monthly' | 'annual';

export interface ProductScreenshot {
  id: string;
  title: string;
  caption: string;
  imagePath: string;
  alt: string;
  moduleTag: string;
}

export interface ProductFeature {
  code: string;
  title: string;
  category: string;
  summary: string;
  specs: string[];
}

export interface PricingTier {
  id: string;
  productId: ProductId;
  productName: string;
  name: string;
  tagline: string;
  monthlyUsdt: number;
  highlighted?: boolean;
  seatLabel: string;
  highlights: string[];
}

export interface ComparisonRow {
  capability: string;
  ours: string;
  legacy: string;
}

export interface SoftwareProduct {
  id: 'specter' | 'maxploit';
  name: string;
  category: string;
  headline: string;
  subheadline: string;
  alternativeTo: string;
  releaseInfo: string;
  supportedPlatforms: string;
  heroImage: string;
  heroAlt: string;
  metrics: { label: string; value: string }[];
  screenshots: ProductScreenshot[];
  features: ProductFeature[];
  comparisonTitle: string;
  legacyCompetitorName: string;
  comparisonRows: ComparisonRow[];
  plans: PricingTier[];
}

export const HERO_WORKSTATION_IMAGE = '/src/assets/images/hero_security_suite_1796530717096.jpg';

export const SPECTER_PRODUCT: SoftwareProduct = {
  id: 'specter',
  name: 'Specter',
  category: 'Web & API Security Testing Suite',
  headline: 'Intercept, fuzz, and audit modern web applications at native speed.',
  subheadline:
    'Built as a zero-JVM, memory-safe alternative to Burp Suite. Inspect HTTP/1.1, HTTP/2, HTTP/3, WebSockets, and gRPC traffic with sub-millisecond proxy latency and deterministic payload replay.',
  alternativeTo: 'Burp Suite Alternative',
  releaseInfo: 'Native Rust Core · Windows, macOS & Linux',
  supportedPlatforms: 'x86_64 & Apple Silicon · Headless CLI Included',
  heroImage: '/src/assets/images/specter_proxy_screenshot_1796530717892.jpg',
  heroAlt: 'Specter HTTP intercepting proxy and vulnerability findings desktop interface',
  metrics: [
    { label: 'Proxy Overhead', value: '< 0.4 ms' },
    { label: 'Idle Memory Footprint', value: '110 MB' },
    { label: 'Concurrent Fuzzing', value: '15,000 req/s' },
    { label: 'Protocol Parsers', value: 'HTTP/3 · gRPC · WS' },
  ],
  screenshots: [
    {
      id: 'specter-proxy',
      title: 'HTTP/S Intercepting Proxy & Findings Inspector',
      caption:
        'Real-time MITM traffic interception with syntax-aware JSON/Protobuf decoding, endpoint sitemap indexing, and inline OWASP Top 10 issue correlation.',
      imagePath: '/src/assets/images/specter_proxy_screenshot_1796530717892.jpg',
      alt: 'Specter HTTP Interceptor showing split request/response editor and vulnerability findings table',
      moduleTag: 'Proxy & Passive Scanner',
    },
    {
      id: 'specter-fuzzer',
      title: 'High-Concurrency Intruder & Response Diff Workbench',
      caption:
        'Launch multi-vector parameter fuzzing with live status-code histogram grouping and line-by-line baseline response diffing to spot blind injection anomalies.',
      imagePath: '/src/assets/images/specter_fuzzer_screenshot_1796530719053.jpg',
      alt: 'Specter Fuzzing Workbench with live HTTP status histogram and response diff viewer',
      moduleTag: 'Intruder & Repeater',
    },
  ],
  features: [
    {
      code: '01',
      title: 'Zero-Jank Intercepting Proxy',
      category: 'Traffic Analysis',
      summary:
        'Automated per-host TLS certificate authority with upstream SOCKS5/mTLS chaining, conditional breakpoint rules, and instant regex match-and-replace.',
      specs: ['HTTP/1.1, HTTP/2 & QUIC HTTP/3 support', 'Binary Protobuf & MessagePack auto-decoding', 'Scope-locked capture with zero disk bloat'],
    },
    {
      code: '02',
      title: 'Active & Passive Vulnerability Engine',
      category: 'Automated Scanning',
      summary:
        'Context-aware scanner covering SQLi, SSRF, IDOR, prototype pollution, JWT weaknesses, and desync smuggling without flooding staging logs.',
      specs: ['Out-of-band (OAST) callback listener built in', 'Authenticated macro & anti-CSRF token tracking', 'False-positive suppression via AST taint checks'],
    },
    {
      code: '03',
      title: 'Multi-Threaded Intruder & Fuzzer',
      category: 'Offensive Fuzzing',
      summary:
        'Async Tokio worker pool executes pitchfork, cluster-bomb, and recursive wordlist attacks at 15,000+ requests per second with zero throttling.',
      specs: ['No artificial request-per-second rate caps', 'Automatic status, length & timing anomaly clustering', 'Built-in SecLists & custom wordlist generators'],
    },
    {
      code: '04',
      title: 'Repeater, WebSocket & gRPC Lab',
      category: 'Manual Testing',
      summary:
        'Side-by-side request history, parallel race-condition single-packet sender (HTTP/2 single-packet attack), and live bidirectional WebSocket framing.',
      specs: ['Last-byte sync for race condition testing', 'GraphQL schema introspection & query builder', 'One-click cURL, Python & Fetch export'],
    },
    {
      code: '05',
      title: 'Sequencer & Cryptographic Entropy Audit',
      category: 'Session Security',
      summary:
        'Collect 20,000+ session tokens, reset codes, or CSRF nonces per minute and run NIST SP 800-22 bit-level randomness diagnostics.',
      specs: ['Bitwise FIPS & autocorrelation histograms', 'Predictable PRNG seed detection', 'JWT signature brute-force & alg:none tester'],
    },
    {
      code: '06',
      title: 'Headless CI/CD & Plugin SDK',
      category: 'Automation',
      summary:
        'Write custom scan checks and traffic transformers in Rust, Python, or TypeScript without legacy Jython dependency headaches.',
      specs: ['JSON, SARIF & client-ready PDF exports', 'GitHub Actions / GitLab CI headless runner', 'Git-friendly plain-text project workspaces'],
    },
  ],
  comparisonTitle: 'Specter vs. Legacy Java Proxy Suites',
  legacyCompetitorName: 'Legacy Java Proxy',
  comparisonRows: [
    { capability: 'Runtime Architecture', ours: 'Native Rust binary (110 MB RAM)', legacy: 'JVM desktop app (2.4 GB+ RAM)' },
    { capability: 'Fuzzing Throughput', ours: 'Unthrottled 15,000 req/s async pool', legacy: 'Throttled in entry tiers / thread locks' },
    { capability: 'HTTP/2 Race Conditions', ours: 'Built-in single-packet sync sender', legacy: 'Requires external extensions' },
    { capability: 'Plugin Language', ours: 'Python 3, TypeScript & Native Rust', legacy: 'Deprecated Jython 2.7 / Java boilerplate' },
    { capability: 'Headless CI Scanning', ours: 'Included in Pro & Team plans', legacy: 'Separate high-cost enterprise tier' },
  ],
  plans: [
    {
      id: 'specter-solo',
      productId: 'specter',
      productName: 'Specter',
      name: 'Solo',
      tagline: 'For independent bug bounty hunters and solo security researchers.',
      monthlyUsdt: 29,
      seatLabel: '1 researcher seat · 2 devices',
      highlights: [
        'Full HTTP/1.1, HTTP/2, HTTP/3 & WebSocket proxy',
        'Unthrottled Intruder fuzzer (15,000 req/s)',
        'Repeater with race-condition single-packet sync',
        'Sequencer token entropy analyzer',
        'Local encrypted project workspaces',
      ],
    },
    {
      id: 'specter-pro',
      productId: 'specter',
      productName: 'Specter',
      name: 'Pro',
      tagline: 'Complete automated vulnerability scanning and OAST callback engine.',
      monthlyUsdt: 59,
      highlighted: true,
      seatLabel: '1 operator seat · 3 devices',
      highlights: [
        'Everything in Solo',
        'Active & Passive OWASP vulnerability scanner',
        'Built-in OAST out-of-band collaborator server',
        'GraphQL, gRPC & Protobuf deep inspector',
        'Headless CLI scanner + SARIF/PDF reporting',
      ],
    },
    {
      id: 'specter-team',
      productId: 'specter',
      productName: 'Specter',
      name: 'Team',
      tagline: 'Shared workspaces and CI/CD pipelines for offensive security teams.',
      monthlyUsdt: 179,
      seatLabel: '5 team seats · unlimited CI runners',
      highlights: [
        'Everything in Pro for 5 operators',
        'Shared real-time sitemap & findings sync',
        'Unlimited headless CI/CD pipeline executions',
        'Custom Rust/Python/TS plugin registry',
        'Priority Telegram engineering channel',
      ],
    },
  ],
};

export const MAXPLOIT_PRODUCT: SoftwareProduct = {
  id: 'maxploit',
  name: 'Maxploit',
  category: 'Offensive Exploitation & Post-Exploitation Framework',
  headline: 'Deterministic exploit execution, payload crafting, and lateral pivoting.',
  subheadline:
    'Engineered as a modern, high-reliability alternative to Metasploit. Run memory-safe CVE modules, generate polymorphic staged payloads, and map multi-subnet pivots from one unified workspace.',
  alternativeTo: 'Metasploit Alternative',
  releaseInfo: 'Compiled Engine · Linux, macOS & WSL2',
  supportedPlatforms: 'GUI Console + Scriptable CLI & gRPC Daemon',
  heroImage: '/src/assets/images/maxploit_console_screenshot_1796530719837.jpg',
  heroAlt: 'Maxploit exploitation framework console with exploit modules, payload builder, and active sessions',
  metrics: [
    { label: 'Verified Modules', value: '2,800+' },
    { label: 'Payload Generation', value: '< 120 ms' },
    { label: 'C2 Transports', value: 'HTTPS · DNS · mTLS' },
    { label: 'Pivot Hop Latency', value: '< 8 ms' },
  ],
  screenshots: [
    {
      id: 'maxploit-console',
      title: 'Exploit Console & Structured Payload Builder',
      caption:
        'Browse vetted CVE modules with instant parameter validation, live target reachability checks, and multi-session command routing in one crisp workspace.',
      imagePath: '/src/assets/images/maxploit_console_screenshot_1796530719837.jpg',
      alt: 'Maxploit payload configuration panel and execution console with active target sessions',
      moduleTag: 'Exploit Workbench',
    },
    {
      id: 'maxploit-topology',
      title: 'Post-Exploitation Network Pivoting & C2 Topology',
      caption:
        'Visualize compromised subnets, SOCKS4a/5 tunnel chains, and credential reachability graphs with live telemetry for every active implant session.',
      imagePath: '/src/assets/images/maxploit_topology_screenshot_1796530717936.jpg',
      alt: 'Maxploit network pivoting topology graph showing subnet hops and C2 session inspector',
      moduleTag: 'C2 & Pivot Graph',
    },
  ],
  features: [
    {
      code: '01',
      title: 'Deterministic Exploit Engine',
      category: 'Core Exploitation',
      summary:
        'Strict pre-flight target fingerprinting verifies service versions and patch states before firing payloads, preventing accidental crashes during red team engagements.',
      specs: ['2,800+ curated CVE & misconfiguration modules', 'Non-destructive check mode on all RCE modules', 'Multi-target CIDR batch execution'],
    },
    {
      code: '02',
      title: 'Dynamic Payload & Evasion Studio',
      category: 'Payload Crafting',
      summary:
        'Compile position-independent shellcode, encrypted HTTPS/mTLS stagers, and memory-only loaders with per-build entropy randomization.',
      specs: ['Direct & indirect syscall stub generation', 'Custom sleep obfuscation & call-stack spoofing', 'ELF, PE, Mach-O, DLL & MSI output targets'],
    },
    {
      code: '03',
      title: 'Multi-Protocol C2 & Session Multiplexer',
      category: 'Command & Control',
      summary:
        'Manage hundreds of interactive beacon and reverse-shell sessions over mTLS, HTTP/3, DNS-over-HTTPS, and SMB named pipes.',
      specs: ['Automated session keepalive & reconnect', 'Encrypted operator-to-server audit logs', 'Role-scoped session handoff between operators'],
    },
    {
      code: '04',
      title: 'Visual Pivoting & SOCKS5 Routing Graph',
      category: 'Lateral Movement',
      summary:
        'Spin up multi-hop port forwards and dynamic SOCKS5 proxies through compromised hosts with an interactive subnet topology map.',
      specs: ['Zero-config internal subnet discovery', 'Native integration with Specter HTTP proxy', 'SSH, WinRM, WMI & SMB relay chaining'],
    },
    {
      code: '05',
      title: 'Post-Exploitation Enumeration & Cred Vault',
      category: 'Post-Exploitation',
      summary:
        'Automated privilege escalation pathing for Linux, Windows Active Directory, and Kubernetes clusters with encrypted credential deduplication.',
      specs: ['BloodHound-compatible AD graph exporter', 'Kerberoasting, ACL & token impersonation suite', 'Automated evidence screenshot & loot tagging'],
    },
    {
      code: '06',
      title: 'Air-Gapped & Offline Lab Mode',
      category: 'Deployment',
      summary:
        'Bundle signed module databases and offline CVE feeds onto isolated red-team laptops or classified range environments with zero external telemetry.',
      specs: ['Signed offline bundle updates', 'Zero outbound phone-home calls', 'Replayable engagement timeline exports'],
    },
  ],
  comparisonTitle: 'Maxploit vs. Legacy Exploitation Frameworks',
  legacyCompetitorName: 'Legacy Ruby Framework',
  comparisonRows: [
    { capability: 'Startup & Search Speed', ours: '0.2s cold boot, indexed SQLite/Rust search', legacy: '12–25s cold boot, slow Ruby module scan' },
    { capability: 'Payload Evasion', ours: 'Built-in syscall stubs & per-build randomization', legacy: 'Static templates widely signatured by AV/EDR' },
    { capability: 'Pivoting Interface', ours: 'Interactive subnet graph + auto SOCKS5', legacy: 'Manual autoroute CLI commands' },
    { capability: 'Team Collaboration', ours: 'Native encrypted multi-operator C2 server', legacy: 'Requires paid enterprise wrapper' },
    { capability: 'Air-Gapped Operation', ours: 'Signed offline bundles included', legacy: 'Complex manual gem/DB mirroring' },
  ],
  plans: [
    {
      id: 'maxploit-operator',
      productId: 'maxploit',
      productName: 'Maxploit',
      name: 'Operator',
      tagline: 'Core exploitation framework for penetration testers and OSCP/lab practitioners.',
      monthlyUsdt: 39,
      seatLabel: '1 operator seat · 2 devices',
      highlights: [
        'Full 2,800+ CVE exploit & auxiliary module library',
        'Standard ELF, PE & Mach-O payload generator',
        'Interactive CLI & desktop exploit workbench',
        'Multi-hop SOCKS5 pivoting & port forwarding',
        'Encrypted local loot & credential vault',
      ],
    },
    {
      id: 'maxploit-pro',
      productId: 'maxploit',
      productName: 'Maxploit',
      name: 'Pro',
      tagline: 'Advanced evasion studio, C2 listeners, and visual pivot topology.',
      monthlyUsdt: 79,
      highlighted: true,
      seatLabel: '1 operator seat · 3 devices',
      highlights: [
        'Everything in Operator',
        'Dynamic syscall payload & obfuscation studio',
        'mTLS, HTTP/3 & DNS-over-HTTPS C2 listeners',
        'Visual pivoting topology & AD privilege pathing',
        'Signed offline air-gapped update bundles',
      ],
    },
    {
      id: 'maxploit-enterprise',
      productId: 'maxploit',
      productName: 'Maxploit',
      name: 'Enterprise',
      tagline: 'Multi-operator team server, role controls, and engagement replay.',
      monthlyUsdt: 219,
      seatLabel: '5 operator seats · dedicated team server',
      highlights: [
        'Everything in Pro for 5 operators',
        'Multiplayer encrypted C2 team server',
        'Full audit log & compliance evidence export',
        'Custom private exploit module SDK',
        'Priority Telegram engineering channel',
      ],
    },
  ],
};

export const BUNDLE_PLANS: PricingTier[] = [
  {
    id: 'suite-pro',
    productId: 'suite',
    productName: 'Specter + Maxploit Suite',
    name: 'Red Team Pro Bundle',
    tagline: 'Both Specter Pro and Maxploit Pro with shared SOCKS5 proxy-to-pivot bridge.',
    monthlyUsdt: 115,
    highlighted: true,
    seatLabel: '1 operator seat · both tools included',
    highlights: [
      'Full Specter Pro license (web proxy + active scanner)',
      'Full Maxploit Pro license (evasion studio + C2)',
      'Direct pivot bridge from Maxploit sessions to Specter',
      'Save 23 USDT/month vs separate Pro plans',
      'Unified engagement reporting export',
    ],
  },
  {
    id: 'suite-team',
    productId: 'suite',
    productName: 'Specter + Maxploit Suite',
    name: 'Red Team Studio (5 Seats)',
    tagline: 'Complete offensive security stack for boutique consultancies and internal red teams.',
    monthlyUsdt: 329,
    seatLabel: '5 seats across Specter Team & Maxploit Enterprise',
    highlights: [
      '5 seats for Specter Team + unlimited CI runners',
      '5 seats for Maxploit Enterprise team server',
      'Shared sitemap, findings & C2 credential vault',
      'Save 69 USDT/month vs separate team licenses',
      'Dedicated Telegram verification & onboarding',
    ],
  },
];

export const ALL_PRICING_TIERS: PricingTier[] = [
  ...SPECTER_PRODUCT.plans,
  ...MAXPLOIT_PRODUCT.plans,
  ...BUNDLE_PLANS,
];

export function findTierById(planId: string): PricingTier | undefined {
  return ALL_PRICING_TIERS.find((tier) => tier.id === planId);
}
