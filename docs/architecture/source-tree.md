# Source Tree

```
/
[cite_start]├── apps/ [cite: 1031]
[cite_start]│   ├── api/          # Backend (Node.js/Express) [cite: 1035]
│   │   ├── src/
│   │   ├── Dockerfile
│   │   └── package.json
[cite_start]│   └── web/          # Frontend (Next.js) [cite: 1031]
│       ├── src/
│       ├── Dockerfile
│       └── package.json
[cite_start]├── packages/ [cite: 1037]
[cite_start]│   └── shared-types/ # Tipos TypeScript compartilhados [cite: 1038]
│       └── src/
[cite_start]├── infrastructure/ [cite: 1040]
│   └── k8s/          # Manifestos Kubernetes (deployments, services)
[cite_start]├── .github/ [cite: 1030]
│   └── workflows/    # CI/CD com GitHub Actions
├── docker-compose.yml # Para ambiente de dev local
[cite_start]└── package.json      # Raiz do monorepo [cite: 1042]
```