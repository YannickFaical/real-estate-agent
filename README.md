# Real Estate Agent — Ollama + llama3.2

Assistant immobilier 100% local : PostgreSQL, pgvector, PDF, RAG, FastAPI, React.
**Aucune clé API requise** — tout tourne en local avec Ollama.

## Modèles utilisés

| Rôle | Modèle |
|------|--------|
| LLM (chat + tools) | `llama3.2` |
| Embeddings (RAG) | `nomic-embed-text` |

## Démarrage

```bash
cp .env.example .env
docker compose up --build
```

Le service `ollama-init` télécharge automatiquement `llama3.2` et `nomic-embed-text`
au premier démarrage (~2–4 Go, selon votre connexion).

- API docs : http://localhost:8000/docs
- Frontend : http://localhost:5173
- Ollama API : http://localhost:11434

## GPU Nvidia (optionnel)

Décommentez le bloc `deploy` dans `docker-compose.yml` pour activer le GPU.

## Questions de test

```
Quels appartements sont disponibles ?
Donne-moi les détails de A101
Je cherche un appartement de 2 pièces à moins de 3000 MAD
Montre le contrat de Coumare
Quels sont les incidents de B202 ?
Que dit le contrat sur la résiliation ?
```
