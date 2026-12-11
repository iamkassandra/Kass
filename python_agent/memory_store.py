"""Persistent SQLite + Semantic Vector Memory Store for the Custom Python Agent."""
from __future__ import annotations

import json
import math
import os
import re
import sqlite3
import time
import uuid
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional


def resolve_data_dir(base_dir: Optional[str] = None) -> Path:
    root = Path(base_dir or os.getcwd()).resolve()
    data_dir = (root / "data").resolve()
    try:
        data_dir.mkdir(parents=True, exist_ok=True)
        return data_dir
    except OSError:
        fallback = Path("/tmp/kommandra_data").resolve()
        fallback.mkdir(parents=True, exist_ok=True)
        return fallback


def _utc_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _tokenize_with_trigrams(text: str) -> Counter:
    norm = re.sub(r"[^a-z0-9\s]", " ", text.lower())
    words = [w for w in norm.split() if len(w) >= 2]
    vec: Counter = Counter()
    for w in words:
        vec[f"w:{w}"] += 2.0
    compact = re.sub(r"\s+", " ", norm).strip()
    if len(compact) >= 3:
        for i in range(len(compact) - 2):
            tri = compact[i : i + 3]
            if tri.strip():
                vec[f"c:{tri}"] += 1.0
    return vec


def _cosine_similarity(a: Counter, b: Counter) -> float:
    if not a or not b:
        return 0.0
    dot = 0.0
    for k, va in a.items():
        vb = b.get(k)
        if vb:
            dot += va * vb
    if dot <= 0.0:
        return 0.0
    na = math.sqrt(sum(v * v for v in a.values()))
    nb = math.sqrt(sum(v * v for v in b.values()))
    if na <= 0.0 or nb <= 0.0:
        return 0.0
    return dot / (na * nb)


class PersistentMemoryStore:
    def __init__(self, db_path: Optional[Path] = None, base_dir: Optional[str] = None):
        data_dir = resolve_data_dir(base_dir)
        self.db_path = (db_path or (data_dir / "agent_memory.db")).resolve()
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.db_path), timeout=10.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.execute("PRAGMA synchronous=NORMAL;")
        return conn

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS episodic_memories (
                    id TEXT PRIMARY KEY,
                    session_id TEXT NOT NULL,
                    agent_name TEXT NOT NULL,
                    agent_role TEXT NOT NULL,
                    role TEXT NOT NULL,
                    content TEXT NOT NULL,
                    model_used TEXT NOT NULL,
                    metadata_json TEXT NOT NULL DEFAULT '{}',
                    created_at TEXT NOT NULL
                );

                CREATE INDEX IF NOT EXISTS idx_episodic_agent_time
                ON episodic_memories (agent_name, created_at DESC);

                CREATE TABLE IF NOT EXISTS semantic_memories (
                    id TEXT PRIMARY KEY,
                    memory_type TEXT NOT NULL,
                    agent_scope TEXT NOT NULL,
                    title TEXT NOT NULL,
                    content TEXT NOT NULL,
                    keywords TEXT NOT NULL DEFAULT '',
                    importance REAL NOT NULL DEFAULT 0.7,
                    pinned INTEGER NOT NULL DEFAULT 0,
                    recall_count INTEGER NOT NULL DEFAULT 0,
                    last_recalled_at TEXT,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE INDEX IF NOT EXISTS idx_semantic_updated
                ON semantic_memories (pinned DESC, importance DESC, updated_at DESC);

                CREATE TABLE IF NOT EXISTS agent_kv_state (
                    key TEXT PRIMARY KEY,
                    value_json TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                """
            )
            self._seed_initial_memories(conn)

    def _seed_initial_memories(self, conn: sqlite3.Connection) -> None:
        row = conn.execute("SELECT COUNT(*) AS cnt FROM semantic_memories").fetchone()
        if row and row["cnt"] > 0:
            return
        now = _utc_iso()
        seeds = [
            (
                "mem-core-01",
                "rule",
                "global",
                "Local Python GGUF Architecture",
                "All agent reasoning, memory recall, planning, and revenue workflows run locally via the Python autonomous agent runtime and persistent SQLite + GGUF storage with zero cloud LLM calls.",
                "python gguf local persistent memory autonomous architecture",
                0.95,
                1,
            ),
            (
                "mem-core-02",
                "preference",
                "global",
                "Owner Target & Workspace Continuity",
                "Primary owner export recipient is theaucklandassistant@gmail.com. Maintain truthful operational metrics, never fabricate URLs or unverified Stripe revenue links.",
                "owner email export recipient stripe accuracy",
                0.9,
                1,
            ),
            (
                "mem-core-03",
                "goal",
                "executive",
                "Profit Operations Mandate",
                "Prioritize high-margin B2B SaaS retainers, fast Stripe checkout readiness, scrap backlog recycling, and clear 33-day 12-hour profit modeling.",
                "profit revenue stripe retainer b2b saas forecast",
                0.88,
                1,
            ),
        ]
        for mid, mtype, scope, title, content, kw, imp, pinned in seeds:
            conn.execute(
                """
                INSERT INTO semantic_memories
                (id, memory_type, agent_scope, title, content, keywords, importance, pinned, recall_count, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
                """,
                (mid, mtype, scope, title, content, kw, imp, pinned, now, now),
            )

    def get_kv(self, key: str, default: Any = None) -> Any:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT value_json FROM agent_kv_state WHERE key = ?",
                (str(key),),
            ).fetchone()
            if not row:
                return default
            try:
                return json.loads(row["value_json"])
            except Exception:
                return default

    def set_kv(self, key: str, value: Any) -> None:
        now = _utc_iso()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO agent_kv_state (key, value_json, updated_at)
                VALUES (?, ?, ?)
                ON CONFLICT(key) DO UPDATE SET
                  value_json = excluded.value_json,
                  updated_at = excluded.updated_at
                """,
                (str(key), json.dumps(value), now),
            )

    def add_episode(
        self,
        *,
        session_id: str,
        agent_name: str,
        agent_role: str,
        role: str,
        content: str,
        model_used: str,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> str:
        eid = f"ep-{int(time.time() * 1000)}-{uuid.uuid4().hex[:6]}"
        now = _utc_iso()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO episodic_memories
                (id, session_id, agent_name, agent_role, role, content, model_used, metadata_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    eid,
                    session_id[:120],
                    agent_name[:120],
                    agent_role[:64],
                    role[:32],
                    content[:24000],
                    model_used[:128],
                    json.dumps(metadata or {}),
                    now,
                ),
            )
        return eid

    def get_recent_episodes(
        self, agent_name: Optional[str] = None, limit: int = 10
    ) -> List[Dict[str, Any]]:
        safe_limit = max(1, min(100, int(limit)))
        with self._connect() as conn:
            if agent_name:
                rows = conn.execute(
                    """
                    SELECT id, session_id, agent_name, agent_role, role, content, model_used, created_at
                    FROM episodic_memories
                    WHERE agent_name = ?
                    ORDER BY created_at DESC
                    LIMIT ?
                    """,
                    (agent_name, safe_limit),
                ).fetchall()
            else:
                rows = conn.execute(
                    """
                    SELECT id, session_id, agent_name, agent_role, role, content, model_used, created_at
                    FROM episodic_memories
                    ORDER BY created_at DESC
                    LIMIT ?
                    """,
                    (safe_limit,),
                ).fetchall()
        return [dict(r) for r in reversed(rows)]

    def add_semantic_memory(
        self,
        *,
        title: str,
        content: str,
        memory_type: str = "insight",
        agent_scope: str = "global",
        keywords: str = "",
        importance: float = 0.75,
        pinned: bool = False,
    ) -> Dict[str, Any]:
        clean_title = str(title or "").strip()[:160] or "Agent Observation"
        clean_content = str(content or "").strip()[:4000]
        if not clean_content:
            raise ValueError("Memory content cannot be empty")
        allowed_types = {"fact", "preference", "goal", "decision", "insight", "rule"}
        clean_type = memory_type if memory_type in allowed_types else "insight"
        clean_scope = str(agent_scope or "global").strip()[:80] or "global"
        clean_imp = max(0.1, min(1.0, float(importance)))
        auto_kw = keywords.strip() or " ".join(
            sorted(set(re.findall(r"[a-z0-9]{3,}", f"{clean_title} {clean_content}".lower())))[:18]
        )

        now = _utc_iso()
        with self._connect() as conn:
            # Reinforce existing memory if title & scope match closely
            existing = conn.execute(
                "SELECT id, importance, recall_count FROM semantic_memories WHERE lower(title) = lower(?) AND agent_scope = ?",
                (clean_title, clean_scope),
            ).fetchone()
            if existing:
                new_imp = min(1.0, max(float(existing["importance"]), clean_imp) + 0.03)
                conn.execute(
                    """
                    UPDATE semantic_memories
                    SET content = ?, memory_type = ?, keywords = ?, importance = ?,
                        pinned = MAX(pinned, ?), updated_at = ?
                    WHERE id = ?
                    """,
                    (clean_content, clean_type, auto_kw, new_imp, 1 if pinned else 0, now, existing["id"]),
                )
                row = conn.execute(
                    "SELECT * FROM semantic_memories WHERE id = ?", (existing["id"],)
                ).fetchone()
                return dict(row)

            mid = f"mem-{int(time.time() * 1000)}-{uuid.uuid4().hex[:6]}"
            conn.execute(
                """
                INSERT INTO semantic_memories
                (id, memory_type, agent_scope, title, content, keywords, importance, pinned, recall_count, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
                """,
                (
                    mid,
                    clean_type,
                    clean_scope,
                    clean_title,
                    clean_content,
                    auto_kw,
                    clean_imp,
                    1 if pinned else 0,
                    now,
                    now,
                ),
            )
            row = conn.execute("SELECT * FROM semantic_memories WHERE id = ?", (mid,)).fetchone()
            return dict(row)

    def recall_memories(
        self, query: str, agent_name: Optional[str] = None, limit: int = 5
    ) -> List[Dict[str, Any]]:
        safe_limit = max(1, min(20, int(limit)))
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM semantic_memories ORDER BY pinned DESC, updated_at DESC LIMIT 400"
            ).fetchall()

        q_vec = _tokenize_with_trigrams(query or "")
        scored = []
        now = _utc_iso()

        for row in rows:
            item = dict(row)
            doc_text = f"{item['title']} {item['content']} {item['keywords']} {item['agent_scope']}"
            d_vec = _tokenize_with_trigrams(doc_text)
            sim = _cosine_similarity(q_vec, d_vec) if q_vec else 0.0
            scope_boost = 0.12 if agent_name and item["agent_scope"].lower() == agent_name.lower() else 0.0
            pinned_boost = 0.14 if item["pinned"] else 0.0
            imp_boost = float(item["importance"]) * 0.2
            score = round(sim * 0.75 + imp_boost + scope_boost + pinned_boost, 4)

            if sim > 0.04 or item["pinned"] or not query.strip():
                item["relevanceScore"] = score
                scored.append(item)

        scored.sort(key=lambda x: (x["relevanceScore"], x["importance"]), reverse=True)
        top = scored[:safe_limit]

        if top:
            with self._connect() as conn:
                for m in top:
                    conn.execute(
                        "UPDATE semantic_memories SET recall_count = recall_count + 1, last_recalled_at = ? WHERE id = ?",
                        (now, m["id"]),
                    )
        return top

    def list_memories(self, search: str = "", limit: int = 60) -> List[Dict[str, Any]]:
        safe_limit = max(1, min(200, int(limit)))
        q = search.strip()
        with self._connect() as conn:
            if q:
                like = f"%{q}%"
                rows = conn.execute(
                    """
                    SELECT * FROM semantic_memories
                    WHERE title LIKE ? OR content LIKE ? OR keywords LIKE ? OR agent_scope LIKE ?
                    ORDER BY pinned DESC, importance DESC, updated_at DESC
                    LIMIT ?
                    """,
                    (like, like, like, like, safe_limit),
                ).fetchall()
            else:
                rows = conn.execute(
                    """
                    SELECT * FROM semantic_memories
                    ORDER BY pinned DESC, importance DESC, updated_at DESC
                    LIMIT ?
                    """,
                    (safe_limit,),
                ).fetchall()
        return [dict(r) for r in rows]

    def delete_memory(self, memory_id: str) -> bool:
        with self._connect() as conn:
            cur = conn.execute("DELETE FROM semantic_memories WHERE id = ?", (str(memory_id),))
            return cur.rowcount > 0

    def clear_episodes(self) -> int:
        with self._connect() as conn:
            cur = conn.execute("DELETE FROM episodic_memories")
            return cur.rowcount

    def extract_and_store_from_interaction(
        self, agent_name: str, user_message: str, assistant_reply: str
    ) -> Optional[Dict[str, Any]]:
        text = user_message.strip()
        if len(text) < 12:
            return None

        lower = text.lower()
        memory_type = "insight"
        importance = 0.68
        pinned = False

        if any(p in lower for p in ("remember", "always", "never", "prefer", "my email", "our goal", "priority")):
            memory_type = "preference" if "prefer" in lower or "always" in lower or "never" in lower else "goal"
            importance = 0.86
            pinned = "remember" in lower or "always" in lower

        elif any(p in lower for p in ("price", "stripe", "budget", "target", "niche", "empire", "project")):
            memory_type = "fact"
            importance = 0.78

        summary_title = text[:72] + ("..." if len(text) > 72 else "")
        summary_body = f"Directive to {agent_name}: {text[:320]} | Outcome: {assistant_reply.strip()[:260]}"
        return self.add_semantic_memory(
            title=summary_title,
            content=summary_body,
            memory_type=memory_type,
            agent_scope=agent_name or "global",
            importance=importance,
            pinned=pinned,
        )

    def get_stats(self) -> Dict[str, Any]:
        with self._connect() as conn:
            ep_cnt = conn.execute("SELECT COUNT(*) AS c FROM episodic_memories").fetchone()["c"]
            sem_cnt = conn.execute("SELECT COUNT(*) AS c FROM semantic_memories").fetchone()["c"]
            pinned_cnt = conn.execute("SELECT COUNT(*) AS c FROM semantic_memories WHERE pinned = 1").fetchone()["c"]
        db_size = self.db_path.stat().st_size if self.db_path.exists() else 0
        return {
            "dbPath": str(self.db_path),
            "dbSizeBytes": db_size,
            "dbSizeKB": round(db_size / 1024, 2),
            "episodicCount": ep_cnt,
            "semanticCount": sem_cnt,
            "pinnedCount": pinned_cnt,
        }
