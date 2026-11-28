# MEDIA_MANIFEST - Minimal Barbearia

Etapa 1 de midia concluida conforme orientacao revisada do piloto. Todos os caminhos solicitados existem. O segundo comparativo e PROVISORIO, conforme fallback autorizado; nao representa transformacao de cabelo/barba.

## Fontes e limites
Consultados SPEC.md (1 e 2.2), FRONTEND-RULES.md, cofre README/PLAYBOOK e referencias visuais.txt. Logo, retratos e seis posts inspecionados. Originais intactos, confirmados por SHA-256. Nenhuma alteracao em SPEC.md, DESIGN.md, src/, prisma/, package.json ou cofre.

## Originais tratados deterministicamente - nao gerados por IA
- public/images/thiago-editorial.png: revisado no F2 abaixo; fonte real 150x150, recorte segmentado e fundo obsidian, saida 640x800. Sem geracao facial.
- public/images/gustavo-editorial.png: revisado no F2 abaixo; fonte real 800x800, recorte segmentado e fundo obsidian, saida 640x800. Sem geracao facial.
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
| public/images/thiago-editorial.png | 640x800 | 169526 | f3ba34566b2906e12aa66683050dbd3e29ca6c7fa592ec5ff9f00ff1f4f6ead3 |
| public/images/gustavo-editorial.png | 640x800 | 328370 | 4627286363e1ec4de5913b4da32f20dcfa5bdaa306f714847f2227eaf61e0ae0 |
| public/images/hero-barbearia.png | 1376x768 | 1864836 | aae372a546f6c735a2c2c7e38e0ad3fee3d315a3c1ac46bbc5d198e8d3b2d993 |
| public/images/espaco-minimal.png | 1672x941 | 1866687 | 4fb7476cda5260a8255dc75a615691a65aa058c6bc9f9b1dff07c366c761c952 |
| public/icons/icon-192x192.png | 192x192 | 17435 | 9990e2ab973a6b7380ddfacb5d434d9400bb13cd05e910adf37aa762ba0fd321 |
| public/icons/icon-512x512.png | 512x512 | 64900 | eb87a63ac1fa638d7f1d41f71058f651a8da3a782814dd63286268af63efb143 |
| public/icons/apple-touch-icon.png | 180x180 | 15775 | 5eef0660279f2946f07ec5c6d411f5cf9fca5deaf6af0b82543ccac186356b0e |
| public/images/antes-depois-1-antes.png | 1086x1448 | 2025211 | 86900a4b55144de44911b9fb28116047dfaba125ee8ce68cb377a0949dfc8dec |
| public/images/antes-depois-1-depois.png | 1086x1448 | 2081433 | 5978798d3200fea52f7e36ff3d661c14b70fb0d0f9344795e851957a70476dbd |
| public/images/antes-depois-2-antes.png | 1086x1448 | 2041777 | 04fc0c8540c141b8d086b618add66caf279156a36a101991527f36d71172b209 |
| public/images/antes-depois-2-depois.png | 1086x1448 | 1804972 | 402975d8a7046fae6f8efa0e5d8e4d16f2da444763640018e0c288b3abd63d30 |

## Revisao F2 ? retratos reais em fundo escuro (2026-11-27)

Esta secao substitui o metodo anterior de upscale 1024x1024 + vinheta dos dois retratos. Fronteira da revisao: somente os dois PNGs e este manifesto; originais, logo, icones, frontend, design system e cofre preservados.

### Tentativa de restauracao de Thiago e rejeicao
Foi executado `overclock_media_generate`, provider `codex-cli`, com `assets-originais/thiago.jpg` como unica referencia e instrucao de preservar 100% fisionomia/olhos/nariz/boca/barba/cabelo. A imagem retornou em arquivo temporario `minimal-thiago-restoration-candidate.png` fora do workspace. Comparacao visual com a fonte rejeitou o candidato: mudou detalhes dos olhos, dentes, barba e roupa, apesar da nitidez maior. Nenhum pixel dessa geracao entrou na entrega. Adotado o fallback fotografico deterministico autorizado.

### Metodo exato dos dois retratos
- Python 3.12, Pillow, NumPy, rembg + ONNX Runtime CPU; modelo `u2net_human_seg` (segmentacao de pessoa; nao gera rosto). Fonte RGB original, sem warp, face swap, preenchimento generativo ou modificacao de geometria.
- Matte na resolucao original: `remove(source, session=new_session('u2net_human_seg'), only_mask=True)`; `MinFilter(3)`; GaussianBlur de 0.55 px em Thiago / 0.7 px em Gustavo; alfa `clip((mask/255 - 0.14)/0.82, 0, 1)`. Em Thiago, primeira e ultima coluna com alfa zero para remover residuos claros no limite do quadro.
- Descontaminacao apenas da transicao: RGB multiplicado por `1 - 0.35 * 4*a*(1-a)`; rosto opaco preservado. Redimensionamento uniforme para 640x640 com Lanczos; UnsharpMask radius=0.65 / percent=55 / threshold=4. Sem esticar os eixos separadamente. Composicao em (0,160) sobre tela 640x800, permitindo mais respiro e rosto menor que na versao 1024x1024.
- Fundo em pixels, x/y normalizados pela tela: base RGB (10,10,10); gradiente `g = exp(-2 * (((x-.5w)/(.65w))^2 + ((y-.35h)/(.65h))^2))`, adicao `g*(10,10,12)` ate #141416; brilho quente discreto `q=.035*exp(-2*(((x-.7w)/(.35w))^2+((y-.42h)/(.3h))^2))`, adicao `q*(200,169,126)`. Composicao por alfa suave, PNG RGB opaco.

### Comparativo visual inspecionado
Os dois comparativos completos foram abertos lado a lado, original a esquerda em mesma escala facial e final a direita, incluindo cabelo, orelhas e ombros. Fundo cinza substituido; sem halo cinza amplo ou corte da cabeca. Luz clara preexistente no ombro de Gustavo pertence a roupa original e foi preservada. Face, expressao, sinais, olhos, nariz, sorriso e barba permanecem os da fonte. Retratos finais tambem conferidos em tamanho reduzido de 240 px de largura (uso de celular).

| Pessoa | Original preservado | Final fotografico |
|---|---|---|
| Thiago | ![Thiago original](assets-originais/thiago.jpg) | ![Thiago final](public/images/thiago-editorial.png) |
| Gustavo | ![Gustavo original](assets-originais/gustavo.png) | ![Gustavo final](public/images/gustavo-editorial.png) |

**Limite de nitidez:** Thiago continua derivado de apenas 150x150 pixels. O novo enquadramento reduz a ampliacao de 6.83x para 4.27x e preserva a identidade; nao recupera detalhes inexistentes. Em escala de card a leitura e melhor, mas uma inspecao ampliada continua mostrando a baixa resolucao da fonte. Nao alegamos resolucao facial nativa de 640 px nem equivalencia de nitidez com Gustavo. Para nitidez fotografica em tela grande sem inventar rosto, e necessaria foto original maior. A aprovacao final do F2 cabe ao QA com essa limitacao explicita.

### Evidencia medida apos a revisao
Ambos PNGs passaram `Image.verify()`, RGB, 640x800 e largura natural >=600. Hashes finais constam no inventario acima. SHA-256 dos originais, iguais antes/depois:
- Thiago: `a8ac750ce5be747288ae17d2d3439a9c405586622b82c6862995c347fa9a3132`.
- Gustavo: `fbc17df313961a86d551e36f6090e7532bb3d329f220cdbdba54bde43709fe7a` (comparacao automatica sem distinguir caixa).

Gate desta entrega limitado a midia: nao altera dobras nem UI; gate da pagina completa desktop/mobile continua com o frontend/QA.
