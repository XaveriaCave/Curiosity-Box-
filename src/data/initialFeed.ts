import { FeedPostItem } from '../types';

export const INITIAL_FEED_POSTS: FeedPostItem[] = [
  // ── TRACK 1: DBMS ────────────────────────────────────────────────────────
  {
    id: 'post-dbms-1',
    authorId: 'official',
    authorName: 'Curiousity Box.io Curriculum',
    authorAvatar: '📘',
    authorRole: 'Official Track • DBMS (1/3)',
    isOfficial: true,
    format: 'image',
    title: '3-Schema Architecture, Relational Model & Integrity Keys',
    content: `A **Database Management System (DBMS)** stores structured data with crash recovery, concurrency control, and integrity guarantees over raw file systems.

- **3-Schema Architecture**: External (user views), Conceptual (logical tables & constraints), and Internal (physical disk B-trees & page blocks).
- **Relational Vocabulary**: Relation = Table, Tuple = Row, Attribute = Column, Degree = Column count, Cardinality = Row count.
- **Keys**: Super Key (unique tuple ID), Candidate Key (minimal Super Key), **Primary Key** (chosen Candidate Key, strictly \`NOT NULL\`), and **Foreign Key** (enforces referential integrity).

Open the interactive cheat sheet below to browse all DBMS modules.`,
    mediaUrl:
      'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1200&q=80',
    trackId: 'track-dbms',
    cheatSheetId: 'cs_dbms',
    subjectTag: 'Database Systems',
    tags: ['DBMS', '3-Schema', 'Keys', 'Cheat Sheet'],
    likesCount: 0,
    commentsCount: 0,
    reportCount: 0,
    hidden: false,
    likedByMe: false,
    comments: [],
    createdAt: '2026-09-12T03:00:00Z',
    isBookmarked: false,
  },
  {
    id: 'post-dbms-2',
    authorId: 'official',
    authorName: 'Curiousity Box.io Curriculum',
    authorAvatar: '📘',
    authorRole: 'Official Track • DBMS (2/3)',
    isOfficial: true,
    format: 'text',
    title: 'SQL Sublanguages, Normal Forms (1NF–BCNF) & B+ Tree Indexing',
    content: `Structure schemas cleanly to prevent update anomalies, and index hot paths to drop scans from \`O(N)\` to \`O(log N)\`:

- **SQL Categories**: DDL (\`CREATE\`, \`ALTER\`), DML (\`SELECT\`, \`INSERT\`, \`UPDATE\`), DCL (\`GRANT\`), and TCL (\`COMMIT\`, \`ROLLBACK\`).
- **Normalization**: **1NF** (atomic cells) → **2NF** (no partial key dependency) → **3NF** (no transitive dependency) → **BCNF** (every determinant is a Super Key).
- **Indexing**: **B+ Trees** keep sorted data in linked leaf nodes for fast range scans; **Hash Indexes** give \`O(1)\` equality lookups only.

\`\`\`sql
SELECT d.name, COUNT(e.id) AS emp_count, AVG(e.salary) AS avg_sal
FROM department d
JOIN employee e ON d.id = e.dept_id
WHERE e.status = 'ACTIVE'
GROUP BY d.name
HAVING AVG(e.salary) > 85000;
\`\`\``,
    trackId: 'track-dbms',
    subjectTag: 'Database Systems',
    tags: ['SQL', 'Normalization', 'BCNF', 'B+ Tree', 'Indexing'],
    likesCount: 0,
    commentsCount: 0,
    reportCount: 0,
    hidden: false,
    likedByMe: false,
    comments: [],
    createdAt: '2026-09-12T02:30:00Z',
    isBookmarked: false,
  },
  {
    id: 'post-dbms-3',
    authorId: 'official',
    authorName: 'Curiousity Box.io Curriculum',
    authorAvatar: '📘',
    authorRole: 'Official Track • DBMS (3/3)',
    isOfficial: true,
    format: 'meme',
    title: 'When You Run DELETE Without WHERE — Why ACID & MVCC Exist',
    content: `Transactions protect state transitions under concurrency and hardware failure:

- **ACID**: **Atomicity** (all-or-nothing via Write-Ahead Log), **Consistency** (valid constraint invariants), **Isolation** (concurrent safety), **Durability** (persisted on commit).
- **Isolation Levels**: Read Uncommitted → Read Committed → Repeatable Read → Serializable (mitigating dirty, non-repeatable, and phantom reads).
- **MVCC**: Multi-Version Concurrency Control lets readers inspect consistent snapshots without blocking writers.`,
    mediaUrl:
      'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80',
    trackId: 'track-dbms',
    subjectTag: 'Database Systems',
    tags: ['ACID', 'MVCC', 'Transactions', 'SQL vs NoSQL'],
    likesCount: 0,
    commentsCount: 0,
    reportCount: 0,
    hidden: false,
    likedByMe: false,
    comments: [],
    createdAt: '2026-09-12T02:00:00Z',
    isBookmarked: false,
  },

  // ── TRACK 2: COMPUTER NETWORKING ─────────────────────────────────────────
  {
    id: 'post-net-1',
    authorId: 'official',
    authorName: 'Curiousity Box.io Curriculum',
    authorAvatar: '📘',
    authorRole: 'Official Track • Networking (1/3)',
    isOfficial: true,
    format: 'image',
    title: 'OSI 7-Layer Model vs TCP/IP Stack & Transport Tradeoffs',
    content: `Every packet travels down the encapsulation stack from application payload to raw wire bits:

- **OSI 7 Layers**: Physical (Bits) → Data Link (MAC Frames, Switches) → Network (IP Packets, Routers) → Transport (TCP Segments / UDP Datagrams) → Session → Presentation (TLS) → Application (HTTP, DNS).
- **TCP**: Connection-oriented, ordered delivery, retransmissions, congestion control (Web, SSH, SMTP).
- **UDP**: Connectionless 8-byte header with zero handshake latency (DNS, WebRTC, Streaming, HTTP/3 QUIC).

Inspect all networking modules in the interactive cheat sheet below.`,
    mediaUrl:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
    trackId: 'track-networking',
    cheatSheetId: 'cs_networking',
    subjectTag: 'Computer Networks',
    tags: ['OSI Model', 'TCP', 'UDP', 'Cheat Sheet'],
    likesCount: 0,
    commentsCount: 0,
    reportCount: 0,
    hidden: false,
    likedByMe: false,
    comments: [],
    createdAt: '2026-09-12T01:45:00Z',
    isBookmarked: false,
  },
  {
    id: 'post-net-2',
    authorId: 'official',
    authorName: 'Curiousity Box.io Curriculum',
    authorAvatar: '📘',
    authorRole: 'Official Track • Networking (2/3)',
    isOfficial: true,
    format: 'gif',
    title: 'TCP 3-Way Handshake (SYN / SYN-ACK / ACK) & Clean Termination',
    content: `How reliable TCP streams open and drain packets without stale duplicates:

1. **SYN**: Client sends initial sequence number \`ISN_c\`.
2. **SYN-ACK**: Server replies with \`ISN_s\` and acknowledges \`ISN_c + 1\`.
3. **ACK**: Client confirms \`ISN_s + 1\` — connection transitions to \`ESTABLISHED\`.
- **4-Way Teardown**: \`FIN\` → \`ACK\` → \`FIN\` → \`ACK\`, leaving the initiator in \`TIME_WAIT\` (\`2 * MSL\`) so stray packets expire safely.`,
    mediaUrl: 'https://media.giphy.com/media/3o7TKTDnUxE0gpnPNe/giphy.gif',
    trackId: 'track-networking',
    subjectTag: 'Computer Networks',
    tags: ['3-Way Handshake', 'TCP', 'TIME_WAIT', 'GIF'],
    likesCount: 0,
    commentsCount: 0,
    reportCount: 0,
    hidden: false,
    likedByMe: false,
    comments: [],
    createdAt: '2026-09-12T01:30:00Z',
    isBookmarked: false,
  },
  {
    id: 'post-net-3',
    authorId: 'official',
    authorName: 'Curiousity Box.io Curriculum',
    authorAvatar: '📘',
    authorRole: 'Official Track • Networking (3/3)',
    isOfficial: true,
    format: 'text',
    title: 'CIDR Subnetting, DNS Resolution, NAT & HTTP/3 with TLS 1.3',
    content: `Essential addressing and modern web transport mechanics:

- **CIDR Math**: A \`/24\` IPv4 network leaves \`8\` host bits, yielding \`2^8 - 2 = 254\` usable hosts (reserving Network ID and Broadcast ID).
- **DNS & DHCP**: DNS resolves \`Root .\` → \`TLD\` → \`Authoritative NS\` (A, AAAA, CNAME, MX, TXT records). DHCP assigns IPs via **DORA** (Discover, Offer, Request, Acknowledge).
- **NAT / PAT**: Translates private RFC 1918 LAN addresses (\`10.0.0.0/8\`, \`192.168.0.0/16\`) onto shared public IPv4 ports.
- **HTTP/3 + TLS 1.3**: Replaces TCP multiplexing (HTTP/2) with UDP-based **QUIC** to eliminate Head-of-Line packet blocking, paired with 1-RTT Forward-Secret TLS 1.3.`,
    trackId: 'track-networking',
    subjectTag: 'Computer Networks',
    tags: ['CIDR', 'DNS', 'NAT', 'HTTP/3', 'TLS 1.3'],
    likesCount: 0,
    commentsCount: 0,
    reportCount: 0,
    hidden: false,
    likedByMe: false,
    comments: [],
    createdAt: '2026-09-12T01:15:00Z',
    isBookmarked: false,
  },

  // ── TRACK 3: SYSTEM DESIGN ───────────────────────────────────────────────
  {
    id: 'post-sys-1',
    authorId: 'official',
    authorName: 'Curiousity Box.io Curriculum',
    authorAvatar: '📘',
    authorRole: 'Official Track • System Design (1/3)',
    isOfficial: true,
    format: 'image',
    title: 'Scale Estimation & High-Level Distributed Building Blocks',
    content: `Deconstruct large-scale systems before drawing boxes:

- **QPS & Storage Math**: \`100M DAU × 5 reads/day ≈ 6,000 QPS\` average (\`~12,000 QPS\` peak). \`10M writes × 1 KB = 10 GB/day\` (\`3.65 TB/year\`).
- **Edge & Routing**: Anycast DNS routes to nearest PoPs, CDNs cache static assets, and **L4/L7 Load Balancers** distribute TCP or HTTP path traffic.
- **API Gateway & Brokers**: Gateways enforce auth and rate limits (Token Bucket), while message brokers decouple async background work.

Open the interactive System Design cheat sheet below for full checklists.`,
    mediaUrl:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    trackId: 'track-sysdesign',
    cheatSheetId: 'cs_sysdesign',
    subjectTag: 'System Design',
    tags: ['System Design', 'Estimation', 'CDN', 'Load Balancer', 'Cheat Sheet'],
    likesCount: 0,
    commentsCount: 0,
    reportCount: 0,
    hidden: false,
    likedByMe: false,
    comments: [],
    createdAt: '2026-09-12T01:00:00Z',
    isBookmarked: false,
  },
  {
    id: 'post-sys-2',
    authorId: 'official',
    authorName: 'Curiousity Box.io Curriculum',
    authorAvatar: '📘',
    authorRole: 'Official Track • System Design (2/3)',
    isOfficial: true,
    format: 'mindmap',
    title: 'CAP Theorem, PACELC & Consistent Hashing Interactive Mindmap',
    content: `Explore how distributed databases trade off Consistency, Availability, and Latency during partitions. Click any branch node below to expand or collapse concepts.`,
    mindmapData: {
      id: 'mm-sys-root',
      label: 'Distributed System Design',
      description: 'Core Tradeoffs & Partitioning',
      children: [
        {
          id: 'mm-cap-branch',
          label: 'CAP & PACELC Theorems',
          description: 'Behavior under network partitions',
          children: [
            {
              id: 'mm-cp',
              label: 'CP Systems (Consistency over Availability)',
              description: 'Spanner, etcd, ZooKeeper',
            },
            {
              id: 'mm-ap',
              label: 'AP Systems (Availability + Eventual Consistency)',
              description: 'Cassandra, DynamoDB',
            },
            {
              id: 'mm-pacelc',
              label: 'PACELC Extension',
              description: 'Else optimize Latency vs Consistency',
            },
          ],
        },
        {
          id: 'mm-sharding-branch',
          label: 'Sharding & Consistent Hashing',
          description: 'Horizontal data partitioning',
          children: [
            {
              id: 'mm-hash-ring',
              label: '360° Consistent Hash Ring',
              description: 'Minimizes key movement on node churn',
            },
            {
              id: 'mm-vnodes',
              label: 'Virtual Nodes',
              description: 'Prevents hot spots across physical shards',
            },
            {
              id: 'mm-replicas',
              label: 'Primary-Replica Separation',
              description: 'Master handles writes, replicas scale reads',
            },
          ],
        },
      ],
    },
    trackId: 'track-sysdesign',
    subjectTag: 'System Design',
    tags: ['CAP Theorem', 'PACELC', 'Consistent Hashing', 'Mindmap'],
    likesCount: 0,
    commentsCount: 0,
    reportCount: 0,
    hidden: false,
    likedByMe: false,
    comments: [],
    createdAt: '2026-09-12T00:45:00Z',
    isBookmarked: false,
  },
  {
    id: 'post-sys-3',
    authorId: 'official',
    authorName: 'Curiousity Box.io Curriculum',
    authorAvatar: '📘',
    authorRole: 'Official Track • System Design (3/3)',
    isOfficial: true,
    format: 'text',
    title: 'Database Sharding Strategies & Caching Eviction Patterns',
    content: `Scale stateful tiers without overwhelming primary storage nodes:

- **Sharding Strategies**: **Hash-Based** (even distribution, pair with Consistent Hashing), **Range-Based** (great for time ranges, risk of hot shards), and **Directory-Based** (flexible lookup table).
- **Caching Write Patterns**:
  - **Cache-Aside**: App checks cache first; on miss, reads DB and populates cache.
  - **Write-Through**: Writes synchronously to cache and DB together (strong consistency, higher write latency).
  - **Write-Back**: Writes to cache immediately and flushes async batches to DB (fastest writes, crash risk).
- **Eviction & Stampedes**: Use **LRU / LFU** + TTLs, and guard hot expired keys with mutex locks or probabilistic early refresh.`,
    trackId: 'track-sysdesign',
    subjectTag: 'System Design',
    tags: ['Sharding', 'Cache-Aside', 'Redis', 'LRU'],
    likesCount: 0,
    commentsCount: 0,
    reportCount: 0,
    hidden: false,
    likedByMe: false,
    comments: [],
    createdAt: '2026-09-12T00:30:00Z',
    isBookmarked: false,
  },

  // ── TRACK 4: BIG DATA & KAFKA ────────────────────────────────────────────
  {
    id: 'post-bigdata-1',
    authorId: 'official',
    authorName: 'Curiousity Box.io Curriculum',
    authorAvatar: '📘',
    authorRole: 'Official Track • Big Data (1/3)',
    isOfficial: true,
    format: 'image',
    title: 'Big Data 5 Vs & Lambda vs Kappa Streaming Architectures',
    content: `Modern data platforms process petabyte workloads across batch and real-time pipelines:

- **The 5 Vs**: **Volume** (PB scale), **Velocity** (millions of events/sec), **Variety** (SQL, JSON/Parquet, logs), **Veracity** (data quality), and **Value** (predictive analytics).
- **Lambda Architecture**: Separate Speed (real-time) and Batch (reprocessing) layers merged at serving views.
- **Kappa Architecture**: Single immutable streaming log (Apache Kafka) processed by one streaming engine (Flink/Spark) for both live metrics and historical replay.

Open the Big Data & Kafka cheat sheet below for the complete module guide.`,
    mediaUrl:
      'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80',
    trackId: 'track-bigdata',
    cheatSheetId: 'cs_bigdata',
    subjectTag: 'Big Data',
    tags: ['Big Data', '5 Vs', 'Lambda', 'Kappa', 'Cheat Sheet'],
    likesCount: 0,
    commentsCount: 0,
    reportCount: 0,
    hidden: false,
    likedByMe: false,
    comments: [],
    createdAt: '2026-09-12T00:15:00Z',
    isBookmarked: false,
  },
  {
    id: 'post-bigdata-2',
    authorId: 'official',
    authorName: 'Curiousity Box.io Curriculum',
    authorAvatar: '📘',
    authorRole: 'Official Track • Big Data (2/3)',
    isOfficial: true,
    format: 'text',
    title: 'Apache Kafka Internals: Topics, Partitions, Offsets & KRaft',
    content: `Why Apache Kafka sustains millions of events/sec as a distributed commit log:

- **Topics & Partitions**: Each topic splits into ordered, immutable **partitions** where every message receives a sequential **offset**.
- **Parallelism**: One partition maps to at most one consumer inside a **Consumer Group** — partition count sets your max consumer concurrency.
- **Durability & HA**: Replication Factor \`RF=3\` maintains 1 Leader + In-Sync Replicas (**ISR**). Setting \`acks=all\` guarantees all ISRs commit before acknowledging.
- **Zero-Copy & KRaft**: Brokers serve disk logs via OS page cache (\`sendfile\`) and coordinate cluster metadata natively via **KRaft** (no ZooKeeper required).`,
    trackId: 'track-bigdata',
    subjectTag: 'Big Data',
    tags: ['Apache Kafka', 'Partitions', 'ISR', 'KRaft'],
    likesCount: 0,
    commentsCount: 0,
    reportCount: 0,
    hidden: false,
    likedByMe: false,
    comments: [],
    createdAt: '2026-09-12T00:05:00Z',
    isBookmarked: false,
  },
  {
    id: 'post-bigdata-3',
    authorId: 'official',
    authorName: 'Curiousity Box.io Curriculum',
    authorAvatar: '📘',
    authorRole: 'Official Track • Big Data (3/3)',
    isOfficial: true,
    format: 'link',
    title: 'Apache Spark vs Apache Flink & Lakehouse Formats (Parquet / Iceberg)',
    content: `Compare distributed compute engines and columnar lakehouse storage:

- **Apache Spark**: Unified batch & micro-batch streaming engine built on RDDs/DataFrames for sub-second analytical workloads.
- **Apache Flink**: True record-by-record event-driven stream processor with millisecond latency, Event-Time **Watermarks**, and stateful sliding/tumbling windows.
- **Columnar Storage**: **Apache Parquet** compresses columns efficiently for analytics, while **Apache Iceberg / Delta Lake** add ACID transactions on object storage.`,
    mediaUrl: 'https://kafka.apache.org/documentation/',
    linkMeta: {
      url: 'https://kafka.apache.org/documentation/',
      domain: 'kafka.apache.org',
      previewTitle: 'Apache Kafka & Event Streaming Architecture Documentation',
    },
    trackId: 'track-bigdata',
    subjectTag: 'Big Data',
    tags: ['Spark', 'Flink', 'Parquet', 'Iceberg'],
    likesCount: 0,
    commentsCount: 0,
    reportCount: 0,
    hidden: false,
    likedByMe: false,
    comments: [],
    createdAt: '2026-09-11T23:55:00Z',
    isBookmarked: false,
  },
];
