from backend.config import Settings


def test_env_overrides_defaults(monkeypatch):
    monkeypatch.setenv("CHAT_MODEL", "some-other-model")
    settings = Settings(_env_file=None)
    assert settings.chat_model == "some-other-model"
    assert settings.embed_dim == 768
