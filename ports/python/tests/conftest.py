import json
import os
from pathlib import Path

import pytest

VECTORS = Path(os.environ.get("KASHI_VECTORS", Path(__file__).resolve().parents[3] / "packages/persian/test/vectors.json"))


@pytest.fixture(scope="session")
def vectors():
    return json.loads(VECTORS.read_text(encoding="utf-8"))
