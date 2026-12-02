# Paraná Laser Copy

Projeto institucional em Next.js para substituir o site atual em WordPress por uma base mais moderna, rápida e preparada para SEO local.

## Guia rapido de execucao

- Passo a passo para novas funcoes: PASSO-A-PASSO-NOVA-FUNCAO.txt

## Stack

- Next.js com App Router
- TypeScript
- Tailwind CSS v4

## Estrutura do projeto

- `src/app`: rotas e paginas do site
- `src/components`: componentes reutilizaveis de interface
- `src/lib`: dados e configuracoes de conteudo
- `public`: arquivos estaticos (imagens, robots, sitemap)

## Fluxo simples (sem export estatico)

- `npm run dev`: desenvolvimento local
- `npm run build`: gera build de producao
- `npm run start`: sobe o servidor Next.js em producao

Nao usamos pasta `out/` nem `next export`.

## O que já está pronto

- Home institucional com identidade visual própria
- Páginas indexáveis para serviços, produtos, projetos, quem somos e contato
- Metadata por página
- JSON-LD de LocalBusiness
- sitemap.xml e robots.txt servidos como arquivos estaticos na raiz de public

## Desenvolvimento

```bash
npm run dev
```

## Aviso de atendimento

O modal em `src/components/site-notice-modal.tsx` informa que, a partir de
7 de novembro de 2026, não haverá atendimento aos sábados devido à adoção da
escala 5x2. O atendimento permanece de segunda a sexta-feira, das 9h às 18h.

O aviso está ativo em todas as páginas e pode ser fechado pelos botões ou pela
tecla Escape. Para desativá-lo, altere `siteNoticeEnabled` para `false` em
`src/app/layout.tsx`.

## Build de produção

```bash
npm run build
```

## Integração futura com assistentes de IA (Orça Fácil)

O projeto já oferece uma API para que um assistente conectado consulte o catálogo
atual e calcule orçamentos com as mesmas regras da calculadora:

- `GET /api/orcafacil/catalog`: materiais, acabamentos, produtos especiais,
  tarifas e unidades vigentes.
- `POST /api/orcafacil/quote`: recebe um ou mais itens estruturados e retorna
  valores por item, subtotal e total.
- Contrato OpenAPI: [public/orcafacil-openapi.json](./public/orcafacil-openapi.json).

O cálculo compartilhado pela calculadora e pela API fica em
`src/lib/orcamento-calculation.ts`. A API não interpreta texto livre: o
assistente deve converter o pedido do cliente para os códigos e campos do
contrato. A descrição de cada material e sua tarifa devem ser obtidas do
catálogo, não memorizadas no prompt ou recalculadas pelo modelo.

### Fluxo esperado do assistente

1. Entender o pedido em linguagem natural e consultar o catálogo quando
   necessário.
2. Identificar quantidade, tamanho, unidade, material, impressão e acabamentos.
   Para produtos especiais, identificar o código do produto e a quantidade.
3. Perguntar ao cliente pelos dados ou escolhas que faltarem; não assumir opções
   que alterem o preço.
4. Enviar os itens para `POST /api/orcafacil/quote` conforme o OpenAPI.
5. Se a API responder com erro, explicar o problema e pedir correção. Nunca
   inventar um preço nem apresentar um orçamento não calculado pela API.
6. Se `ok` for `true`, apresentar os itens, valores, mínimos aplicados e total
   retornados. A resposta é uma estimativa segundo as regras e preços atuais.

### Próximos passos antes de disponibilizar

1. Fazer a revisão de segurança da API e confirmar limites/proteções adequados
   para o ambiente de hospedagem.
2. Publicar a versão do site e confirmar que o catálogo, a cotação e o arquivo
   OpenAPI estão acessíveis no domínio de produção.
3. Escolher a plataforma de IA. Cada plataforma precisa ser configurada
   separadamente para usar o contrato OpenAPI; a publicação do site, sitemap ou
   catálogo não faz com que todas as IAs chamem a API automaticamente.
4. Registrar as operações de catálogo e cotação como ferramentas/ações nessa
   plataforma, usando o domínio de produção como servidor.
5. Testar pedidos completos, dados ausentes, combinações inválidas, produtos
   especiais e pedidos com vários itens. Confirmar que o assistente repassa os
   valores devolvidos pela API sem alterá-los.
6. Após mudanças de preço ou regra, validar o build e os testes, publicar a
   atualização e repetir os testes de integração.

As páginas e os dados públicos podem ajudar buscadores e algumas IAs a
encontrarem os serviços, mas uma busca online, por si só, não configura uma
ferramenta de orçamento. Para o assistente efetivamente cotar durante a
conversa, a plataforma escolhida deve permitir a integração com a API.

## Impressão UV no Orça Fácil

Na calculadora e no chat, peças com área individual de até 560 cm²
(0,056 m², equivalente a 20 × 28 cm), inclusive, têm somente a impressão UV
cobrada em dobro: R$ 190/m² em vez de R$ 95/m². O limite é pela área, portanto
formatos como 10 × 50 cm também entram na regra, independentemente da quantidade.

Acima desse limite, a impressão UV permanece em R$ 95/m². Materiais,
acabamentos, verso e produtos especiais com preço fixo continuam com suas
regras anteriores. O mínimo por item é de R$ 70 para lona/banner e R$ 60 para
os demais materiais.

## Adesivos pequenos no Orça Fácil

Na calculadora e no chat, adesivos com impressão eco-solvente de até 25 cm²
por peça (0,0025 m²), inclusive, recebem 40% de acréscimo nos custos por m²:
material, impressão e acabamentos por área. Isso inclui 3 × 3, 4 × 4 e 5 × 5 cm,
além de formatos como 2,5 × 10 cm. A quantidade e a margem de corte não entram
na comparação com o limite. O acréscimo substitui, sem acumular, os 40% anteriores
para esses adesivos. Impressão UV, banners e adesivos sem impressão não mudam.

Nos adesivos de vinil, a área faturada considera 0,3 cm de margem em cada dimensão. Peças
menores que 2 × 2 cm mantêm o piso de R$ 0,08 por unidade. O opcional Manuseio
custa R$ 0,95 por unidade para peças menores que 5 × 5 cm e não recebe os 40%.
O mínimo por item permanece em R$ 70 para lona/banner e R$ 60 para os demais.

Para validar a regra de preço:

```bash
node --test src/lib/orcamento-pricing.test.mjs
```

## Próximos conteúdos recomendados

- textos detalhados por serviço e produto
- provas sociais e projetos reais
- imagens finais da marca e dos materiais produzidos
- formulário conectado a CRM, e-mail ou WhatsApp
