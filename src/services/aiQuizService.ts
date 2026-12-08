import { GoogleGenAI, Type } from '@google/genai';
import { auth } from '../firebase';
import { QuizQuestion } from '../types';

const PERSONAL_KEY_STORAGE = 'campus3d_user_gemini_key';

export function getStoredUserApiKey(): string {
  try {
    return localStorage.getItem(PERSONAL_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setStoredUserApiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(PERSONAL_KEY_STORAGE, key.trim());
    } else {
      localStorage.removeItem(PERSONAL_KEY_STORAGE);
    }
  } catch (err) {
    console.error('Unable to update stored Gemini API key:', err);
  }
}

// Fallback high-quality curated question bank per topic
const CURATED_QUESTIONS: Record<string, QuizQuestion[]> = {
  default: [
    {
      id: 'cq_def_1',
      question: 'What is the primary advantage of active recall over passive re-reading in study sessions?',
      options: [
        'It requires less cognitive effort and saves time',
        'It strengthens neural pathways and memory consolidation through retrieval practice',
        'It eliminates the need for spaced repetition schedules',
        'It increases temporary working memory capacity permanently',
      ],
      correctIndex: 1,
      explanation:
        'Cognitive science shows that forcing the brain to retrieve information strengthens synaptic connections far more than passively reviewing notes.',
    },
    {
      id: 'cq_def_2',
      question: 'In distributed systems, why is consistent hashing preferred over modulo hashing when nodes join or leave?',
      options: [
        'It eliminates the need for network sockets',
        'It minimizes the number of keys that must be remapped across nodes',
        'It guarantees strict serializability without coordination',
        'It compresses keys automatically using Huffman coding',
      ],
      correctIndex: 1,
      explanation:
        'Consistent hashing maps both nodes and keys onto a ring so adding or removing a node only moves ~K/N keys rather than rehashing everything.',
    },
    {
      id: 'cq_def_3',
      question: 'What does a Write-Ahead Log (WAL) guarantee in ACID database engines?',
      options: [
        'Zero disk I/O during reads',
        'Durability and atomicity by persisting log records before modifying data pages',
        'Automatic horizontal sharding across regions',
        'Elimination of B+ Tree index lookups',
      ],
      correctIndex: 1,
      explanation:
        'Writing changes sequentially to the WAL before flushing dirty pages ensures committed transactions survive crashes and uncommitted ones can roll back.',
    },
    {
      id: 'cq_def_4',
      question: 'Why does TLS 1.3 achieve faster connection setup than TLS 1.2?',
      options: [
        'It removes public-key cryptography completely',
        'It completes the cryptographic key exchange in 1-RTT instead of 2-RTT',
        'It runs exclusively over ICMP packets',
        'It disables certificate verification by default',
      ],
      correctIndex: 1,
      explanation:
        'TLS 1.3 sends key shares in the initial ClientHello, cutting the handshake down to 1 round-trip time (1-RTT) and supporting 0-RTT resumption.',
    },
  ],
  database: [
    {
      id: 'cq_db_1',
      question: 'Why do LSM (Log-Structured Merge) Trees typically achieve higher write throughput than standard B+ Trees on SSDs?',
      options: [
        'They bypass disk storage completely',
        'Writes are sequentially appended to a MemTable and WAL rather than performing random in-place page writes',
        'They do not require write-ahead logs',
        'They store data in uncompressed plain text',
      ],
      correctIndex: 1,
      explanation:
        'B+ Trees perform random in-place overwrites across disk pages, while LSM trees turn writes into sequential appends in memory and immutable SSTables.',
    },
    {
      id: 'cq_db_2',
      question: 'What probabilistic data structure is commonly embedded in LSM SSTables to avoid unnecessary disk reads for missing keys?',
      options: ['Red-Black Tree', 'Bloom Filter', 'Skip List', 'Merkle DAG'],
      correctIndex: 1,
      explanation:
        'Bloom filters provide rapid O(1) checks that definitively indicate when a key does NOT exist in an SSTable, skipping disk seeks.',
    },
    {
      id: 'cq_db_3',
      question: 'How does Multi-Version Concurrency Control (MVCC) let readers and writers operate concurrently without blocking each other?',
      options: [
        'By locking the entire database table on every SELECT',
        'By maintaining versioned row snapshots tagged with transaction IDs',
        'By disabling isolation guarantees',
        'By executing all queries on a single CPU thread',
      ],
      correctIndex: 1,
      explanation:
        'MVCC gives each transaction a consistent snapshot of committed row versions, allowing non-blocking reads alongside concurrent writes.',
    },
    {
      id: 'cq_db_4',
      question: 'In a relational schema, what does Referential Integrity enforce?',
      options: [
        'Every column must be indexed with a hash table',
        'Every non-null foreign key value must match an existing primary key in the referenced table',
        'Tables cannot have more than three columns',
        'Queries must always use INNER JOIN',
      ],
      correctIndex: 1,
      explanation:
        'Referential integrity prevents orphaned child records by ensuring foreign keys point to valid rows in the parent relation.',
    },
  ],
  networking: [
    {
      id: 'cq_net_1',
      question: 'What are the exact three steps of the TCP connection establishment handshake?',
      options: [
        'GET -> 200 OK -> FIN',
        'SYN -> SYN-ACK -> ACK',
        'DISCOVER -> OFFER -> REQUEST',
        'HELLO -> CHALLENGE -> VERIFY',
      ],
      correctIndex: 1,
      explanation:
        'TCP establishes reliable bidirectional sequence numbers via the 3-way SYN, SYN-ACK, ACK handshake.',
    },
    {
      id: 'cq_net_2',
      question: 'In CIDR notation, how many usable host IPv4 addresses are available in a /26 subnet?',
      options: ['30', '62', '126', '254'],
      correctIndex: 1,
      explanation:
        'A /26 subnet leaves 6 host bits (2^6 = 64 addresses), minus 2 reserved for network and broadcast addresses = 62 usable hosts.',
    },
    {
      id: 'cq_net_3',
      question: 'Why does HTTP/3 run over QUIC (UDP) instead of TCP?',
      options: [
        'UDP automatically encrypts payloads without TLS',
        'QUIC eliminates TCP head-of-line blocking across multiplexed streams',
        'TCP does not support port 443',
        'QUIC disables packet loss recovery',
      ],
      correctIndex: 1,
      explanation:
        'In HTTP/2 over TCP, a single lost packet stalls all multiplexed streams; QUIC multiplexes independent streams over UDP so loss only pauses the affected stream.',
    },
    {
      id: 'cq_net_4',
      question: 'Which protocol maps an IPv4 address to a local Ethernet MAC address on a LAN?',
      options: ['DNS', 'ARP', 'BGP', 'OSPF'],
      correctIndex: 1,
      explanation:
        'Address Resolution Protocol (ARP) broadcasts on the local link to resolve a layer-3 IPv4 address to its layer-2 MAC hardware address.',
    },
  ],
  sysdesign: [
    {
      id: 'cq_sd_1',
      question: 'In Raft consensus, how are split votes during leader election resolved?',
      options: [
        'A human operator picks the leader manually',
        'Randomized election timeouts cause nodes to retry at staggered intervals',
        'All nodes revert to Paxos Phase 0',
        'The node with the lowest IP address always wins without voting',
      ],
      correctIndex: 1,
      explanation:
        'Raft assigns each follower a randomized election timeout so one candidate typically times out first and secures a majority before others start an election.',
    },
    {
      id: 'cq_sd_2',
      question: 'What does a strict quorum condition (W + R > N) guarantee in replicated key-value stores?',
      options: [
        'Zero replication lag across continents',
        'Every read quorum overlaps with at least one node holding the latest write',
        'Automatic schema migrations',
        'Unlimited storage capacity per node',
      ],
      correctIndex: 1,
      explanation:
        'Because W + R > N, the read set and write set must intersect on at least one replica, allowing reads to observe the latest version.',
    },
    {
      id: 'cq_sd_3',
      question: 'Which caching strategy updates the cache synchronously alongside the database write before returning to the caller?',
      options: ['Cache-Aside', 'Write-Through', 'Write-Behind', 'Time-To-Live Eviction'],
      correctIndex: 1,
      explanation:
        'Write-Through writes to both cache and backing store synchronously, keeping cache consistency high at the cost of extra write latency.',
    },
    {
      id: 'cq_sd_4',
      question: 'What is the purpose of a Circuit Breaker in microservice architectures?',
      options: [
        'To encrypt TLS certificates in memory',
        'To fail fast when a downstream service is unhealthy and prevent cascading failures',
        'To shard SQL tables automatically',
        'To compress static CSS bundles',
      ],
      correctIndex: 1,
      explanation:
        'Circuit breakers trip open after repeated downstream failures, shedding load immediately so threads and connection pools do not exhaust upstream services.',
    },
  ],
  kafka: [
    {
      id: 'cq_k_1',
      question: 'What is the purpose of the Transactional Outbox Pattern in microservices?',
      options: [
        'To speed up consumer deserialization in Kafka',
        'To atomically commit database state and publish events without dual-write inconsistency',
        'To compress event payload sizes using Snappy',
        'To replace database indexes with partition offsets',
      ],
      correctIndex: 1,
      explanation:
        'The outbox pattern writes event records inside the same database transaction as the business entity, ensuring events are never lost if the broker is unreachable.',
    },
    {
      id: 'cq_k_2',
      question: 'Within an individual Apache Kafka topic partition, what ordering guarantee is provided?',
      options: [
        'Total global ordering across all partitions',
        'Strict FIFO ordering of messages strictly within that partition',
        'No ordering guarantees without a coordinator',
        'Ordered only when using SSL encryption',
      ],
      correctIndex: 1,
      explanation:
        'Kafka guarantees strict FIFO sequential ordering within a single partition, tracked by monotonically increasing offsets.',
    },
    {
      id: 'cq_k_3',
      question: 'Why does Apache Parquet achieve high analytical query performance compared to row-oriented CSV/JSON?',
      options: [
        'It stores each row as an unindexed JSON string',
        'Columnar layout allows projection pushdown and type-specific compression per column',
        'It requires no disk storage',
        'It skips schema definitions completely',
      ],
      correctIndex: 1,
      explanation:
        'Columnar storage lets query engines read only the referenced columns and apply run-length/dictionary encoding to homogenous column values.',
    },
    {
      id: 'cq_k_4',
      question: 'In Apache Flink, what role do Watermarks play in event-time stream processing?',
      options: [
        'They authenticate Kafka brokers',
        'They track progress of event time to trigger window computations despite out-of-order arrivals',
        'They delete old consumer groups',
        'They convert SQL queries into Python bytecode',
      ],
      correctIndex: 1,
      explanation:
        'Watermarks assert that no events with an earlier timestamp are expected, allowing streaming windows to emit accurate results on late/out-of-order data.',
    },
  ],
};

function getTopicKey(topic: string, title?: string): string {
  const combined = `${topic} ${title || ''}`.toLowerCase();
  if (combined.includes('network') || combined.includes('tcp') || combined.includes('osi') || combined.includes('tls')) {
    return 'networking';
  }
  if (combined.includes('system design') || combined.includes('raft') || combined.includes('distributed') || combined.includes('consensus')) {
    return 'sysdesign';
  }
  if (combined.includes('big data') || combined.includes('kafka') || combined.includes('flink') || combined.includes('spark') || combined.includes('parquet')) {
    return 'kafka';
  }
  if (combined.includes('dbms') || combined.includes('database') || combined.includes('acid') || combined.includes('lsm') || combined.includes('sql')) {
    return 'database';
  }
  return 'default';
}

function validateQuizArray(raw: unknown): QuizQuestion[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const out: QuizQuestion[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as any;
    if (!item || typeof item !== 'object') return null;
    if (typeof item.question !== 'string' || !item.question.trim()) return null;
    if (!Array.isArray(item.options) || item.options.length !== 4) return null;
    if (item.options.some((o: unknown) => typeof o !== 'string' || !o.trim())) return null;
    const idx = Number(item.correctIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) return null;
    if (typeof item.explanation !== 'string' || !item.explanation.trim()) return null;
    out.push({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `q_${Date.now()}_${i}`,
      question: item.question.trim(),
      options: item.options.map((o: string) => o.trim()),
      correctIndex: idx,
      explanation: item.explanation.trim(),
    });
  }
  return out;
}

export interface QuizGenerationResult {
  questions: QuizQuestion[];
  source: 'personal_key' | 'server_proxy' | 'curated_fallback';
  notice?: string;
}

export async function generateAIQuizWithMeta(params: {
  topic: string;
  contentText?: string;
  questionCount?: number;
}): Promise<QuizGenerationResult> {
  const { topic, contentText, questionCount = 4 } = params;
  const safeTopic = topic.trim().slice(0, 200);
  const safeContent = contentText ? contentText.trim().slice(0, 4000) : '';
  const safeCount = Math.min(8, Math.max(1, questionCount));
  const personalKey = getStoredUserApiKey();

  // Mode 1: Optional Bring-Your-Own Gemini key (browser-only, skips server limit)
  if (personalKey) {
    try {
      const ai = new GoogleGenAI({ apiKey: personalKey });
      const prompt = `You are an interactive AI instructor.
Create ${safeCount} multiple-choice quiz questions based on the topic and material below.

Topic: ${safeTopic}
Study Material:
"""
${safeContent || safeTopic}
"""

Requirements:
- Questions must test conceptual understanding.
- Exactly 4 answer options per question.
- Exactly one correct answer (correctIndex 0-3).
- Concise explanation for the correct answer.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
              },
              required: ['question', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
      });

      const parsed = JSON.parse((response.text || '[]').trim());
      const validated = validateQuizArray(parsed);
      if (validated) {
        return {
          questions: validated.slice(0, safeCount),
          source: 'personal_key',
        };
      }
    } catch (clientErr) {
      console.warn('Direct browser Gemini call failed, trying server proxy:', clientErr);
    }
  }

  // Mode 2: Authenticated Express Gemini proxy (enforces ID token + 10/day Firestore limit)
  let fallbackNotice: string | undefined;
  try {
    const idToken = await auth.currentUser?.getIdToken();
    if (idToken) {
      const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '';
      const res = await fetch(`${apiBase}/api/generate-quiz`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          topic: safeTopic,
          contentText: safeContent,
          questionCount: safeCount,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const validated = validateQuizArray(data?.questions);
        if (validated) {
          return {
            questions: validated.slice(0, safeCount),
            source: 'server_proxy',
            notice:
              data?.quota?.remaining !== undefined
                ? `AI Quiz generated (${data.quota.remaining}/${data.quota.limit} daily server quizzes left)`
                : undefined,
          };
        }
      } else {
        const errJson = await res.json().catch(() => ({}));
        fallbackNotice = errJson?.error || `AI proxy returned ${res.status}; using curated questions.`;
      }
    } else {
      fallbackNotice = 'Sign in for personalized AI quizzes; showing curated questions.';
    }
  } catch (srvErr) {
    console.warn('Server quiz route unreachable, using curated fallback:', srvErr);
    fallbackNotice = 'AI service unavailable; using curated topic questions.';
  }

  // Mode 3: Curated topic fallback questions
  const topicKey = getTopicKey(safeTopic, safeContent);
  const pool = CURATED_QUESTIONS[topicKey] || CURATED_QUESTIONS.default;
  return {
    questions: pool.slice(0, safeCount),
    source: 'curated_fallback',
    notice: fallbackNotice,
  };
}

export async function generateAIQuiz(params: {
  topic: string;
  contentText?: string;
  questionCount?: number;
}): Promise<QuizQuestion[]> {
  const result = await generateAIQuizWithMeta(params);
  return result.questions;
}
