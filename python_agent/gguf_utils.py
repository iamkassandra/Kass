"""GGUF v2/v3 binary file parser, validator, and local runtime detector."""
from __future__ import annotations

import hashlib
import os
import shutil
import struct
from pathlib import Path
from typing import Any, BinaryIO, Dict, List, Optional

GGUF_MAGIC = b"GGUF"

# GGUF Metadata Value Types (per ggml specification)
GGUF_TYPE_UINT8 = 0
GGUF_TYPE_INT8 = 1
GGUF_TYPE_UINT16 = 2
GGUF_TYPE_INT16 = 3
GGUF_TYPE_UINT32 = 4
GGUF_TYPE_INT32 = 5
GGUF_TYPE_FLOAT32 = 6
GGUF_TYPE_BOOL = 7
GGUF_TYPE_STRING = 8
GGUF_TYPE_ARRAY = 9
GGUF_TYPE_UINT64 = 10
GGUF_TYPE_INT64 = 11
GGUF_TYPE_FLOAT64 = 12


def resolve_models_dir(base_dir: Optional[str] = None) -> Path:
    root = Path(base_dir or os.getcwd()).resolve()
    models_dir = (root / "models").resolve()
    models_dir.mkdir(parents=True, exist_ok=True)
    return models_dir


def resolve_safe_model_path(filename: str, models_dir: Path) -> Path:
    clean_name = os.path.basename(str(filename or "").strip())
    if not clean_name or not clean_name.lower().endswith(".gguf"):
        raise ValueError("Model filename must end with .gguf")
    candidate = (models_dir / clean_name).resolve()
    if not str(candidate).startswith(str(models_dir) + os.sep):
        raise ValueError("Invalid model path outside models directory")
    return candidate


def _read_u32(f: BinaryIO) -> int:
    data = f.read(4)
    if len(data) < 4:
        raise EOFError("Unexpected EOF reading uint32")
    return struct.unpack("<I", data)[0]


def _read_u64(f: BinaryIO) -> int:
    data = f.read(8)
    if len(data) < 8:
        raise EOFError("Unexpected EOF reading uint64")
    return struct.unpack("<Q", data)[0]


def _read_string(f: BinaryIO) -> str:
    length = _read_u64(f)
    if length > 16 * 1024 * 1024:
        raise ValueError(f"GGUF string length too large: {length}")
    raw = f.read(length)
    if len(raw) < length:
        raise EOFError("Unexpected EOF reading GGUF string")
    return raw.decode("utf-8", errors="replace")


def _skip_or_read_value(f: BinaryIO, value_type: int, depth: int = 0) -> Any:
    if depth > 4:
        raise ValueError("GGUF nested array depth exceeded")
    if value_type == GGUF_TYPE_UINT8:
        return struct.unpack("<B", f.read(1))[0]
    if value_type == GGUF_TYPE_INT8:
        return struct.unpack("<b", f.read(1))[0]
    if value_type == GGUF_TYPE_UINT16:
        return struct.unpack("<H", f.read(2))[0]
    if value_type == GGUF_TYPE_INT16:
        return struct.unpack("<h", f.read(2))[0]
    if value_type == GGUF_TYPE_UINT32:
        return struct.unpack("<I", f.read(4))[0]
    if value_type == GGUF_TYPE_INT32:
        return struct.unpack("<i", f.read(4))[0]
    if value_type == GGUF_TYPE_FLOAT32:
        return round(struct.unpack("<f", f.read(4))[0], 6)
    if value_type == GGUF_TYPE_BOOL:
        return bool(struct.unpack("<B", f.read(1))[0])
    if value_type == GGUF_TYPE_STRING:
        return _read_string(f)
    if value_type == GGUF_TYPE_UINT64:
        return struct.unpack("<Q", f.read(8))[0]
    if value_type == GGUF_TYPE_INT64:
        return struct.unpack("<q", f.read(8))[0]
    if value_type == GGUF_TYPE_FLOAT64:
        return round(struct.unpack("<d", f.read(8))[0], 6)
    if value_type == GGUF_TYPE_ARRAY:
        elem_type = _read_u32(f)
        count = _read_u64(f)
        # Do not materialize giant vocabulary arrays in memory unless small
        if count > 64:
            fixed_sizes = {
                GGUF_TYPE_UINT8: 1,
                GGUF_TYPE_INT8: 1,
                GGUF_TYPE_BOOL: 1,
                GGUF_TYPE_UINT16: 2,
                GGUF_TYPE_INT16: 2,
                GGUF_TYPE_UINT32: 4,
                GGUF_TYPE_INT32: 4,
                GGUF_TYPE_FLOAT32: 4,
                GGUF_TYPE_UINT64: 8,
                GGUF_TYPE_INT64: 8,
                GGUF_TYPE_FLOAT64: 8,
            }
            if elem_type in fixed_sizes:
                f.seek(count * fixed_sizes[elem_type], os.SEEK_CUR)
                return f"<array[{count}]>"
            if elem_type == GGUF_TYPE_STRING:
                for _ in range(count):
                    slen = _read_u64(f)
                    if slen > 16 * 1024 * 1024:
                        raise ValueError("GGUF array string element too large")
                    f.seek(slen, os.SEEK_CUR)
                return f"<string_array[{count}]>"
            for _ in range(count):
                _skip_or_read_value(f, elem_type, depth + 1)
            return f"<array[{count}]>"
        return [_skip_or_read_value(f, elem_type, depth + 1) for _ in range(count)]
    raise ValueError(f"Unsupported GGUF metadata type id: {value_type}")


def inspect_gguf_file(path: Path) -> Dict[str, Any]:
    stat = path.stat()
    size_bytes = stat.st_size

    hasher = hashlib.sha256()
    with path.open("rb") as hf:
        hasher.update(hf.read(min(size_bytes, 1024 * 1024)))
    sha256_prefix = hasher.hexdigest()[:16]

    info: Dict[str, Any] = {
        "filename": path.name,
        "path": str(path),
        "sizeBytes": size_bytes,
        "sizeMB": round(size_bytes / (1024 * 1024), 3),
        "sha256Prefix": sha256_prefix,
        "valid": False,
        "version": None,
        "tensorCount": 0,
        "kvCount": 0,
        "architecture": "unknown",
        "modelName": path.stem,
        "contextLength": None,
        "isStarterArtifact": False,
        "metadata": {},
        "error": None,
    }

    try:
        with path.open("rb") as f:
            magic = f.read(4)
            if magic != GGUF_MAGIC:
                info["error"] = f"Invalid magic header {magic!r}; expected b'GGUF'"
                return info

            version = _read_u32(f)
            if version not in (1, 2, 3):
                info["error"] = f"Unsupported GGUF version: {version}"
                return info

            tensor_count = _read_u64(f) if version >= 2 else _read_u32(f)
            kv_count = _read_u64(f) if version >= 2 else _read_u32(f)

            info["valid"] = True
            info["version"] = version
            info["tensorCount"] = tensor_count
            info["kvCount"] = kv_count

            meta: Dict[str, Any] = {}
            max_kv = min(kv_count, 256)
            for _ in range(max_kv):
                key = _read_string(f)
                vtype = _read_u32(f)
                val = _skip_or_read_value(f, vtype)
                meta[key] = val

            arch = str(meta.get("general.architecture") or "unknown")
            name = str(meta.get("general.name") or path.stem)
            ctx_len = (
                meta.get(f"{arch}.context_length")
                or meta.get("kommandara.context_length")
                or meta.get("llama.context_length")
            )
            is_starter = bool(
                arch == "kommandara-python-agent" or meta.get("kommandara.starter_artifact")
            )

            info["architecture"] = arch
            info["modelName"] = name
            info["contextLength"] = ctx_len
            info["isStarterArtifact"] = is_starter
            info["metadata"] = meta
    except Exception as exc:
        info["error"] = str(exc)

    return info


def _pack_kv_string(key: str, val: str) -> bytes:
    kb = key.encode("utf-8")
    vb = val.encode("utf-8")
    return (
        struct.pack("<Q", len(kb))
        + kb
        + struct.pack("<I", GGUF_TYPE_STRING)
        + struct.pack("<Q", len(vb))
        + vb
    )


def _pack_kv_u32(key: str, val: int) -> bytes:
    kb = key.encode("utf-8")
    return (
        struct.pack("<Q", len(kb))
        + kb
        + struct.pack("<I", GGUF_TYPE_UINT32)
        + struct.pack("<I", int(val))
    )


def _pack_kv_bool(key: str, val: bool) -> bytes:
    kb = key.encode("utf-8")
    return (
        struct.pack("<Q", len(kb))
        + kb
        + struct.pack("<I", GGUF_TYPE_BOOL)
        + struct.pack("<B", 1 if val else 0)
    )


def create_starter_gguf(dest_path: Path, model_name: str = "KOMMANDRA Python Memory Core") -> Path:
    """Create a valid GGUF v3 binary artifact containing agent runtime metadata."""
    kvs = [
        _pack_kv_string("general.architecture", "kommandara-python-agent"),
        _pack_kv_string("general.name", model_name),
        _pack_kv_string("general.description", "Local Python autonomous agent profile and SQLite vector memory binding"),
        _pack_kv_u32("kommandara.context_length", 8192),
        _pack_kv_string("kommandara.memory.backend", "sqlite3+trigram-cosine"),
        _pack_kv_string("kommandara.python.version", "3.11"),
        _pack_kv_bool("kommandara.starter_artifact", True),
    ]
    header = (
        GGUF_MAGIC
        + struct.pack("<I", 3)       # GGUF v3
        + struct.pack("<Q", 0)       # tensor_count = 0 (runtime profile artifact)
        + struct.pack("<Q", len(kvs))
    )
    payload = header + b"".join(kvs)
    # 32-byte alignment padding per GGUF spec
    rem = len(payload) % 32
    if rem:
        payload += b"\x00" * (32 - rem)

    dest_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = dest_path.with_suffix(".gguf.tmp")
    tmp_path.write_bytes(payload)
    tmp_path.replace(dest_path)
    return dest_path


def list_gguf_models(models_dir: Path) -> List[Dict[str, Any]]:
    models: List[Dict[str, Any]] = []
    if not models_dir.exists():
        return models
    for p in sorted(models_dir.iterdir()):
        if p.is_file() and p.suffix.lower() == ".gguf":
            models.append(inspect_gguf_file(p))
    return models


def detect_local_gguf_runtime() -> Dict[str, Any]:
    """Detect whether llama-cpp-python, llama-cli, or a local llama-server is available."""
    has_llama_cpp = False
    try:
        import llama_cpp  # type: ignore  # noqa: F401
        has_llama_cpp = True
    except Exception:
        has_llama_cpp = False

    llama_bin = (
        os.environ.get("LLAMA_CPP_BIN", "").strip()
        or shutil.which("llama-cli")
        or shutil.which("llama-server")
        or shutil.which("main")
        or ""
    )
    llama_server_url = os.environ.get("LLAMA_SERVER_URL", "").strip()

    return {
        "hasLlamaCppPython": has_llama_cpp,
        "llamaCliBin": llama_bin or None,
        "llamaServerUrl": llama_server_url or None,
    }
