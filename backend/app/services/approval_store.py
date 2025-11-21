from __future__ import annotations

import asyncio
import json
from pathlib import Path
from typing import Dict


class ApprovalStore:
    """
    Minimal JSON-file-backed store for review approval decisions.
    """

    def __init__(self, storage_path: Path):
        self._path = storage_path
        self._lock = asyncio.Lock()
        self._path.parent.mkdir(parents=True, exist_ok=True)
        if not self._path.exists():
            self._path.write_text("{}", encoding="utf-8")

    async def list(self) -> Dict[str, bool]:
        async with self._lock:
            return self._read()

    async def set(self, review_id: str, approved: bool) -> Dict[str, bool]:
        async with self._lock:
            data = self._read()
            data[review_id] = approved
            self._write(data)
            return data

    def _read(self) -> Dict[str, bool]:
        raw = self._path.read_text(encoding="utf-8") or "{}"
        return json.loads(raw)

    def _write(self, data: Dict[str, bool]) -> None:
        self._path.write_text(json.dumps(data, indent=2), encoding="utf-8")


