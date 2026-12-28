# Treino

App de iPhone para musculação 3 vezes por semana e HIIT, com contador de tempo, histórico e, mais adiante, ligação com o app Saúde.

- `BRIEF.md`: a especificação completa. A seção 14 diz o que já está feito.
- `CLAUDE.md` e `AGENTS.md`: regras para quem for programar com um agente.
- `referencia/`: páginas web anteriores e o mockup das telas.

## O que já funciona

- Quatro abas: Today, Timer, History e Settings.
- Contador de tempo com o aquecimento padrão (10 s de preparação e 5 séries de 50 s com 10 s de descanso, total de 5:10) e contadores personalizados.
- Bipe e vibração a cada troca de fase, e registro das sessões concluídas no histórico.
- Treinos A, B e C em sequência, com registro de carga e repetições, valores da última vez e descanso com bipe.

## Colocar no iPhone

Pelo navegador, com o repositório público: abra `https://launch.expo.dev/?github=` seguido do endereço deste repositório, entre com a conta do Expo e com a conta de desenvolvedor da Apple e siga até o TestFlight.

Pelo computador:

```sh
npm install
npx eas-cli@latest build --platform ios --auto-submit
```

## Desenvolvimento

```sh
npm install
npm run typecheck
npm test
npx expo export --platform ios
```
