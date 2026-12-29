# Treino: app de iPhone

Brief para o Claude Code. Este documento descreve o que construir, em que ordem e com quais regras. Os arquivos da pasta `referencia/` mostram o que já existe em versão web e servem de base para o conteúdo e o visual.

## 1. Objetivo

Um aplicativo de iPhone, de uso pessoal, para guiar a musculação de 3 dias por semana e o HIIT, com:

- treino do dia escolhido automaticamente (A, B ou C);
- rodízio automático dos exercícios de tempos em tempos, sempre dentro de uma lista de exercícios clássicos e fáceis;
- cronômetro de descanso com bipe;
- contador de tempo próprio, com o aquecimento padrão do dono do app e presets personalizáveis;
- histórico de cargas, repetições e sessões;
- ligação com o app Saúde da Apple, e por ele com o Oura.

Critério que manda em todas as decisões: **simplicidade para não desanimar**. Na dúvida, a opção mais simples de usar ganha.

## 2. Quem usa

- Um único usuário, 40+, que treina sozinho em academia comum no Brasil.
- Usa só o iPhone. Não tem Mac, então o build é sempre na nuvem.
- Letras grandes sempre.
- Sem exercícios de lombar, sem exercícios da moda e sem movimentos complexos.
- Sem remada: puxadas por cima.
- Está aprendendo o vocabulário de academia em inglês.

## 3. Plataforma

- App nativo de iPhone. Página web não serve, porque só app nativo acessa o Saúde (HealthKit).
- Sem Mac, o caminho sugerido é **Expo (React Native, TypeScript) com build na nuvem (EAS Build)** e instalação pelo TestFlight. Confirme na documentação atual antes de fixar bibliotecas e versões.
- Sugestões a validar: acesso ao HealthKit por biblioteca com config plugin para Expo, banco local em SQLite, áudio com sessão de reprodução configurável, fala em inglês para a pronúncia, tela sempre ligada durante o treino.
- Uso pessoal: não precisa de login, servidor, nem publicação na App Store. TestFlight basta.

Decisões já tomadas no código:

- Expo SDK 58 com Expo Router e TypeScript. Rotas em `src/app/`.
- Barra de abas própria, desenhada no app (`src/components/tab-bar.tsx`). A barra do sistema (`expo-router/native-tabs`) ficou de fora pelo defeito descrito na seção 14.
- Som com `expo-audio`, vibração com `expo-haptics`, tela ligada com `expo-keep-awake`.
- Presets, ajustes e sessões guardados com `AsyncStorage`. Na Etapa 4, o histórico de séries passa para SQLite.
- Lógica do contador isolada em `src/lib/timer.ts`, sem React, com testes em `tests/`.
- Identificador do app: `com.aibj40.treino`. Foi o Expo Launch que o criou na primeira instalação, e é nele que ficam guardados o certificado e o perfil de assinatura. Ele não muda mais: com outro identificador o build automático não acha as credenciais.

## 4. O que só o dono do app pode fazer

Conduza estes passos um a um, em linguagem simples, e espere a confirmação de cada um:

1. Repositório no GitHub com este projeto.
2. Conta gratuita no Expo.
3. Primeiro build e envio ao TestFlight, por um destes caminhos:
   - **Expo Launch, pelo navegador.** Abrir `https://launch.expo.dev/?github=` seguido do endereço do repositório, entrar com a conta do Expo e com a conta de desenvolvedor da Apple e seguir até o TestFlight. Exige repositório público. Depois do primeiro build o repositório pode voltar a ser privado.
   - **Pelo computador.** Na pasta do projeto, `npm install` e depois `npx eas-cli@latest build --platform ios --auto-submit`. O login da Apple é pedido no próprio terminal.
4. No iPhone: instalar pelo TestFlight. Quando a Etapa 6 chegar, aceitar as permissões do Saúde e, no app do Oura, ligar a integração com o Apple Health, incluindo a importação de treinos.

Nunca peça senha da Apple no chat. Para builds sem interação, use um token do Expo e a chave de API do App Store Connect guardados como segredos do ambiente, e confirme o procedimento na documentação atual do Expo.

Atenção ao ambiente do Claude Code na nuvem: o acesso à rede vem limitado por padrão e os servidores do Expo ficam de fora. Para rodar builds a partir do ambiente, o dono do app precisa liberar esses endereços no acesso à rede do ambiente.

## 5. Plano de treino

### 5.1 Semana

| Dia | Atividade |
|---|---|
| Segunda | Academia, Treino A |
| Terça | HIIT, 20 min |
| Quarta | Academia, Treino B |
| Quinta | HIIT, 20 min |
| Sexta | Academia, Treino C |
| Sábado | HIIT, 20 min |
| Domingo | Descanso |

Regras:

- Corpo todo nos três treinos, e não divisão por grupo muscular. Com 3 dias, uma divisão clássica treinaria cada músculo só 1 vez por semana, e a recomendação é pelo menos 2.
- Pelo menos 48 horas entre dois treinos de academia.
- Academia e HIIT em dias diferentes. Se cair no mesmo dia, pelo menos 2 horas entre os dois.
- HIIT no máximo 3 vezes por semana.
- A semana é uma sugestão. O app sempre oferece o próximo treino da sequência A, B, C, seja qual for o dia, e avisa se faltar tempo de descanso.

### 5.2 Estrutura de cada treino

Oito posições, nesta ordem, com cerca de 50 minutos no total:

| Posição | Grupo | Séries x repetições | Descanso |
|---|---|---|---|
| 1 | Pernas, máquina de empurrar | 3 x 10 a 12 | 75 s |
| 2 | Pernas, máquina isolada | 3 x 10 a 12 | 75 s |
| 3 | Peito | 3 x 8 a 12 | 75 s |
| 4 | Costas, puxada por cima | 3 x 10 a 12 | 75 s |
| 5 | Ombros | 2 x 10 a 15 | 45 s |
| 6 | Bíceps | 3 x 10 a 12 | 45 s |
| 7 | Tríceps | 3 x 10 a 12 | 45 s |
| 8 | Abdômen | 2 séries | 45 s |
| Bônus | Panturrilha, opcional | 2 x 12 a 15 | 45 s |

Esforço: terminar cada série com 2 repetições na reserva. Não precisa ir até a falha.

### 5.3 Lista de exercícios por posição

Só entram exercícios desta lista. Nome em inglês primeiro, português ao lado.

| Posição | Lista para o rodízio |
|---|---|
| 1 Pernas, empurrar | Leg press (leg press 45°) · Hack squat (agachamento no hack) · Horizontal leg press (leg press horizontal) · Smith machine squat (agachamento no Smith) |
| 2 Pernas, isolada | Lying leg curl (mesa flexora) · Leg extension (cadeira extensora) · Seated leg curl (cadeira flexora) |
| 3 Peito | Dumbbell bench press (supino reto com halteres) · Incline machine press (supino inclinado na máquina) · Pec deck (voador) · Machine chest press (supino na máquina) |
| 4 Costas | Lat pulldown (puxada alta pela frente) · Close-grip lat pulldown (puxada com triângulo) · Underhand lat pulldown (puxada com pegada supinada) · Machine pulldown (puxada na máquina articulada) |
| 5 Ombros | Seated dumbbell shoulder press (desenvolvimento com halteres) · Lateral raise (elevação lateral) · Machine shoulder press (desenvolvimento na máquina) |
| 6 Bíceps | Barbell curl (rosca direta) · Alternating dumbbell curl (rosca alternada) · Hammer curl (rosca martelo) · Machine preacher curl (rosca scott na máquina) |
| 7 Tríceps | Triceps rope pushdown (tríceps na corda) · Triceps pushdown (tríceps na polia com barra) · Overhead dumbbell triceps extension (tríceps francês) · Machine triceps extension (tríceps na máquina) |
| 8 Abdômen | Front plank (prancha frontal), 2 x 30 a 45 s · Crunch (abdominal supra), 2 x 15 a 20 · Machine crunch (abdominal na máquina), 2 x 12 a 15 |
| Bônus | Standing calf raise (panturrilha em pé) · Calf press on the leg press (panturrilha no leg press) |

Ponto de partida: em cada posição, o Treino A usa o 1º item da lista, o B o 2º e o C o 3º.

Fora da lista, de propósito: stiff, levantamento terra, bom dia, extensão lombar, remadas, agachamento livre com barra, face pull, prancha lateral, exercícios com kettlebell e qualquer movimento olímpico.

### 5.4 Rodízio automático

- A cada 6 semanas (ajustável de 4 a 8), cada posição de cada treino avança um item na sua lista. O tipo de movimento continua o mesmo, só muda a variação.
- O app avisa na primeira sessão depois da troca, mostra o que mudou e deixa adiar a troca de uma posição ou trocar manualmente a qualquer momento.
- Regra de segurança da posição 2: em cada semana, pelo menos dois dos três treinos precisam ter um exercício de posterior de coxa (mesa ou cadeira flexora).
- Quando um exercício volta ao rodízio, o app sugere a última carga usada nele.

### 5.5 Progressão

- Semanas 1 e 2 de um exercício novo: carga leve, foco no movimento.
- Quando o usuário bate o topo da faixa de repetições em todas as séries, o app sugere subir a carga no menor passo disponível na próxima sessão.
- Se não completar o mínimo da faixa em duas sessões seguidas, o app sugere voltar um passo de carga.

### 5.6 Aquecimento e HIIT

- Aquecimento da academia: usa o preset padrão do contador de tempo (seção 7), 10 s de preparação e 5 séries de 50 s de exercício com 10 s de descanso.
- HIIT: sessão de 20 minutos, 3 vezes por semana, feita com um preset do mesmo contador e registrada no histórico.

## 6. Ligação com o Saúde e com o Oura

### 6.1 Saúde (HealthKit)

Gravar:

- cada treino de academia como treino de força, com início, fim e duração;
- cada HIIT como treino intervalado de alta intensidade.

Ler, só para exibir e dar contexto:

- sono da última noite;
- frequência cardíaca de repouso e, se houver, variabilidade;
- frequência cardíaca durante o treino, se existir fonte;
- peso.

Pedir só as permissões realmente usadas, explicar cada uma em português simples e funcionar normalmente se o usuário negar.

### 6.2 Oura

- Caminho principal: pelo próprio Saúde. O Oura exporta sono e frequência cardíaca para o Saúde e importa do Saúde os treinos gravados por outros apps. Assim o treino feito no app aparece no Oura, e o sono medido pelo anel aparece no app, sem integração direta.
- Cuidado conhecido: segundo o suporte do Oura, a importação pode falhar se os dois apps não forem abertos antes da meia-noite, ou se a Atualização em 2º Plano estiver desligada ou o Modo Pouca Energia ligado. O app deve lembrar o usuário de abrir o Oura no mesmo dia do treino.
- Opcional, só numa etapa posterior e se o usuário pedir: API do Oura para mostrar a nota de prontidão. Hoje ela exige OAuth2, porque os tokens pessoais foram descontinuados em dezembro de 2025, além de assinatura ativa do Oura. Leia os termos de uso da API antes de propor qualquer coisa.

### 6.3 Uso desses dados

- Mostrar, na tela do dia, o sono da noite e a frequência de repouso ao lado do treino sugerido.
- Nada de diagnóstico nem de alerta médico. No máximo uma sugestão leve, por exemplo "dormiu pouco, considere um treino mais leve", sempre opcional.

## 7. Contador de tempo

O contador é uma aba própria do app (Timer). Funciona sozinho, sem precisar iniciar um treino, e também aparece como primeiro passo de cada treino de academia.

### 7.1 Padrão

- Preset padrão, "Warm-up 5 min": 10 s de preparação, depois 5 séries de 50 s de exercício com 10 s de descanso. Total de 5:10.
- É o que abre selecionado na primeira vez e o que o treino de academia usa no aquecimento.
- Pode ser editado, mas não apagado, e tem a opção "Restore default" para voltar aos valores originais.

### 7.2 Presets personalizados

- Criar, duplicar, renomear, editar, apagar e reordenar presets.
- Cada preset tem: nome, preparação (0 a 60 s), número de séries (1 a 30), tempo de exercício (5 s a 10 min), tempo de descanso (0 a 5 min) e a opção de pular o descanso depois da última série.
- Ajuste com botões de mais e menos, em passos de 5 s, sem teclado. O tempo total aparece calculado enquanto o usuário edita.
- Opção por preset "Counts as HIIT": ligada, a sessão concluída entra no histórico como HIIT e é gravada no Saúde como treino intervalado. Desligada, entra como aquecimento e não vai para o Saúde.
- O app lembra o último preset usado, e o usuário escolhe qual preset o aquecimento da academia usa.
- Já vem com um segundo preset de exemplo para o HIIT de 20 minutos. Os tempos desse preset devem ser confirmados com o dono do app antes de fixar.

### 7.3 Tela do contador

- Uma tela só: fase atual, tempo em números bem grandes, série atual ("Round 2 of 5"), tempo total restante e os botões Start ou Pause, Skip e Reset.
- A cor da tela muda com a fase, para dar para ler de longe: preparação, exercício e descanso.
- Bipe e vibração a cada troca, conforme a seção 10.
- A tela fica ligada durante a contagem. A contagem usa o relógio do sistema, para não atrasar se o app for para segundo plano.
- Desejável, numa etapa posterior: contagem na tela bloqueada (Live Activity) e aviso sonoro com o app em segundo plano.

Fora da primeira versão, só se o dono do app pedir: nome de exercício diferente para cada série e séries com tempos diferentes entre si.

## 8. Histórico

Guardar no aparelho, em banco local:

- sessões: data, tipo (A, B, C, HIIT, aquecimento), início, fim, duração;
- séries: exercício, carga em kg, repetições feitas, descanso usado;
- rodízio: qual variação estava em cada posição em cada período.

Telas:

- lista das sessões por semana, com frequência semanal;
- evolução de carga por exercício, em gráfico simples;
- na tela do exercício, "da última vez: 3 x 12 com 40 kg".

Exportar o histórico em CSV pelo compartilhamento do iPhone. Os dados não saem do aparelho sem ação do usuário.

## 9. Interface

Meta: parecer um app nativo de primeira linha, moderno, limpo e fácil de entender à primeira vista. Não é um site dentro de um app. O mockup das telas principais está em `referencia/mockup/project/` e é a referência visual. São seis telas: Today, Workout, History, Timer, Timer running e Edit timer. Os números, cargas e sessões que aparecem nelas são de exemplo, e o bonequinho da tela Workout é provisório. Se o dono do app pedir ajustes no mockup, vale a versão mais recente.

### 9.1 Princípios

1. Uma tela, uma tarefa, uma ação principal. O botão principal fica embaixo, ao alcance do polegar.
2. O conteúdo manda. Fundo neutro, bastante respiro e nada de enfeite: sem gradientes pesados, sem sombras fortes, sem borda em tudo.
3. Componentes nativos do iOS sempre que existirem (listas, folhas, seletores, botões, ícones SF Symbols). Assim o app herda o visual atual do sistema e continua atual quando o iOS mudar. A exceção é a barra de abas, que é própria (seção 14).
4. Hierarquia por tamanho e peso da letra, e não por cor. O que importa na hora (tempo, carga, repetições) aparece em número grande.
5. Poucas opções na tela e o resto nos ajustes. Campos já preenchidos com os valores da última vez.

### 9.2 Padrão visual

- Navegação: barra de abas inferior própria, com 4 abas, rótulo de uma palavra e ícone SF Symbols: Today, Timer, History, Settings.
- Letra: fonte do sistema (SF Pro), respeitando o tamanho de fonte do sistema (Dynamic Type). Corpo com no mínimo 18 pt, notas com no mínimo 15 pt, títulos grandes. Números do contador e das cargas em SF Pro Rounded, bem grandes.
- Cor: uma única cor de destaque, azul, usada só em ação principal, seleção e progresso. Fundos e textos nas cores do sistema, em modo claro e escuro. Cores de fase só no contador: âmbar na preparação, azul no exercício, verde no descanso.
- Cartões: poucos, com cantos arredondados e sem sombra forte. Listas nativas no histórico e nos ajustes.
- Entrada de dados: carga e repetições com botões de mais e menos, o mínimo de digitação.
- Movimento e toque: animações curtas e discretas, vibração leve ao concluir uma série e a cada troca de fase. Respeitar o ajuste Reduzir Movimento.
- Acessibilidade: alvos de toque de no mínimo 44 pt, contraste alto e rótulos para o VoiceOver. Confirme os valores nas diretrizes atuais da Apple.
- Telas vazias com uma frase de orientação e um botão, por exemplo no histórico sem sessões.
- Rótulos das abas com 15 pt.

Valores usados no mockup, no modo claro. No modo escuro, derive das cores do sistema mantendo o mesmo contraste.

| Item | Valor |
|---|---|
| Azul de destaque | `#0066B1`, com fundo suave `#E6F0FA` |
| Fundo da tela e cartão | `#F2F2F7` e `#FFFFFF` |
| Texto e texto de apoio | `#111114` e `#5B5B66` |
| Linha divisória | `#E3E3E8` |
| Descanso | verde `#1E7A46`, com fundo suave `#E3F4EA` |
| Cantos | cartão 24, botão 16, botão de mais e menos 14 |
| Alturas | botão principal 56, botão de mais e menos 44, barra de abas 68 |
| Letra | título de tela 34, título de cartão 28, corpo 18, notas 15 |
| Números | contador 136, descanso 36, cargas e tempos 22 |

### 9.3 Referências de mercado

Antes de entregar uma tela, compare com estes apps pela clareza, sem copiar:

- Apple Fitness e Saúde: hierarquia, números grandes, uso contido de cor.
- Strong: registro de série rápido e minimalista.
- Hevy: registro de treino bem acabado, com descanso automático.
- Oura: resumo do dia com poucos números bem escolhidos.

### 9.4 Idioma e estudo

- Inglês em destaque e a tradução em português em letra menor logo abaixo, com uma chave nos ajustes para esconder o português. Tudo que é texto de treino segue essa regra.
- Áudio de pronúncia: botão de alto-falante ao lado de cada nome e dica em inglês, com opção de voz mais devagar.
- Vocabulário de academia: tela com termos em inglês e português, com áudio.
- Cada exercício tem um bonequinho animado mostrando o movimento. O gerador atual está em `referencia/gen_ilu.py` e produz SVG com dois quadros-chave por exercício. Reaproveite a lógica, desenhe os exercícios novos da lista e ajuste o traço ao visual novo: linha limpa em cor neutra, com a parte que se move na cor de destaque.

### 9.5 Texto e escopo

- Texto natural e direto. Nunca use travessão longo nos textos.
- Este padrão vale para o app inteiro.

## 10. Som

- Um bipe curto quando o descanso acaba. No relógio de intervalos, um bipe curto a cada troca: agudo quando começa o exercício, grave quando começa o descanso.
- O bipe precisa tocar mesmo com o iPhone no modo silencioso. Como app nativo, configure a sessão de áudio para isso e, de preferência, para tocar por cima da música de outros apps sem pausá-la. Ofereça um ajuste para escolher entre misturar com a música ou pausar a música.
- Botão "Test beep" nos ajustes.
- Vibração junto com o bipe.

## 11. Arquivos de referência

| Arquivo | O que é |
|---|---|
| `referencia/treino.html` | Página atual do treino, completa, como está em uso |
| `referencia/treino-modelo.html` | Modelo da página, com os textos em inglês e português e o código dos cronômetros e da voz |
| `referencia/relogio.html` | Relógio de intervalos do aquecimento |
| `referencia/gen_ilu.py` | Gerador dos bonequinhos animados |
| `referencia/build_page.py` | Script que monta a página a partir do modelo |
| `referencia/mockup/project/` | Mockup das telas principais no visual novo: um arquivo `.dc.html` por tela (Main é a tela Today), com os estilos escritos em cada elemento. Abra como HTML para ler medidas, cores e textos |

As páginas web são referência de conteúdo, textos e tempos, e não de visual. A referência visual é o mockup. O app novo não precisa reaproveitar o código web.

## 12. Etapas de entrega

Entregue uma etapa por vez e pare para o dono do app testar no iPhone antes de seguir.

1. **Base.** Projeto criado, build na nuvem funcionando e app instalado pelo TestFlight, já com a barra de abas e o padrão visual da seção 9. Só passe adiante quando o app abrir no iPhone.
2. **Contador.** Aba Timer com o preset padrão, presets personalizados, bipe e vibração, conforme a seção 7.
3. **Treino.** Treinos A, B e C com a lista da seção 5, treino do dia automático, registro de carga e repetições, cronômetro de descanso com bipe.
4. **Histórico.** Banco local, telas de histórico, sugestão de carga e exportação.
5. **Rodízio.** Troca automática a cada 6 semanas, com aviso e ajuste manual.
6. **Saúde e Oura.** Gravação dos treinos e leitura de sono e frequência cardíaca, conforme a seção 6.
7. **Estudo.** Bonequinhos, áudio de pronúncia e vocabulário.

Critérios de aceite de cada etapa: funciona no iPhone do dono do app, com letras grandes, sem travar e sem pedir nada que ele não entenda.

## 13. Fontes das decisões

- OMS, atividade física: https://www.who.int/initiatives/behealthy/physical-activity
- ACSM, Position Stand de 2026 (todos os grandes grupos pelo menos 2 vezes por semana, cerca de 10 séries semanais por grupo, constância acima de complexidade): https://acsm.org/resistance-training-guidelines-update-2026/
- ACSM, Position Stand de 2009 (ordem dos exercícios e descanso de 1 a 2 minutos): https://pubmed.ncbi.nlm.nih.gov/19204579/
- Meta-análise de 2024 sobre descanso entre séries: https://pubmed.ncbi.nlm.nih.gov/39205815/
- Meta-análise de 2021 sobre musculação com aeróbico: https://link.springer.com/article/10.1007/s40279-021-01426-9
- Estudo sueco de 2021 sobre excesso de HIIT: https://www.the-scientist.com/extreme-exercise-carries-metabolic-consequences-study-68581
- Aparelhos comuns nas academias do Brasil (Portal EdiCase, 2024): https://www.nsctotal.com.br/entretenimento/8-aparelhos-de-musculacao-comuns-na-academia
- Apple, configuração do HealthKit: https://developer.apple.com/documentation/xcode/configuring-healthkit-access
- Oura, integração com o Apple Health: https://support.ouraring.com/hc/en-us/articles/360025438734
- Oura, autenticação da API: https://cloud.ouraring.com/docs/authentication
- Expo, Apple Developer Program e build sem Mac: https://expo.dev/blog/apple-developer-program-explained-free-vs-paid
- Apple, Human Interface Guidelines, barras de abas: https://developer.apple.com/design/human-interface-guidelines/tab-bars
- Apple, novidades de design e Liquid Glass: https://developer.apple.com/design/whats-new
- Expo Router, abas nativas com Liquid Glass (não usadas, ver seção 14): https://docs.expo.dev/router/advanced/native-tabs/
- Comparativos de apps de treino em 2026 (Strong e Hevy): https://www.jefit.com/blog/best-workout-apps-for-2026-top-7-options-tested-and-reviewed e https://www.hevyapp.com/compare/strong/
- Claude Code na nuvem e no celular: https://code.claude.com/docs/en/web-quickstart e https://code.claude.com/docs/en/mobile

A escolha dos exercícios, as faixas de repetições e os tempos de descanso são desenho deste plano, apoiado nessas fontes. O app não substitui orientação médica nem a de um professor de educação física.

## 14. Estado atual

Atualizado em 28/12/2026.

Feito e conferido fora do iPhone:

- **Etapa 1.** Projeto, quatro abas (Today, Timer, History, Settings) com barra própria, padrão visual da seção 9, ícone e configuração de build.
- **Etapa 2.** Contador com o preset padrão, presets personalizados, tela de contagem por fase, bipe, vibração e registro das sessões concluídas na aba History.
- **Etapa 3.** Treinos A, B e C com a lista da seção 5.3 (`src/lib/plan.ts`). O próximo treino segue a sequência A, B, C a partir do último treino de academia, seja qual for o dia. Tela de treino com um exercício por vez, registro de carga e repetições (ou segundos, na prancha), valores já preenchidos com os da última vez, descanso de 75 s nas quatro primeiras posições e 45 s nas demais, com bipe no fim, mais 15 s e pular. Panturrilha como bônus opcional no fim. Treino em andamento fica salvo e pode ser retomado. Aviso quando faltam 48 h desde o último treino de academia.
- **Checagens.** `npm run typecheck`, `npm test` (14 testes: lógica do contador e do plano), empacotamento para iOS com `npx expo export --platform ios`, e quatro treinos completos simulados na versão web em tamanho de iPhone, conferindo séries, descansos, bônus, histórico, retomada e a sequência A, B, C, A.

Ainda não validado, porque depende do build no iPhone:

- se as telas respondem ao toque e rolam (nas versões 1.0 e 1.1.0 não respondiam, veja abaixo);
- aparência da barra de abas própria, com os ícones SF Symbols, e as margens de topo e de base das telas;
- bipe com o iPhone no modo silencioso e por cima da música;
- vibração e tela ligada durante a contagem e o treino;
- fonte arredondada dos números;
- a pergunta de sair do treino (guardar para depois ou descartar), que só aparece no iPhone.

Pendências conhecidas:

- O preset "HIIT 20 min" é só um exemplo (20 séries de 40 s com 20 s de descanso). Confirmar os tempos reais.
- Não há contagem em segundo plano nem na tela bloqueada, nem para o contador nem para o descanso.
- A carga começa em 10 kg na primeira vez de cada exercício e anda de 1 em 1 kg. Segurar o botão faz a contagem correr.
- Os bonequinhos dos exercícios, o áudio de pronúncia e o vocabulário ficam para a Etapa 7.
- O histórico ainda usa `AsyncStorage`. A passagem para SQLite, o gráfico por exercício, a sugestão de carga e a exportação são a Etapa 4.
- O Saúde (HealthKit) ainda não está configurado. Quando entrar, exige novo build.

Build e entrega:

- A primeira versão (Etapas 1 e 2) foi instalada pelo Expo Launch e abriu no iPhone do dono do app em 28/12/2026.
- O Expo Launch só serve para a primeira instalação. As versões seguintes saem pelo Expo Workflows: o arquivo `.eas/workflows/build.yml` gera o build de iOS e envia ao TestFlight a cada envio de código ao ramo `main`. Isso exige o repositório ligado ao projeto no site do Expo.
- Como cada envio ao `main` consome um build do plano do Expo, envie uma vez por etapa, e não a cada ajuste.
- O projeto no Expo é `@aibj40/treino`. O `app.json` leva o `owner` e o `extra.eas.projectId` dele, sem os quais o build automático para na etapa "Resolve build configuration".
- Para ver por que um build falhou, o dono do app abre a página do workflow em expo.dev, toca no passo em vermelho e manda um print. Daqui só dá para ver, pelo GitHub, se o build começou, passou ou falhou.
- O identificador do app é `com.aibj40.treino`, criado pelo Expo Launch na primeira instalação. A assinatura guardada no Expo vale só para ele. Com outro identificador, o build automático para em "Credentials are not set up".
- O plano gratuito do Expo dá 15 builds de iOS por mês, e a conta zera no dia 1º. Fonte: expo.dev/pricing e docs.expo.dev/billing/faq.
- O envio à Apple usa o passo `submit`. O passo `testflight` com `build_id` exige plano pago do Expo.
- Em 28/12/2026 o build automático e o envio à Apple passaram pela primeira vez (versão 1.1.0, com a Etapa 3 e o nome Treino AIBJ). O dono do app confirmou no mesmo dia que a atualização chegou pelo TestFlight. Antes disso, o envio falhava em "Prepare credentials", com "failed to resolve submission config". Pela documentação do Expo (docs.expo.dev/submit/ios), o envio sem login exige o número do app na Apple, o `ascAppId`, em `submit.production.ios` no `eas.json`. O número (6853053162, campo Apple ID em App Information no App Store Connect) foi colocado em 28/12/2026.
- Se o envio voltar a falhar sem dizer o motivo, ligue `EXPO_DEBUG: "1"` no `env` do passo `submit_ios` para o Expo mostrar o erro completo.

Defeito de toque nas versões 1.0 e 1.1.0, e a troca feita na 1.1.1:

- No iPhone do dono do app, as duas versões abriam e a barra de abas trocava de tela, mas o conteúdo não recebia toque nenhum: nem botões, nem rolagem. Os testes no navegador não mostram isso.
- Causa provável, ainda não confirmada no aparelho: a barra de abas do sistema (`expo-router/native-tabs`) estava dentro do `Stack` raiz. A documentação do Expo só mostra as abas nativas na raiz do app, e há relatos do mesmo sintoma em builds de TestFlight (expo/expo#45578) e de falhas quando as abas nativas ficam dentro de uma tela de stack (software-mansion/react-native-screens#5514).
- Na 1.1.1 as abas nativas saíram. A rota `src/app/index.tsx` mostra uma das quatro seções, que agora ficam em `src/screens/`, e a barra é desenhada com componentes simples em `src/components/tab-bar.tsx`. O `Stack` raiz continua, para abrir o contador, a edição e o treino por cima.
- A tela de edição do contador ganhou cabeçalho próprio (Cancel e Save no conteúdo), porque botões dentro de cabeçalho nativo têm histórico de toque perdido.
- As telas principais usam a margem de topo da área segura de forma explícita (`useSafeAreaInsets`), sem depender do ajuste automático do sistema.
- Segurar o botão de mais ou menos para contar para sozinho depois de 60 passos, além de parar ao soltar.
- Diagnóstico temporário da 1.1.1: a tela Today mostrava, no fim, "Version 1.1.1 · Touches: N" (`BuildCheck` em `src/components/ui.tsx` e `src/lib/touch-check.ts`). Se os toques ainda falharem, um print dessa linha diz se eles chegam ao app. Tirar depois de validar.
- Não volte a usar `expo-router/native-tabs` sem testar no iPhone do dono do app. O `npx @expo/agent-cli lint` e a busca de documentação não rodam neste ambiente, por falta de acesso a expo.dev.

Resultado da 1.1.1 e o que mudou na 1.1.2:

- Na 1.1.1, em 28/12/2026, o contador de toques subiu (43), mas nenhuma tela trocou, nem pela barra de abas própria. Ou seja, as abas nativas não eram a única causa: o toque chega ao app e o `onPress` do `Pressable` não dispara.
- O pacote de iOS, rodado em Node com um renderizador nativo de mentira, troca de tela normalmente com um toque limpo. O sintoma aparece igual em dois cenários: quando o sistema cancela o toque, ou quando a posição medida do botão está errada e o dedo mexe um pouco. A causa no iPhone ainda não está confirmada.
- A 1.1.2 tem o componente `Press` (`src/components/press.tsx`), que mantém o `Pressable` e acrescenta uma rede de segurança para os dois cenários. Use `Press` no lugar de `Pressable` em todo o app.
- A linha no fim da Today agora mostra: Touches (toques recebidos), End (terminados), Cancel (cancelados pelo sistema), Press (botão acionado pelo caminho normal) e Net (acionado pela rede de segurança). Cancel alto indica cancelamento pelo sistema. End e Net altos, com Press em zero, indicam posição medida errada. Press ou Net altos sem troca de tela indicam falha depois do botão.

Resultado da 1.1.2 (28/12/2026): Press 6, Net 0, Cancel 1 em 17 toques. O caminho normal do botão disparou e a rede de segurança não foi usada, então as duas causas suspeitas foram descartadas. O dono do app não disse se as telas trocam. Pelo comentário dele sobre o treino sem ilustração, ele parece ter aberto a tela do treino. Falta confirmar.

Versão 1.2.0, a pedido do dono do app (achou o app pouco intuitivo e sentiu falta das ilustrações):

- Bonequinho animado para os 31 exercícios. `tools/gen_figures.py` gera `src/lib/figures.json` e `src/components/figure.tsx` desenha com `react-native-svg`. Respeita o ajuste Reduzir Movimento.
- Uma dica curta por exercício, em inglês e português (`src/lib/cues.ts`).
- Tela do exercício: desenho, dica, bolinhas das séries e um único botão principal fixo embaixo. O descanso ocupa o lugar do botão enquanto corre.
- Botões com a tradução em português embaixo (`pt` em `Button`), que some junto com a chave de tradução.
- Today mostra três exercícios do dia. O cartão "Coming next" saiu e a linha de diagnóstico foi para o fim de Settings.

Versão 1.3.0, ligação com o Saúde e, por ele, com o Oura (antecipada a pedido do dono do app):

- Biblioteca `@kingstinct/react-native-healthkit`. Tudo passa por `src/lib/health.ts`. Ler um tipo de dado sem a permissão ter sido pedida derruba o app, por isso o código confere antes.
- Grava treinos A, B e C como treino de força e os contadores marcados como HIIT como treino intervalado. Aquecimento não vai. O histórico mostra "Health ✓" só quando o Saúde confirma.
- Lê o sono da última noite (`src/lib/sleep.ts`) e o menor batimento durante o sono. Quando há mais de uma fonte, vale a do Oura, sem somar.
- Não lê a nota de prontidão do Oura, que exige a API própria dele.
- O build precisa de um perfil de assinatura com HealthKit. Se falhar em "Provisioning profile", o perfil guardado no Expo não foi renovado sozinho.
- Ainda não validado no iPhone: ilustrações, pedido de permissão, leitura do sono e gravação dos treinos.
- O build da 1.3.0 falhou em 28/12/2026, no passo "Run fastlane": o perfil de assinatura guardado no Expo "doesn't include the HealthKit capability". As versões 1.1.2 e 1.2.0 foram geradas e entregues, e o iPhone do dono do app está na 1.2.0.
- Por que falha e como destrava, lido no código do eas-cli 28.5.0 (`SetUpTargetBuildCredentials`, `SetUpProvisioningProfile`): sem login na Apple, o build não liga capacidades no identificador do app. Ele só confere o perfil na Apple, e o regenera se estiver inválido, quando consegue se autenticar com a chave do App Store Connect guardada no Expo para os envios. Então são dois passos: o dono do app liga HealthKit no identificador `com.aibj40.treino` em developer.apple.com (Certificates, Identifiers & Profiles, Identifiers), o que invalida o perfil antigo, e o job de build leva `EXPO_APPLE_TEAM_ID` e `EXPO_APPLE_TEAM_TYPE` no `env`, para a autenticação com a chave guardada não parar na pergunta do time.
- Se mesmo assim o build repetir o erro, a chave guardada não conseguiu gerar o perfil. O plano B é manual: regenerar o perfil no site da Apple e subir o arquivo no Expo, em Project settings, Credentials.
- Qualquer capacidade nova da Apple (notificações, iCloud, Sign in with Apple) pede o mesmo passo manual no identificador antes do build.

Próximo passo: o dono do app confirma se as telas abrem, toca em Connect e testa um treino. Depois, Etapa 4 (gráfico e sugestão de carga).
