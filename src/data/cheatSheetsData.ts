/**
 * Comprehensive Data Representation of the 4 Uploaded CS Cheat Sheets
 * CS1: DBMS Complete Concept Cheat Sheet
 * CS2: Computer Networking Complete Cheat Sheet
 * CS3: System Design Cheat Sheet - All Concepts
 * CS4: Big Data, Apache Kafka & Ecosystem Cheat Sheet
 */

export interface CheatSheetSection {
  id: string;
  number: number;
  title: string;
  summary: string;
  keyPoints: string[];
  codeOrDiagram?: string;
  tags: string[];
}

export interface CheatSheetData {
  id: 'cs_dbms' | 'cs_networking' | 'cs_sysdesign' | 'cs_bigdata';
  title: string;
  subtitle: string;
  category: string;
  badgeColor: string;
  accentColor: string;
  totalTopics: number;
  readTime: string;
  overview: string;
  sections: CheatSheetSection[];
}

export const CS_CHEAT_SHEETS: Record<string, CheatSheetData> = {
  cs_dbms: {
    id: 'cs_dbms',
    title: 'DBMS Complete Concept Cheat Sheet',
    subtitle: 'From Architecture & Relational Algebra to ACID, Indexing, Joins & NoSQL',
    category: 'Database Systems',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    accentColor: '#00D2B4',
    totalTopics: 20,
    readTime: '25 min study guide',
    overview: 'Complete 20-topic reference covering core database management systems concepts required for software engineering, system architecture, and technical interviews.',
    sections: [
      {
        id: 'dbms-1',
        number: 1,
        title: 'What is DBMS?',
        summary: 'A Database Management System (DBMS) is software designed to store, retrieve, manage, and query structured data with integrity and security.',
        keyPoints: [
          'Data: Raw unorganized facts; Information: Processed data with context.',
          'Database: An organized collection of logically related data.',
          'Advantages over File System: Elimination of data redundancy, automated crash recovery, concurrent access control, standardized query language (SQL), and strict security enforcement.',
        ],
        tags: ['Fundamentals', 'Data vs Info', 'Advantages'],
      },
      {
        id: 'dbms-2',
        number: 2,
        title: 'DBMS Architecture (3-Schema Level)',
        summary: 'ANSI-SPARC 3-tier architecture providing logical and physical data independence.',
        keyPoints: [
          'External Level (View): How end-users and client apps view data (customized views, security masks).',
          'Conceptual Level (Logical): Complete logical structure of the database (entities, data types, constraints).',
          'Internal Level (Physical): How data is physically stored on SSD/disk (B-trees, page blocks, file offsets).',
          'Data Independence: Logical data independence protects views if schemas change; Physical data independence allows tuning disk storage without changing logical schemas.',
        ],
        tags: ['3-Schema', 'Physical Independence', 'Logical Independence'],
      },
      {
        id: 'dbms-3',
        number: 3,
        title: 'Data Models & Entity-Relationship (ER)',
        summary: 'Structural frameworks defining how data is connected and represented.',
        keyPoints: [
          'Hierarchical Model: Tree structure with 1:N parent-child relationships.',
          'Network Model: Graph structure allowing children to have multiple parents (M:N).',
          'Relational Model: 2D tabular relations with rows (tuples) and columns (attributes).',
          'ER Modeling: Entities (Rectangles), Attributes (Ellipses), Relationships (Diamonds), Key Attributes (Underlined).',
        ],
        tags: ['ER Modeling', 'Relational', 'Data Models'],
      },
      {
        id: 'dbms-4',
        number: 4,
        title: 'Relational Model Basics',
        summary: 'Mathematical foundations of relational databases based on set theory.',
        keyPoints: [
          'Relation = Table; Tuple = Row; Attribute = Column.',
          'Degree = Number of columns; Cardinality = Number of rows.',
          'Domain = Set of allowable atomic values for an attribute.',
        ],
        tags: ['Tuple', 'Attribute', 'Degree', 'Cardinality'],
      },
      {
        id: 'dbms-5',
        number: 5,
        title: 'Keys & Integrity Constraints',
        summary: 'Guarantees of entity identity and cross-table relational integrity.',
        keyPoints: [
          'Super Key: Set of attributes uniquely identifying a tuple.',
          'Candidate Key: Minimal Super Key with no extraneous attributes.',
          'Primary Key (PK): Chosen candidate key, unique, and strictly NOT NULL.',
          'Foreign Key (FK): Attribute referencing the PK of another relation enforcing Referential Integrity.',
          'Alternate Key: Candidate keys not chosen as Primary Key.',
          'Integrity Constraints: Domain constraint (valid types/check), Entity Integrity (PK cannot be null), Referential Integrity (valid FK target or null).',
        ],
        tags: ['Primary Key', 'Foreign Key', 'Integrity Rules'],
      },
      {
        id: 'dbms-6',
        number: 6,
        title: 'SQL: The Structured Query Language',
        summary: 'Declarative standard language for relational database interaction.',
        keyPoints: [
          'DDL (Data Definition): CREATE, ALTER, DROP, TRUNCATE, RENAME.',
          'DML (Data Manipulation): INSERT, UPDATE, DELETE, SELECT.',
          'DCL (Data Control): GRANT, REVOKE.',
          'TCL (Transaction Control): COMMIT, ROLLBACK, SAVEPOINT.',
        ],
        codeOrDiagram: `SELECT d.name, COUNT(e.id) AS emp_count, AVG(e.salary) AS avg_sal
FROM department d
JOIN employee e ON d.id = e.dept_id
WHERE e.status = 'ACTIVE'
GROUP BY d.name
HAVING AVG(e.salary) > 85000
ORDER BY avg_sal DESC;`,
        tags: ['SQL', 'DDL', 'DML', 'DCL', 'TCL'],
      },
      {
        id: 'dbms-7',
        number: 7,
        title: 'Normalization & Normal Forms',
        summary: 'Systematic approach to minimizing data redundancy and eliminating insertion, update, and deletion anomalies.',
        keyPoints: [
          '1NF: Atomic values only (no repeating groups or multi-valued columns).',
          '2NF: In 1NF and NO partial dependency (all non-key attributes fully dependent on whole candidate key).',
          '3NF: In 2NF and NO transitive dependency (X -> Y and Y -> Z where Z depends on non-key Y).',
          'BCNF (Boyce-Codd): Stricter 3NF; for every functional dependency X -> Y, X must be a Super Key.',
        ],
        tags: ['1NF', '2NF', '3NF', 'BCNF', 'Anomalies'],
      },
      {
        id: 'dbms-8',
        number: 8,
        title: 'Transactions & ACID Properties',
        summary: 'ACID guarantees ensuring mission-critical database consistency during concurrent executions and hardware crashes.',
        keyPoints: [
          'Atomicity: All-or-nothing execution; entire transaction commits or aborts completely (managed via Write-Ahead Logging / WAL).',
          'Consistency: Database transitions from one valid state satisfying all constraints to another valid state.',
          'Isolation: Concurrent transactions run as if executed serially (managed via locking or MVCC).',
          'Durability: Once committed, state changes survive power failures and crashes (persisted to WAL/disk).',
        ],
        tags: ['ACID', 'Transactions', 'Atomicity', 'Durability'],
      },
      {
        id: 'dbms-9',
        number: 9,
        title: 'Concurrency Control & Isolation Levels',
        summary: 'Managing parallel access while balancing throughput against concurrency phenomena.',
        keyPoints: [
          'Read Phenomena: Dirty Read (reading uncommitted data), Non-Repeatable Read (row modified mid-transaction), Phantom Read (new rows inserted matching query criteria).',
          'Isolation Levels: Read Uncommitted (dirty reads possible), Read Committed (default in PG/Oracle), Repeatable Read (default in MySQL InnoDB), Serializable (strictest).',
          '2-Phase Locking (2PL): Growing Phase (acquire locks) -> Shrinking Phase (release locks). Prevents non-serializable schedules.',
          'MVCC (Multi-Version Concurrency Control): Readers never block writers; writers never block readers by creating timestamped snapshot versions.',
        ],
        tags: ['MVCC', '2PL', 'Isolation Levels', 'Deadlock'],
      },
      {
        id: 'dbms-10',
        number: 10,
        title: 'Indexing & B-Trees',
        summary: 'Data structures accelerating lookup speeds from O(N) linear scans to O(log N) indexed searches.',
        keyPoints: [
          'Clustered Index: Determines physical ordering of data on disk (only 1 per table, typically PK).',
          'Non-Clustered (Secondary) Index: Separate pointer structure pointing to physical row IDs.',
          'B+ Tree: All values stored in leaf nodes linked sequentially (optimal for range scans: BETWEEN 10 AND 50); internal nodes store routing keys.',
          'Hash Index: O(1) point lookups, but does NOT support range queries or sorting.',
        ],
        tags: ['B+ Tree', 'Clustered Index', 'Hash Index'],
      },
      {
        id: 'dbms-11',
        number: 11,
        title: 'SQL Joins & Execution Algorithms',
        summary: 'Combining data across relational sets.',
        keyPoints: [
          'INNER JOIN: Matches in both sets.',
          'LEFT / RIGHT OUTER JOIN: All rows from left/right table plus matching rows from other.',
          'FULL OUTER JOIN: All rows from both sets with NULL fills where no match occurs.',
          'CROSS JOIN: Cartesian product (N x M rows).',
          'Engine Join Algorithms: Nested Loop Join (small sets), Hash Join (large in-memory hash tables), Sort-Merge Join (sorted input sets).',
        ],
        tags: ['Joins', 'Nested Loop', 'Hash Join', 'Merge Join'],
      },
      {
        id: 'dbms-12',
        number: 12,
        title: 'NoSQL vs SQL & When to Choose',
        summary: 'Comparing relational paradigms with document, key-value, column-family, and graph stores.',
        keyPoints: [
          'SQL (Relational): Fixed schema, ACID compliant, vertical scaling, optimal for financial transactions and complex joins (PostgreSQL, MySQL).',
          'NoSQL Document: Flexible JSON/BSON schema, horizontal sharding, optimal for product catalogs and user profiles (MongoDB, Couchbase).',
          'NoSQL Key-Value: O(1) latency, in-memory caching, session storage (Redis, DynamoDB).',
          'NoSQL Wide-Column: High write throughput, time-series, telemetry (Cassandra, ScyllaDB).',
        ],
        tags: ['SQL vs NoSQL', 'MongoDB', 'Redis', 'Cassandra'],
      },
    ],
  },

  cs_networking: {
    id: 'cs_networking',
    title: 'Computer Networking Complete Cheat Sheet',
    subtitle: 'OSI 7 Layers, TCP/IP, 3-Way Handshake, CIDR Subnetting, Routing & TLS',
    category: 'Computer Networks',
    badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    accentColor: '#06B6D4',
    totalTopics: 22,
    readTime: '30 min study guide',
    overview: 'Comprehensive review of networking models, protocols, packet encapsulation, transport mechanisms, security handshakes, and network troubleshooting.',
    sections: [
      {
        id: 'net-1',
        number: 1,
        title: 'OSI 7-Layer Model vs TCP/IP Stack',
        summary: 'The conceptual frameworks governing universal digital network telecommunication.',
        keyPoints: [
          'Layer 7 - Application: HTTP, FTP, SMTP, DNS (Data).',
          'Layer 6 - Presentation: Data formatting, encryption, compression (TLS, JPEG, ASCII).',
          'Layer 5 - Session: Connection establishment, checkpointing (RPC, NetBIOS).',
          'Layer 4 - Transport: End-to-end delivery, port multiplexing, flow control (TCP Segments, UDP Datagrams).',
          'Layer 3 - Network: Logical addressing, path finding, routing (IP Packets, ICMP, Routers).',
          'Layer 2 - Data Link: Physical addressing, frame framing, error checking (MAC Frames, Switches).',
          'Layer 1 - Physical: Raw bit transmission over copper/fiber/radio (Bits, Hubs, Cables).',
          'TCP/IP 4-Layer Mapping: Application (L5-7) -> Transport (L4) -> Internet (L3) -> Network Interface (L1-2).',
        ],
        tags: ['OSI Model', 'TCP/IP', 'Encapsulation'],
      },
      {
        id: 'net-2',
        number: 2,
        title: 'TCP vs UDP Protocols',
        summary: 'The fundamental tradeoff between reliable connection-oriented transport vs lightweight datagram streaming.',
        keyPoints: [
          'TCP (Transmission Control Protocol): Connection-oriented, guarantees in-order delivery, retransmits lost packets, performs congestion control (Window sizing), higher overhead. Used by Web (HTTP/1-2), SSH, Email (SMTP).',
          'UDP (User Datagram Protocol): Connectionless, no handshake, no guarantees, minimal 8-byte header overhead, zero retransmission delays. Used by DNS queries, Video Streaming, Gaming, WebRTC, HTTP/3 (QUIC).',
        ],
        tags: ['TCP', 'UDP', 'QUIC', 'Transport'],
      },
      {
        id: 'net-3',
        number: 3,
        title: 'TCP 3-Way Handshake & 4-Way Termination',
        summary: 'How reliable TCP sessions are established and cleanly closed.',
        keyPoints: [
          'Handshake Step 1 (SYN): Client sends SYN with random Initial Sequence Number (ISN_c).',
          'Handshake Step 2 (SYN-ACK): Server replies with SYN (ISN_s) and ACK (ISN_c + 1).',
          'Handshake Step 3 (ACK): Client replies with ACK (ISN_s + 1). Connection ESTABLISHED.',
          'Termination Step 1 (FIN): Side A initiates close, sends FIN.',
          'Termination Step 2 (ACK): Side B acknowledges FIN.',
          'Termination Step 3 (FIN): Side B finishes data transfer, sends its own FIN.',
          'Termination Step 4 (ACK): Side A acknowledges. Side A enters TIME_WAIT (2*MSL) to guarantee ACK arrival before closing.',
        ],
        tags: ['3-Way Handshake', 'TIME_WAIT', 'SYN-ACK'],
      },
      {
        id: 'net-4',
        number: 4,
        title: 'IP Addressing, Subnetting & CIDR',
        summary: 'IPv4 32-bit and IPv6 128-bit hierarchical routing mechanics.',
        keyPoints: [
          'IPv4 Structure: 4 octets (32 bits), e.g. 192.168.1.1.',
          'CIDR Notation (/24): Subnet mask 255.255.255.0 has 24 network bits and 8 host bits (2^8 - 2 = 254 usable hosts).',
          'Reserved IP Ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 (Private LANs); 127.0.0.1 (Loopback).',
          'Subnetting formula: Number of subnets = 2^borrowed_bits; Usable hosts = 2^remaining_bits - 2 (subtract Network ID & Broadcast ID).',
        ],
        tags: ['Subnetting', 'CIDR', 'IPv4', 'IPv6'],
      },
      {
        id: 'net-5',
        number: 5,
        title: 'DNS, DHCP & NAT Protocols',
        summary: 'Essential infrastructure protocols for IP configuration and domain name resolution.',
        keyPoints: [
          'DNS (Domain Name System): Hierarchical resolution (Root . -> TLD .com -> Authoritative Nameserver -> Local Cache). Uses UDP port 53.',
          'DNS Record Types: A (IPv4), AAAA (IPv6), CNAME (Canonical alias), MX (Mail), TXT (Verification / SPF).',
          'DHCP (Dynamic Host Configuration Protocol): DORA workflow: Discover -> Offer -> Request -> Acknowledge.',
          'NAT (Network Address Translation): Maps multiple private RFC 1918 LAN IPs to a single public IPv4 address using port multiplexing (PAT).',
        ],
        tags: ['DNS', 'DHCP', 'NAT', 'PAT'],
      },
      {
        id: 'net-6',
        number: 6,
        title: 'HTTP/1.1 vs HTTP/2 vs HTTP/3 & TLS 1.3',
        summary: 'Evolution of application protocol efficiency and cryptographic privacy.',
        keyPoints: [
          'HTTP/1.1: Plaintext, persistent connections, but suffers from Head-of-Line (HoL) blocking at the application level.',
          'HTTP/2: Binary framing, multiplexing multiple streams over 1 TCP connection, header compression (HPACK), server push.',
          'HTTP/3: Built on top of QUIC (UDP), eliminates TCP HoL blocking during packet loss, 0-RTT connection resumption.',
          'TLS 1.3 Handshake: Streamlined to 1-RTT (or 0-RTT for resumed sessions); negotiates ephemeral Diffie-Hellman keys for Perfect Forward Secrecy (PFS).',
        ],
        tags: ['HTTP/2', 'HTTP/3', 'QUIC', 'TLS 1.3'],
      },
    ],
  },

  cs_sysdesign: {
    id: 'cs_sysdesign',
    title: 'System Design Cheat Sheet - All Concepts',
    subtitle: 'From High Level Architecture & CAP Theorem to Sharding, Caching & Observability',
    category: 'System Architecture',
    badgeColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    accentColor: '#6366F1',
    totalTopics: 18,
    readTime: '35 min study guide',
    overview: 'Complete framework for designing large-scale distributed systems that handle millions of requests per second with high availability and low latency.',
    sections: [
      {
        id: 'sys-1',
        number: 1,
        title: 'Requirements & Scale Estimation',
        summary: 'Deconstructing ambiguous problems into quantitative constraints.',
        keyPoints: [
          'Functional Requirements: What the system does (e.g. tweet post, user follow, timeline feed).',
          'Non-Functional Requirements: Availability (99.99%), Latency (p99 < 150ms), Scalability (100M DAU), Consistency model, Durability.',
          'Back-of-the-Envelope Estimation: 100M DAU * 5 reads = 500M reads/day = ~6,000 QPS average (12,000 QPS peak).',
          'Storage Math: 10M writes * 1KB payload = 10 GB/day = 3.65 TB/year.',
        ],
        tags: ['Estimation', 'QPS Math', 'SLA'],
      },
      {
        id: 'sys-2',
        number: 2,
        title: 'High-Level Design Components',
        summary: 'Standard building blocks of modern distributed web architectures.',
        keyPoints: [
          'DNS: Geo-routing and Anycast IP resolution to nearest datacenters.',
          'CDN: Caching static assets (images, video chunks, JS) at edge PoPs.',
          'Load Balancer (L4 vs L7): Layer 4 routes at TCP socket level; Layer 7 inspects HTTP headers/cookies/paths for routing.',
          'API Gateway: Centralized authentication, rate limiting (Token Bucket/Leaky Bucket), SSL termination, request routing.',
          'Stateless App Servers: Horizontal auto-scaling nodes behind load balancers.',
          'Distributed Cache: Redis/Memcached in front of databases to offload read traffic.',
          'Message Broker: Kafka/RabbitMQ decoupling asynchronous background tasks.',
        ],
        tags: ['CDN', 'Load Balancer', 'API Gateway', 'Microservices'],
      },
      {
        id: 'sys-3',
        number: 3,
        title: 'CAP Theorem & PACELC Tradeoffs',
        summary: 'Fundamental constraints in distributed data storage.',
        keyPoints: [
          'CAP Theorem: In the presence of a Network Partition (P), you MUST choose either Consistency (C - all nodes see latest write or error) OR Availability (A - every request gets non-error response).',
          'CP Systems: Google Spanner, HBase, ZooKeeper (prioritize consistency, reject writes if partitioned).',
          'AP Systems: Cassandra, DynamoDB (prioritize availability, return stale data during partition, reconcile via eventual consistency).',
          'PACELC Theorem: If Partition (P) -> choose Availability (A) or Consistency (C); Else (E) -> choose Latency (L) or Consistency (C).',
        ],
        tags: ['CAP Theorem', 'PACELC', 'Consistency Models'],
      },
      {
        id: 'sys-4',
        number: 4,
        title: 'Database Scaling & Sharding Strategies',
        summary: 'Partitioning massive datasets across clusters.',
        keyPoints: [
          'Vertical Scaling: Adding CPU/RAM to a single box (hits hardware cost ceilings).',
          'Horizontal Scaling: Distributing rows across multiple instances.',
          'Read Replicas: Primary master handles all writes; multiple read replicas handle query traffic (eventual consistency lag).',
          'Sharding (Horizontal Partitioning): Dividing rows across separate databases using a Shard Key.',
          'Sharding Strategies: Hash-Based (Uniform distribution, but re-sharding requires Consistent Hashing), Range-Based (risk of hot spotting latest timestamps), Directory-Based (lookup service).',
          'Consistent Hashing: Hash ring where servers and keys map to 360-degree positions with virtual nodes to balance distribution.',
        ],
        tags: ['Sharding', 'Consistent Hashing', 'Replication'],
      },
      {
        id: 'sys-5',
        number: 5,
        title: 'Caching Patterns & Eviction Policies',
        summary: 'Maximizing cache hit ratios while maintaining consistency.',
        keyPoints: [
          'Cache-Aside: App reads from cache; on miss, reads from DB and populates cache. App writes directly to DB and invalidates cache.',
          'Write-Through: App writes to cache; cache synchronously writes to DB before acknowledging.',
          'Write-Back (Write-Behind): App writes to cache; cache asynchronously batches writes to DB (fastest writes, risk of data loss on crash).',
          'Eviction Policies: LRU (Least Recently Used), LFU (Least Frequently Used), FIFO, TTL (Time-To-Live).',
          'Cache Stampede Mitigation: Mutex locking on cache miss, probabilistic early expiration (XFetch).',
        ],
        tags: ['Cache-Aside', 'LRU', 'Redis', 'Memcached'],
      },
    ],
  },

  cs_bigdata: {
    id: 'cs_bigdata',
    title: 'Big Data, Apache Kafka & Ecosystem Cheat Sheet',
    subtitle: 'HDFS, Kafka Broker, Partitions, Consumer Groups, Spark, Flink & Orchestration',
    category: 'Big Data & Event Streaming',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    accentColor: '#F59E0B',
    totalTopics: 16,
    readTime: '28 min study guide',
    overview: 'Core architectures and distributed processing pipelines for real-time high-throughput event streaming, distributed storage, and big data batch/stream processing.',
    sections: [
      {
        id: 'kafka-1',
        number: 1,
        title: 'Big Data 5 Vs & Architecture Landscape',
        summary: 'Characteristics defining big data systems and typical data lakehouse architectures.',
        keyPoints: [
          'Volume: Terabytes to Petabytes of raw data.',
          'Velocity: Speed of ingestion (batch files vs streaming millions of events/sec).',
          'Variety: Structured (RDBMS tables), Semi-Structured (JSON/Avro/Parquet), Unstructured (video, logs).',
          'Veracity: Data quality, trustworthiness, and noise filtering.',
          'Value: Extracting predictive insights and business metrics.',
          'Lambda Architecture: Speed layer (real-time stream) + Batch layer (accurate reprocessing) merged at serving view.',
          'Kappa Architecture: Single event-streaming log (Kafka) processed by a stream engine (Flink/Spark Streaming) for both real-time and historical replay.',
        ],
        tags: ['5 Vs', 'Lambda Architecture', 'Kappa Architecture'],
      },
      {
        id: 'kafka-2',
        number: 2,
        title: 'Apache Kafka Core Concepts',
        summary: 'Distributed, partitioned, replicated commit log optimized for ultra-high throughput.',
        keyPoints: [
          'Topic: Logical category or feed name to which records are published.',
          'Partition: Ordered, immutable sequence of records continuously appended to a structured commit log.',
          'Offset: Unique sequential integer ID assigned to each record within a partition.',
          'Producer: Client publishing messages to topics; determines target partition via partitioner (Key Hash % Num Partitions).',
          'Consumer & Consumer Group: Consumers subscribe to topics. Kafka assigns each partition to exactly ONE consumer in a given group, enabling parallel load balancing.',
          'Broker: Kafka server managing partitions and persisting log segments to disk via OS page cache and zero-copy transfer (sendfile syscall).',
        ],
        tags: ['Kafka Topics', 'Partitions', 'Offsets', 'Brokers'],
      },
      {
        id: 'kafka-3',
        number: 3,
        title: 'Kafka Partitions, Replication & High Availability',
        summary: 'Fault tolerance and consensus across distributed Kafka clusters.',
        keyPoints: [
          'Partitioning = Parallelism: The number of partitions in a topic dictates the maximum number of active consumers in a consumer group.',
          'Replication Factor (e.g. RF=3): Each partition has 1 Leader replica and (RF-1) Follower replicas.',
          'In-Sync Replicas (ISR): Followers that are actively caught up with the leader log.',
          'Producer acks: acks=0 (fire-and-forget, lowest latency), acks=1 (leader ACK), acks=all / acks=-1 (all ISR replicas must commit before ACK, strongest durability).',
          'KRaft (Kafka Raft): Modern metadata quorum consensus replacing Apache ZooKeeper for cluster coordination.',
        ],
        tags: ['Replication', 'ISR', 'acks=all', 'KRaft'],
      },
      {
        id: 'kafka-4',
        number: 4,
        title: 'Stream Processing: Apache Flink vs Apache Spark',
        summary: 'Comparing true streaming engines with micro-batch architectures.',
        keyPoints: [
          'Apache Spark: Unified analytics engine; Spark Streaming uses micro-batching (discretized streams / RDDs) for sub-second latencies.',
          'Apache Flink: Native event-driven streaming engine processing record-by-record with millisecond latencies; first-class support for Event Time, Watermarks, and complex stateful windowing (Sliding, Tumbling, Session).',
          'Storage formats: Apache Parquet (columnar storage with dictionary encoding & snappy compression), Apache Iceberg / Delta Lake (ACID tables on object storage).',
        ],
        tags: ['Apache Spark', 'Apache Flink', 'Parquet', 'Iceberg'],
      },
    ],
  },
};
