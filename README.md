# Página AR Online para conselhos profissionais

Página estática (HTML, CSS e JS puros, sem build) que substitui o artefato "Conselhos com prova certificada".
Inclui todos os ajustes de copy e layout pedidos em 15/12/2026.

## Estrutura

```
index.html            página
privacidade.html      política de privacidade (MINUTA, revisar com o jurídico)
termos.html           termos de uso (PENDENTE, colar os oficiais)
assets/css/style.css  estilos (marca: #103b60, #2582c5, #fbba00, Poppins)
assets/js/config.js   tudo que muda no dia a dia: WhatsApp, horários, feriados, formulário, mensuração
assets/js/main.js     comportamento (contagem, agenda, formulário, menu, barra fixa)
assets/img/           logos oficiais otimizados, favicon e imagem de compartilhamento
robots.txt, sitemap.xml, site.webmanifest, favicon.ico
```

## Rodar no computador

```powershell
python -m http.server 8768 --bind 127.0.0.1
```

Abra http://localhost:8768

## Pendências antes de publicar

| Item | Onde | Situação |
| --- | --- | --- |
| Domínio próprio (com o João) | `index.html` (canonical e og:*), `robots.txt`, `sitemap.xml` | Usei `conselhos.ar-online.com.br` como proposta. Trocar pelo domínio definido. |
| Razão social, CNPJ e endereço | rodapé do `index.html` e `privacidade.html` | Marcados em amarelo `[...]`. |
| Canal LGPD | rodapé e `privacidade.html` | Coloquei `lgpd@ar-online.com.br` como proposta. Confirmar o e-mail real. |
| Política de privacidade | `privacidade.html` | Minuta. Revisar com o jurídico/DPO ou apontar o link para a política oficial. |
| Termos de uso | `termos.html` | Colar os termos oficiais ou apontar o link do rodapé para eles. |
| Depoimento real e autorizado | `index.html`, seção `#caso` (bloco comentado) | Placeholder removido. Ativar só com nome, cargo e conselho aprovados. |
| Endpoint do formulário | `config.js` → `formEndpoint` | Vazio: o envio abre o e-mail do visitante já preenchido para a Lilian. |
| Mensuração | `config.js` → `ga4` e `metaPixel` | Vazio: nada carrega. Com ID, carrega só após o aceite de cookies. |
| Logos dos clientes | `assets/img/clientes/` | Faltam os arquivos (ver Direção de arte). Sem eles aparece o nome escrito. |
| Horários reais da agenda | `config.js` → `horarios`, `semAtendimento` | Hoje: dias úteis, 9h às 17h, com 2 h de antecedência. Ajustar à disponibilidade do time. |

Quando todos os itens em amarelo forem preenchidos, remova a classe `todo` deles.

## Rodada de bloqueadores (16/12/2026, pedido da Paty)

Feito nesta rodada (parte do Jhonathan que não depende de terceiros):
- Agenda: datas com ano (chip `dez/26`, mensagem `18/12/2026 (sexta-feira)`), nenhum dia pré-selecionado, todos os dias visíveis em grade (sem rolagem lateral), recesso por período em `config.js` → `recesso`.
- `config.js` → `agendaUrl`: com o link da agenda do Comercial, a página troca a escolha de dia/horário por um botão para essa agenda.
- Contagem: a roda já nasce no número certo (sem passar por números errados), só esmaece ao entrar.
- Barra fixa: só aparece depois dos botões do topo e some em Como funciona, no agendamento e no rodapé (calculado pela rolagem).
- Privacidade também no fluxo do WhatsApp (aviso abaixo do botão).
- Topo de `privacidade.html` e `termos.html` refeito com o menu atual (estava quebrado).

Ainda pendente: link da agenda do Comercial e datas reais do recesso, textos legais oficiais (Paty/Jacqueline),
teste do formulário de ponta a ponta (precisa de `formEndpoint`), domínio, mensuração e teste em celular real (João).

## Publicar

Qualquer hospedagem estática serve (Netlify, Vercel, Cloudflare Pages, GitHub Pages ou o servidor atual da AR).
É só enviar a pasta inteira e apontar o domínio. Não há build.

## Direção de arte (v3, 15/12/2026)

Refeita a partir das referências escolhidas (Subtle Folio, Folioblox, NEXUS, Coinsher, WhisperIQ,
seletor de números, Frame.io, Clay, Harness e o relatório da adidas para o scrollytelling).
A v2 (editorial azul-acinzentada) foi reprovada.

- **Paleta básica da marca (v3.1):** branco como cor principal, azul (#103b60 e #2582c5) como secundária e amarelo (#fbba00) só nos destaques (botões, dia de hoje, selo da prova). Azul de fundo só no topo, no diagnóstico e no rodapé.
- **Seções de ponta a ponta,** sem caixas com margem; o conteúdo usa até 1280px no centro. Sem grades, brilhos ou texto metálico.
- **Topo:** título à esquerda; à direita, a contagem como imagem principal: uma roda de números que gira até os dias que faltam, com o número de hoje em volume e brilho, relógio e o mês com hoje e 31/12 marcados. Embaixo, faixa #01 a #04 (envio, entrega, leitura, laudo).
- **Quem já comprova:** seção própria com o total dos atestados (29.050.402 = SPC Brasil + CRA-RJ + CDL Vitória) e um cartão por cliente.
- **Canais:** ícones oficiais da marca (`assets/img/canais`, recortados de `AR_Online_Logos_PNG/canais`) em arco, com reflexo; o arco se levanta conforme a rolagem.
- **Como funciona = scrollytelling:** o painel fica preso na tela e cada etapa troca o texto e o visual em cruzamento contínuo, ligado à posição da rolagem (com Lenis). Ele entra crescendo e sai recuando, e os painéis seguintes sobem e encostam no lugar, sem corte seco. Os visuais são exemplos ilustrativos, sem dado de cliente.
- **Menos movimento:** com `prefers-reduced-motion`, a rolagem suave, a roda e o scrollytelling são desligados e as etapas viram lista.

### Logos dos clientes

Salvar em `assets/img/clientes/` com estes nomes: `spc-brasil.png`, `cra-rj.png`, `cdl-vitoria.png`, `cro-am.png`
(de preferência PNG com fundo transparente ou SVG). Os logos aparecem nas cores originais, sobre cartão branco.
Enquanto o arquivo não existe, aparece o nome escrito.

## O que mudou em relação ao artefato

- Copy nova: hero, botão principal com microcopy, urgência, diferencial, promessas corrigidas
  ("Cobre com prova...", "Execução com prova que sustenta a cobrança", "reduzir risco de nulidade",
  selo "PROVA QUE FECHA O CICLO: envio, entrega e leitura"), diagnóstico, oferta, FAQ e LGPD.
- Menu curto fixo: Prova, Como funciona, Caso, Diagnóstico, FAQ (vira botão no celular).
- Agenda rolante: próximos 10 dias úteis, sem fins de semana e feriados, só horários futuros.
  Confirmar fica desabilitado até escolher horário e preencher nome, conselho e UF.
  "Adicionar à agenda" (Google e .ics) só aparece depois de enviar o pedido de confirmação.
- Mensagem pré-preenchida no formato pedido.
- Formulário curto alternativo (nome, conselho, e-mail, telefone) com aceite LGPD.
- Caixa tracejada de depoimento removida.
- FAQ em acordeão, bloco LGPD e rodapé legal.
- Barra fixa inferior: o corpo da página ganha espaço com a altura dela, então não cobre conteúdo;
  some no topo, na seção de agendamento e no rodapé.
- Favicon, título, descrição, imagem de compartilhamento (1200x630) e dados estruturados de FAQ.
- Rolagem suave com inércia (Lenis, via CDN) na roda do mouse, trackpad e links do menu, com desconto
  da altura do menu fixo. Desligada automaticamente para quem ativa "reduzir movimento" no sistema.

## Testes feitos (15/12/2026)

- Celular 375 px, tablet e desktop 1280 px: sem rolagem lateral, menu abre e fecha, barra fixa não cobre o fim.
- Agenda: botão bloqueado até horário + dados; mensagem e link do WhatsApp corretos; 24 e 25/12 pulados.
- Acessibilidade: todas as imagens com alt, todos os campos com rótulo, grupos de rádio com setas do teclado,
  link "Pular para o conteúdo", foco visível, respeita "reduzir movimento".
- Peso: cerca de 100 KB no total (sem contar a fonte Poppins do Google).
