# Architecte Make + IA

Application Next.js qui conçoit des scénarios Make intelligents en combinant automatisation et intelligence artificielle. Décrivez votre idée ou votre problème métier : l’assistant construit la structure complète du scénario (triggers, modules, prompts, garde-fous et observabilité).

## 🚀 Stack principale
- [Next.js 16](https://nextjs.org/) (App Router + TypeScript)
- [Tailwind CSS 4](https://tailwindcss.com/) (design glassmorphism)
- API route Node.js pour générer un plan, avec optional OpenAI enrichissement

## 🧠 Fonctionnement
1. Formulaire côté client pour décrire l’idée, le contexte, les systèmes disponibles et le niveau d’industrialisation souhaité.
2. L’API `/api/generate` transforme ces éléments en plan structuré :
   - Phases du scénario Make avec modules détaillés
   - Stratégie IA (modèle, garde-fous, data prep, humain-in-loop)
   - Data contracts, monitoring, prompt template et questions ouvertes
3. Si `OPENAI_API_KEY` est défini, la tagline et le résumé sont reformulés via l’API OpenAI (`gpt-4.1-mini`). Sinon, un générateur heuristique fournit un plan complet en autonomie.

## 🛠️ Développement local
```bash
npm install
npm run dev
```
Application disponible sur http://localhost:3000.

### Tests & build
```bash
npm run lint
npm run build
```

## 🔑 Variables d’environnement
| Variable | Description | Obligatoire |
|----------|-------------|-------------|
| `OPENAI_API_KEY` | Clé API OpenAI pour enrichir la génération. Si absente, le scénario est généré via le moteur heuristique interne. | Non |

Créer un fichier `.env.local` à la racine si besoin :
```
OPENAI_API_KEY=sk-...
```

## 📦 Déploiement Vercel
1. Construire localement : `npm run build`
2. Déployer : `vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-5b120391`
3. Vérifier : `curl https://agentic-5b120391.vercel.app`

## 🗺️ Prochaines pistes
- Ajouter un export JSON du scénario pour l’import Make.
- Permettre de sauvegarder plusieurs scénarios et comparer les versions.
- Offrir un assistant « prompt designer » pour affiner les templates IA.
