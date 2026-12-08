import { Track } from '../types';

export const INITIAL_TRACKS: Track[] = [
  {
    id: 'track-dbms',
    title: 'DBMS & SQL Internals',
    description:
      'Master 3-schema architecture, relational keys, normalization, ACID transactions, MVCC, and B+ Tree indexing.',
    subjectTag: 'Database Systems',
    lessonIds: ['post-dbms-1', 'post-dbms-2', 'post-dbms-3'],
    isOfficial: true,
    createdBy: 'system',
    quizTopic: 'Database Management Systems, ACID, Normalization, B+ Trees, and MVCC',
    icon: 'Database',
    color: '#00D2B4',
    createdAt: '2026-09-10T00:00:00Z',
  },
  {
    id: 'track-networking',
    title: 'Computer Networking & Protocols',
    description:
      'Learn the OSI 7-layer stack, TCP vs UDP, 3-way handshake, CIDR subnetting, DNS, HTTP/3 QUIC, and TLS 1.3.',
    subjectTag: 'Computer Networks',
    lessonIds: ['post-net-1', 'post-net-2', 'post-net-3'],
    isOfficial: true,
    createdBy: 'system',
    quizTopic: 'Computer Networking, OSI Model, TCP/IP, CIDR Subnetting, DNS, and TLS 1.3',
    icon: 'Globe',
    color: '#38BDF8',
    createdAt: '2026-09-10T00:00:00Z',
  },
  {
    id: 'track-sysdesign',
    title: 'System Design & Distributed Architecture',
    description:
      'Explore QPS back-of-the-envelope math, CAP & PACELC tradeoffs, consistent hashing, sharding, and caching patterns.',
    subjectTag: 'System Design',
    lessonIds: ['post-sys-1', 'post-sys-2', 'post-sys-3'],
    isOfficial: true,
    createdBy: 'system',
    quizTopic: 'System Design, CAP Theorem, Sharding, Consistent Hashing, and Caching',
    icon: 'Cpu',
    color: '#A78BFA',
    createdAt: '2026-09-10T00:00:00Z',
  },
  {
    id: 'track-bigdata',
    title: 'Big Data & Apache Kafka Streaming',
    description:
      'Understand the 5 Vs, Lambda vs Kappa architectures, Kafka partitions & KRaft, Spark vs Flink, and Parquet/Iceberg.',
    subjectTag: 'Big Data',
    lessonIds: ['post-bigdata-1', 'post-bigdata-2', 'post-bigdata-3'],
    isOfficial: true,
    createdBy: 'system',
    quizTopic: 'Big Data, Apache Kafka, Partitions, Spark, Flink, and Parquet',
    icon: 'Sparkles',
    color: '#F59E0B',
    createdAt: '2026-09-10T00:00:00Z',
  },
];
