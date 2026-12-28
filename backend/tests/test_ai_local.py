"""Two AI engines: the chosen provider and the model on this machine. Online,
both analyse a finding; offline, the local one answers alone."""
import json

import pytest
import requests

from conftest import AI_KEY, FakeResponse
from app.ai import settings as ai_settings
from app.models import db, AIAnalysis, LocalAnalysis
from test_ai import GOOD_ANALYSIS, finding  # noqa: F401 - fixture

LOCAL_URL = "http://localhost:11434/v1/chat/completions"


def reply(model="m", **changes):
    return FakeResponse(body={"model": model, "choices": [{"message": {"content": json.dumps({**GOOD_ANALYSIS, **changes})}}]})


@pytest.fixture()
def two(client, nim, monkeypatch):
    monkeypatch.setitem(ai_settings.DEFAULTS, "with_local", True)
    return nim


def analyse(client, finding, engine=None, **extra):
    return client.post(f"/api/findings/{finding.id}/analysis", json={"engine": engine, **extra})


def test_both_engines_are_offered_with_an_online_provider(client, two):
    view = client.get("/api/ai/config").json
    assert [(e["id"], e["on_this_machine"]) for e in view["engines"]] == [("main", False), ("local", True)]
    client.put("/api/ai/config", json={"provider": "local"})
    assert [e["id"] for e in client.get("/api/ai/config").json["engines"]] == ["main"]
    client.put("/api/ai/config", json={"provider": "gemini", "with_local": False})
    assert [e["id"] for e in client.get("/api/ai/config").json["engines"]] == ["main"]


def test_each_opinion_is_kept_and_the_online_one_leads(client, finding, two):
    two.responses.extend([reply("llama", likelihood="high", cvss_vector="CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:L/A:N"), reply("cloud")])
    assert analyse(client, finding, "local").json["engine"] == "local"
    db.session.refresh(finding)
    assert finding.ai_cvss_score == 4.3          # the only opinion so far
    assert analyse(client, finding, "main").json["engine"] == "main"
    body = client.get(f"/api/findings/{finding.id}/analysis").json
    assert body["model"] == "cloud" and [o["model"] for o in body["opinions"]] == ["cloud", "llama"]
    db.session.refresh(finding)
    assert finding.ai_cvss_score == 9.8          # the online opinion leads
    two.responses.append(reply("llama", cvss_vector=None))
    analyse(client, finding, "local", refresh=True)
    db.session.refresh(finding)
    assert finding.ai_cvss_score == 9.8          # and a later local run does not replace it
    assert (AIAnalysis.query.count(), LocalAnalysis.query.count()) == (1, 1)


def test_the_key_never_goes_to_the_local_model(client, finding, two):
    client.put("/api/ai/config", json={"redact_evidence": True})
    two.responses.append(reply())
    analyse(client, finding, "local")
    call = two.calls[0]
    assert call["url"] == LOCAL_URL and call["json"]["model"] == "llama3.1:8b"
    assert "Authorization" not in call["headers"] and AI_KEY not in json.dumps(call)
    assert call["timeout"][1] == ai_settings.LOCAL_TIMEOUT_SECONDS


@pytest.mark.parametrize("failure", [requests.ConnectionError(), requests.ConnectTimeout(), FakeResponse(503), FakeResponse(429)])
def test_with_no_network_the_local_model_answers(client, finding, two, failure):
    two.responses.extend([failure, failure, reply("llama")])
    assert analyse(client, finding).status_code == 201
    assert (AIAnalysis.query.count(), LocalAnalysis.query.count()) == (0, 1)
    assert client.get(f"/api/findings/{finding.id}").json["has_ai_analysis"] is True


def test_chat_and_plans_say_when_the_local_model_answered(client, finding, two):
    down = requests.ConnectionError()
    two.responses.extend([down, down, FakeResponse(content="hello")])
    body = client.post("/api/ai/chat", json={"messages": [{"role": "user", "content": "hi"}]}).json
    assert body["reply"] == "hello" and "could not be reached" in body["local_because"]
    two.responses.append(FakeResponse(content="hello"))
    assert client.post("/api/ai/chat", json={"messages": [{"role": "user", "content": "hi"}]}).json["local_because"] is None


def test_a_rejected_key_is_reported_not_covered_up(client, finding, two):
    two.responses.append(FakeResponse(401))
    assert analyse(client, finding).json["code"] == "auth_failed"
    assert len(two.calls) == 1


def test_naming_an_engine_asks_only_that_one(client, finding, two):
    two.responses.extend([requests.ConnectionError()] * 2)
    assert analyse(client, finding, "main").json["code"] == "unavailable"
    assert len(two.calls) == 2 and LocalAnalysis.query.count() == 0


def test_both_down_says_so_for_each(client, finding, two):
    two.responses.extend([requests.ConnectionError()] * 4)
    error = analyse(client, finding).json["error"]
    assert "network connection" in error and "Ollama" in error


def test_an_engine_that_is_off_is_refused(client, finding, nim):
    assert analyse(client, finding, "local").status_code == 400
    assert client.post("/api/ai/test", json={"engine": "nope"}).status_code == 400
    assert nim.calls == []


def test_the_local_server_must_be_on_this_machine(client):
    assert client.put("/api/ai/config", json={"local_base_url": "https://example.com/v1"}).status_code == 400
    assert client.put("/api/ai/config", json={"with_local": "yes"}).status_code == 400


def test_deleting_a_finding_removes_both_opinions(client, finding, two):
    two.responses.extend([reply(), reply()])
    analyse(client, finding, "main"); analyse(client, finding, "local")
    db.session.refresh(finding)
    db.session.delete(finding)
    db.session.commit()
    assert (AIAnalysis.query.count(), LocalAnalysis.query.count()) == (0, 0)


