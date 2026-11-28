# MEDIA_MANIFEST - Minimal Barbearia

Etapa 1 de midia concluida conforme orientacao revisada do piloto. Todos os caminhos solicitados existem. O segundo comparativo e PROVISORIO, conforme fallback autorizado; nao representa transformacao de cabelo/barba.

## Fontes e limites
Consultados SPEC.md (1 e 2.2), FRONTEND-RULES.md, cofre README/PLAYBOOK e referencias visuais.txt. Logo, retratos e seis posts inspecionados. Originais intactos, confirmados por SHA-256. Nenhuma alteracao em SPEC.md, DESIGN.md, src/, prisma/, package.json ou cofre.

## Originais tratados deterministicamente - nao gerados por IA
- public/images/thiago-editorial.png: fonte assets-originais/thiago.jpg 150x150. Lanczos para 1024x1024, UnsharpMask radius=1.2/percent=65/threshold=4, saturacao 0.88, R x1.015 / B x0.975, vinheta espacial suave para #050505 com protecao ampla do rosto central. Sem deformacao, troca de rosto, remocao de sinais, filtro de beleza ou reconstrucao generativa. A fonte pequena limita a nitidez; upscale nao recupera detalhes ausentes.
- public/images/gustavo-editorial.png: mesmo processo, fonte assets-originais/gustavo.png 800x800. Mesmas proporcoes, rosto, cabelo, sorriso e olhos; vinheta nas bordas e sombras mais profundas, sem recorte da cabeca.
- public/images/logo-minimal.png: fonte assets-originais/logo.jpg 150x150. Conversao luminancia, niveis v<18 para 5 e v>235 para 255, Lanczos 1024x1024, UnsharpMask 0.8/75/3. Mesmo m cursivo e circulo branco. Fundo escuro opaco, sem transparencia. Preserva identidade, mas nao e vetor nem restaura informacao ausente.
- public/icons/icon-192x192.png, public/icons/icon-512x512.png e public/icons/apple-touch-icon.png: Lanczos a partir da logo tratada. Exatos 192x192, 512x512 e 180x180.

## Gerados por IA - ilustracoes, nao fotos reais do estabelecimento/clientes
- public/images/hero-barbearia.png: agy-cli na entrega anterior, 1376x768. Bancada grafite e ferramenta metalica/latao a direita. Area esquerda livre; integrar overlay dark para contraste do titulo. Sem texto ou marca inventada.
- public/images/espaco-minimal.png: codex-cli, 1672x941. Interior dark com duas poltronas pretas e espelhos iluminados em latao. Sem pessoas, logos ou texto. Exibir como imagem ilustrativa e substituir por foto real futuramente.
- public/images/antes-depois-1-antes.png: codex-cli, homem ficticio com cabelo/barba crescidos, 1086x1448.
- public/images/antes-depois-1-depois.png: codex-cli, uma referencia recebida via -i (sem papel character/style/object), usando o ANTES acima. Mesma pessoa, pose 3/4 para esquerda, expressao, roupa, camera e luz visualmente consistentes; alteracao no degrade e contorno da barba. Comparativo ilustrativo gerado por IA, NAO prova real de cliente.
- public/images/antes-depois-2-antes.png: codex-cli, segundo homem ficticio 3/4 para direita, 1086x1448.

## Fallback provisorio autorizado
- public/images/antes-depois-2-depois.png: derivado deterministicamente do segundo ANTES, sem alterar cabelo, barba ou geometria. Contrast=1.035, Color=0.93, UnsharpMask radius=0.8/percent=35/threshold=3. Mesmo tamanho e alinhamento exato. E uma previa de tratamento tonal, NAO um resultado de corte social ou barboterapia.
- Na integracao, este segundo par DEVE ser identificado como "Previa provisoria - tratamento de imagem" ou substituido por fotos reais antes de apresentar resultados. Nao atribuir aos profissionais, nao chamar de cliente real nem prometer transformacao inexistente. O par 1 requer rotulo "Demonstracao ilustrativa gerada por IA".

## Tentativas e historico de rejeicao
Nesta revisao nao foi usado google-image. Codex gerou espaco, primeiro par e segundo ANTES. A edicao do segundo DEPOIS falhou: CLI exit 0 sem salvar imagem. Foi tentado grok-cli com o segundo ANTES como referencia; falhou HTTP 429 Too Many Requests / resource-exhausted. Aplicado o fallback deterministico autorizado, sem bloquear a entrega.
Na entrega anterior, google-image nao gerou nem cobrou por falta de confirmacao adicional e agy-cli esgotou cota. Candidato antigo de Thiago reprovado por mudanca facial; pedido antigo de logo devolveu interior com marca inventada. Ambos foram documentados e removidos de public/images/rejected/. A pasta rejected nao existe mais.

## Inspecao e verificacao
Todos os 12 PNG foram abertos visualmente: sem texto aleatorio/marca inventada, arquivo vazio ou deformacao evidente; cabecas inteiras e olhos legiveis. Rostos reais tratados sem geracao facial. Os 12 passaram Image.verify(), verificacao PNG, dimensoes esperadas e bytes>0; 3 icones exatos. Pares tem dimensoes iguais; segundo par usa mesmos pixels/geometria com grade tonal.
Fontes logo/Thiago/Gustavo conferidas por SHA-256 contra leitura inicial. Gate da pagina desktop/mobile pertence ao frontend/validador; este trabalho entrega midia e nao aprova a pagina completa.
O repositorio Git foi inicializado pela equipe durante a tarefa. Entrega registrada com pathspec limitado ao manifesto e aos 12 PNG solicitados; outros arquivos nao incluidos.

## Inventario medido
| Caminho | Dimensoes | Bytes | SHA-256 |
|---|---|---:|---|
| public/images/logo-minimal.png | 1024x1024 | 144116 | 085d04bd3a2a32ce717a604209dd4b44427e7f8fc7a383bffd910950fefc0489 |
| public/images/thiago-editorial.png | 1024x1024 | 423220 | 61e6774c8a156ed21badda80760ed941feeec7928f6270ffab912f9734fd815a |
| public/images/gustavo-editorial.png | 1024x1024 | 974804 | cc6421b5a23fa6723e58a88fe190820589d1183c0b17fa747689cfe104e5ab66 |
| public/images/hero-barbearia.png | 1376x768 | 1864836 | aae372a546f6c735a2c2c7e38e0ad3fee3d315a3c1ac46bbc5d198e8d3b2d993 |
| public/images/espaco-minimal.png | 1672x941 | 1866687 | 4fb7476cda5260a8255dc75a615691a65aa058c6bc9f9b1dff07c366c761c952 |
| public/icons/icon-192x192.png | 192x192 | 17435 | 9990e2ab973a6b7380ddfacb5d434d9400bb13cd05e910adf37aa762ba0fd321 |
| public/icons/icon-512x512.png | 512x512 | 64900 | eb87a63ac1fa638d7f1d41f71058f651a8da3a782814dd63286268af63efb143 |
| public/icons/apple-touch-icon.png | 180x180 | 15775 | 5eef0660279f2946f07ec5c6d411f5cf9fca5deaf6af0b82543ccac186356b0e |
| public/images/antes-depois-1-antes.png | 1086x1448 | 2025211 | 86900a4b55144de44911b9fb28116047dfaba125ee8ce68cb377a0949dfc8dec |
| public/images/antes-depois-1-depois.png | 1086x1448 | 2081433 | 5978798d3200fea52f7e36ff3d661c14b70fb0d0f9344795e851957a70476dbd |
| public/images/antes-depois-2-antes.png | 1086x1448 | 2041777 | 04fc0c8540c141b8d086b618add66caf279156a36a101991527f36d71172b209 |
| public/images/antes-depois-2-depois.png | 1086x1448 | 1804972 | 402975d8a7046fae6f8efa0e5d8e4d16f2da444763640018e0c288b3abd63d30 |
