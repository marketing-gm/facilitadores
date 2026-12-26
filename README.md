# Facilitadores Grupo Mota

Sistema interno da equipe do Grupo Mota: links, calculadoras, Wi-Fi, dados da empresa, RH e benefícios,
num só lugar. Feito em **Next.js 16 (App Router) + React 19 + Tailwind CSS 4**, em TypeScript.

- Repositório: https://github.com/marketing942/facilitadores (branch `main`)
- Publicação: projeto `ferramentas-comercial` na Vercel. Cada push na `main` publica sozinho.

## Como o sistema está organizado

O menu tem **5 grupos**, e cada grupo tem **abas**. Tudo isso sai de um único arquivo,
[`config/tools.tsx`](config/tools.tsx): o menu do topo, a barra de baixo do celular, os cartões da
página inicial e os textos do tutorial guiado se montam sozinhos a partir dele.

| Grupo | Aba | Rota | Dados |
| --- | --- | --- | --- |
| Geral | Regras e Processos | `/regras-e-processos` | banco · `/admin/regras-e-processos` (texto em Markdown, imagens e PDFs enviados para o banco, página HTML opcional num quadro isolado e marcação "restrito", que esconde o documento de quem entra só com a senha do site, e opção "Esconder o texto na página" para documentos que têm só o HTML) |
| Geral | Organograma | `/organograma` | `config/organograma.ts` (cargos, posições e conectores do desenho ORGANOGRAMA.drawio) e `components/organograma/diagrama.tsx` (desenho com zoom e arrastar) |
| Geral | Estrutura Organizacional | `/estrutura-organizacional` | `app/estrutura-organizacional/page.tsx` (esqueleto do Grupo Mota e matriz de BUs x áreas, escritos direto no código) |
| Geral | Wi-Fi | `/wifi` | banco · `/admin/wifi` (dividida por prédio: Luiz Gonzaga e Getúlio Vargas) |
| Geral | Slack | `/slack` | `config/slack.ts` (ordem da página: baixar o app, aviso de passos obrigatórios com os vídeos de notificações e do Google Agenda lado a lado no computador e convite com QR Code gerado do link; os vídeos ficam em `public/slack/`, que só abre com a senha do site, e `/slack/app` leva à loja certa do aparelho) |
| Geral | Dados da empresa | `/empresa` | banco · `/admin/empresa` |
| Geral | Galeria de Prompts | `/prompts` | banco · `/admin/prompts` (colar texto ou enviar .md, e etiquetas) |
| Comercial | Atendimento | `/atendimento` | banco · `/admin/atendimento` |
| Comercial e Marketing | Plano de Indicação | `/indicacoes` | `config/indicacoes.ts`; só a mensagem pronta fica no banco · `/admin/indicacoes` |
| Comercial | Mural de Atendimento | `/mural-de-atendimento` | banco · `/admin/mural-atendimento` (melhores atendimentos do time e "como não fazer", com prints enviados para o banco, link opcional para vídeo e filtros por BU e vendedor) |
| Comercial | Cultura e Squads | `/cultura-e-squads` | banco · `/admin/cultura-squads` (squads, canções coletivas e arquivos da cultura: fotos enviadas para o banco e vídeos por link; vídeos pequenos (até ~3,5 MB, comprimidos) ficam no banco e tocam na página; os pesados entram por link; o ritual de acolhimento é texto fixo em `config/cultura-squads.ts`) |
| Comercial | Apresentações | `/apresentacoes` | banco · `/admin/apresentacoes` (link ou arquivo HTML de até 25 MB, guardado no banco em partes) |
| Comercial | Links Guru | `/links` | API da Guru (`lib/guru.ts`, `lib/catalog.ts`) |
| Comercial | Guru + Stone | `/calculadora` | `components/CalculadoraStone.tsx` |
| Comercial | TON | `/calculadora-ton` | `components/CalculadoraTon.tsx` |
| Comercial | Comissões | `/comissoes` | `config/comissoes.ts` (regras) + `lib/comissoes.ts` (cálculos) |
| Marketing | Jornada do cliente | link externo | `config/tools.tsx` (mapas da jornada do cliente e do ciclo de LTV, hospedados à parte) |
| Marketing | Playbook de marketing | link externo | `config/tools.tsx` (documento no Notion; mesmo link do Manual das marcas por enquanto) |
| Marketing | Manual das marcas | link externo | `config/tools.tsx` (provisório: aponta para o mesmo documento do Playbook; trocar quando houver página própria) |
| Marketing | Links para social media | `/social-media` | banco · `/admin/social-media` |
| Marketing | Redes sociais | `/redes-sociais` | banco · `/admin/redes` |
| RH | RH GM | link externo | `config/tools.tsx` (portal do colaborador no sistema oficial de RH) |
| RH | Livro dos Recordes | link externo | `config/tools.tsx` |
| RH | Como estudar | `/como-estudar` | na própria página |
| RH | Trilhas G4 Skills | `/trilhas` | banco · `/admin/trilhas-g4` |
| RH | Trilhas Internas | `/trilhas-internas` | banco · `/admin/trilhas-internas` |
| RH | Biblioteca | `/biblioteca` | banco · `/admin/biblioteca` (capas em `public/biblioteca/` ou por endereço) |
| Serviços | Food Service | `/food-service` | `config/food.ts` |
| Serviços | Academia | `/academia` | `config/academia.ts` + `public/selfit-unidades.json` |
| Serviços | Saúde | link externo | `config/tools.tsx` |
| Serviços | Autoescola | `/autoescola` | `config/autoescola.ts` + `public/servicos/dirija-logo.jpg` |
| Serviços | Transporte | `/transporte` | `config/transporte.ts` |
| Serviços | Finanças | `/financas` | na própria página |
| Serviços | Educação | `/educacao` | na própria página |
| Serviços | Parceiros | link externo | `config/tools.tsx` |

Endereços antigos que continuam funcionando (`next.config.ts`): `/acessos` e `/ferramentas` (aba removida) → página inicial e
`/parceiros` → site de parceiros.

## Banco de dados (Supabase) e painel administrativo

As abas Regras e Processos, Mural de Atendimento, Cultura e Squads, Wi-Fi, Dados da empresa, Redes sociais, Atendimento, Biblioteca, Galeria de Prompts, Apresentações e Trilhas (G4 e Internas)
leem do **Postgres do Supabase** e são editadas em **`/admin`**, sem mexer no código. Food Service, Academia, Autoescola,
Transporte, Finanças, Metas, Educação, as calculadoras e a Guru **não** usam o banco (a Guru continua vindo da API).

- **Conexão:** `lib/db.ts` usa `DATABASE_URL` (pooler do Supabase, porta 6543). Só o servidor acessa o banco: todas as tabelas
  têm RLS ligado e nenhuma policy, então a chave pública do Supabase não lê nem grava nada.
- **Tabelas:** `supabase/migrations/*.sql`. Para aplicar: `npm run db:migrate`.
- **Leitura:** `lib/data.ts`, com cache por tag. Ao salvar no painel a tag é invalidada e o site já mostra o dado novo.
- **Painel:** `app/admin/`. Os formulários saem de `lib/admin-schema.ts`; para um campo novo, crie a coluna numa migração
  e acrescente o campo ali. As ações estão em `app/admin/actions.ts`.
- **Senhas:** duas, guardadas só como hash scrypt na tabela `settings`: a do **site** (entrada de todo usuário, 24 horas) e a do
  **painel** (que também libera as senhas do Wi-Fi da equipe em `/wifi`). As duas se trocam em `/admin/seguranca`. Sessões em cookie httpOnly, com bloqueio após 5 erros em 15 min.
- **Capas e fotos:** não há upload. Use um caminho em `public/` ou o endereço completo da imagem.

## Pastas

```
app/            uma pasta por aba (a rota é o nome da pasta); page.tsx é a página
  layout.tsx    casca comum: fontes, menu, mira do mouse e tutorial
  globals.css   cores da marca (tokens), classes comuns (accent-button, ghost-button, eyebrow...) e impressão
config/         tipos e constantes das abas, e os DADOS das abas que não usam o banco (Food Service, Academia...)
lib/db.ts, lib/data.ts, lib/auth.ts, lib/admin-schema.ts   banco, leitura com cache, senhas e formulários do painel
supabase/       migrações SQL do banco
components/     peças reutilizadas por várias abas (menu, botões, filtros, calculadoras, tutorial)
lib/            lógica sem tela: API da Guru, catálogo, relógio de Recife
hooks/          hooks de React (localStorage das calculadoras)
public/         imagens e arquivos estáticos (capas, logos, unidades da Selfit)
```

## Como fazer as mudanças mais comuns

**Trocar um texto, link, telefone ou senha das abas ligadas ao banco:** entre em `/admin`. As demais abas (Food Service, Academia, Autoescola, Transporte) ainda se editam no arquivo de `config/`.
Cada arquivo explica no topo o que guarda.

**Criar uma aba nova num grupo:**
1. Crie `app/<rota>/page.tsx`. Use `PageHeader` (`components/page-header.tsx`) para a trilha e o título,
   e copie a estrutura de uma aba parecida (ex.: `app/financas/page.tsx` para uma aba de app,
   `app/food-service/page.tsx` para uma com banner).
2. Acrescente a aba no grupo certo em `config/tools.tsx` (`href`, `label`, `title`, `description`, `icon`).
   Pronto: menu, página inicial e tutorial já mostram.
3. Se os dados forem mudar com frequência, ponha-os num arquivo novo em `config/`.

**Aba que só abre um site de fora:** em `config/tools.tsx`, use a URL completa no `href` e `externo: true`
(veja Parceiros, Saúde e Livro dos Recordes). Ela abre em nova aba e ganha a setinha ↗.

**Novo grupo:** acrescente em `GROUPS` (`config/tools.tsx`). A barra de baixo do celular comporta
5 grupos em 320px; um sexto exige rever `components/Navbar.tsx`.

**Livro da Biblioteca:** capa em `public/biblioteca/<slug>.jpg` e uma entrada em `config/biblioteca.ts`.

**Unidades da Selfit:** `public/selfit-unidades.json` foi baixado do site da Selfit
(`/unidades/listar`). Baixe de novo quando abrirem unidades. As de Caruaru ficam também em `config/academia.ts`.

## Regras que valem para o sistema todo

- **Identidade visual:** Grupo Mota, com tema escuro (padrão) e claro: azul-marinho `#081b40` e branco, fonte Poppins nos títulos, logos em
  `public/logos/` (use `components/brand-logo.tsx`). Use as cores do tema (`accent`, `accent-light`, `surface`,
  `line`...), definidas em `app/globals.css`. Não use cores novas nos botões das abas.
- **Celular primeiro:** toda tela nova precisa funcionar em 320, 375, 414 e 768px, sem rolagem para
  o lado, com botões de pelo menos 40px de altura e modais dentro da tela.
- **Tutorial guiado** (`components/tour.tsx`): abre no primeiro acesso de cada navegador e pelo botão
  "?" do topo. Os passos apontam para elementos com `data-tour="..."` no menu e na página inicial;
  não remova esses atributos.
- **Conteúdo de terceiros:** a Biblioteca e as Trilhas Internas só têm catálogo e link para o Notion.
  PDFs de livros, vídeos e senhas que estão no Notion **não** vêm para cá: o sistema abre sem login.
- **Selo "Provavelmente ativa"** (Food Service): calculado no navegador, no fuso de Recife
  (`lib/horario.ts`), a partir das janelas de horário em `config/food.ts`.

## Links de pagamento Guru

Os dados vêm direto da API do Digital Manager Guru, sem planilha nem cadastro manual: toda oferta
ativa aparece sozinha.

1. `lib/guru.ts` lê `/products` e `/products/{id}/offers` (~280 chamadas por sincronização).
   Acompanha `x-ratelimit-remaining` e pausa antes de estourar a cota de 360 chamadas/minuto.
2. `lib/catalog.ts` monta a lista da tela (marca, valor, parcelas, destaque) e guarda em cache por
   10 minutos (`unstable_cache`). Produtos em destaque: `config/destaques.ts`.
3. O botão **Atualizar agora** (`app/links/actions.ts`) limpa o cache e busca a Guru de novo.
4. `GET /api/links` devolve o mesmo catálogo em JSON.

As calculadoras não usam banco nem API: cada pessoa calcula no próprio navegador, e os últimos valores
ficam no `localStorage` dela (`hooks/useLocalStorage.ts`).

## Rodar localmente

```bash
npm install
cp .env.example .env.local   # GURU_API_TOKEN (Links Guru) e DATABASE_URL (Supabase)
npm run dev                  # http://localhost:3000
npx eslint . && npx tsc --noEmit && npm run build   # antes de subir
```

## Publicar

A `main` publica sozinha na Vercel. As variáveis `DATABASE_URL` e `GURU_API_TOKEN` precisam estar cadastradas na Vercel. Antes de cada envio, guarde um backup do estado anterior
(branch `backup/pre-<assunto>-<data>` e tag com o mesmo nome) para poder voltar se precisar.
