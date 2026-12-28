# Regras deste projeto

Leia o `BRIEF.md` antes de qualquer tarefa. Ele é a especificação do app, e a seção 14 diz o que já está feito. Leia também o `AGENTS.md`, com as regras do Expo para agentes.

## Como trabalhar com o dono do app

- Ele não é programador. Explique cada passo em português simples, sem jargão, e diga exatamente onde tocar ou o que copiar.
- Ele usa só o iPhone. Não tem Mac.
- Uma etapa do brief por vez. Termine, peça para ele testar no iPhone e só então siga.
- Antes de afirmar algo sobre bibliotecas, Apple, Expo ou Oura, confira a documentação atual e diga a fonte.
- Nunca peça senhas no chat. Chaves e tokens vão em segredos do ambiente.
- Respostas curtas, que caibam na tela do celular, sem rolagem lateral.

## Regras de produto que não mudam

- Simplicidade em primeiro lugar. Na dúvida, a opção mais fácil de usar.
- Letras grandes sempre: corpo com no mínimo 18 pt, notas com no mínimo 15 pt.
- Visual moderno e limpo, no padrão dos melhores apps: componentes nativos do iOS, uma cor de destaque (azul), uma ação principal por tela. Veja a seção 9 do brief e o mockup em `referencia/mockup/`. A barra de abas é própria, não a do sistema: o motivo está na seção 14 do brief.
- O contador de tempo é uma aba do app, com o preset padrão do dono do app (10 s de preparação, 5 séries de 50 s com 10 s de descanso) e presets personalizáveis. Veja a seção 7.
- Inglês em destaque e português em letra menor abaixo, com chave para esconder o português.
- Só exercícios da lista da seção 5.3 do brief. Nada de lombar, remadas, modas ou movimentos complexos.
- Nunca use travessão longo em textos para o usuário. Use vírgula ou reescreva a frase.
- Dados de saúde ficam no aparelho. Nada sai sem ação do usuário.

## Antes de dizer que terminou

- Rode `npm run typecheck` e `npm test`.
- Rode `npx expo export --platform ios` para confirmar que o app empacota.
- Atualize a seção 14 do `BRIEF.md` com o que mudou e com o que ainda não foi validado no iPhone.
