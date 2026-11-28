# MEDIA_MANIFEST_V2 - Minimal Barbearia

Data: 2026-11-28. Responsavel: pane-848. Status: 10 imagens geradas e inspecionadas visualmente; prontas para a etapa de integracao.

## Gerador e fronteira

- Todas as imagens finais foram criadas por overclock_media_generate, kind=image, provider=codex-cli (plano ChatGPT; sem chave de API). O retorno confirmou esse provedor, apesar do padrao configurado ser outro.
- O schema foi consultado com describe=true antes da geracao. O CLI ignora aspect/model: as proporcoes foram pedidas no prompt; dimensoes abaixo sao medidas, nao presumidas.
- Quatro referencias foram abertas antes da geracao: assets-originais/thiago.jpg, assets-originais/gustavo.png, assets-originais/referencias-posts/post-01-onde-fica.jpg e assets-originais/referencias-posts/post-03-estrutura.jpg.
- Direcao V2 explicita: preto, branco, grafite e prata/cromo; sem dourado, amarelo ou bege. Ela substitui somente para estes novos assets o acento latao do DESIGN.md anterior.
- Nenhum arquivo antigo de public/images foi alterado ou apagado. Nenhuma rota/componente foi alterado; esta entrega nao troca a previa atual.

## Inventario medido

| Caminho | Dimensoes (px) | Bytes | SHA-256 |
|---|---:|---:|---|
| public/images/v2/thiago-studio.png | 1122 x 1402 | 1595901 | ea1174eef88e30f0ddd7c7afb8341f26b8259e3874d89e8159707052b98189b6 |
| public/images/v2/gustavo-studio.png | 1122 x 1402 | 2133226 | 31bff91ae9f069ba1f3d27af00912b2e75dd4d541b8d01cf0cf919488325b508 |
| public/images/v2/antes-corte.png | 1122 x 1402 | 2215401 | 9c6ed9deca43e7b25fe4cf95f65cdcba9a10274cc02ce6c32aa6fa1f37ffa8be |
| public/images/v2/depois-corte.png | 1122 x 1402 | 2060875 | 5e61058fd41dbc2b9415df084271f7f11e5c49b6b65b7f3ebffa577e698cfd52 |
| public/images/v2/hero-cromo.png | 1672 x 941 | 1735743 | 0a82f445951d6a8b9b67155d5d5c49857cb5efb12901a7efe8aad3ced697b860 |
| public/images/v2/svc-cabelo.png | 1254 x 1254 | 1897291 | 9b726884edfc11530fad160f9fb1deb99a262e2aeb8c22b0018a8681b7acb737 |
| public/images/v2/svc-barba.png | 1254 x 1254 | 2230659 | 07cd89faa4dea869c33ca9a14cbc8fef9f8dc33c26741e3c4b1495d563366e1b |
| public/images/v2/svc-combo.png | 1254 x 1254 | 2093889 | 965a64894e244118cf8743211f70afd79d7d2fa9bb3c451d1451bd3c5dd021d2 |
| public/images/v2/svc-acabamento.png | 1254 x 1254 | 2604329 | 15c7ef360605680e1bb46e19e84598d829b46f17c1b7cfb82fa84109c91ee129 |
| public/images/v2/svc-estetica.png | 1254 x 1254 | 2429305 | f967578848b7503aec8cc04b0bfc27b7d3700496e4d1c1b7d227045a18b5db93 |

## Origem e inspecao visual de cada imagem

### public/images/v2/thiago-studio.png

Referencia: assets-originais/thiago.jpg.

Retrato editorial tratado por IA; cabelos curtos cacheados, sorriso, barba e proporcoes reconheciveis preservados. Fundo preto, recorte branco/prata e roupa preta. Aprovada na abertura visual: sem texto aleatorio, sem marca dagua e sem tom dourado/amarelo/bege.

### public/images/v2/gustavo-studio.png

Referencia: assets-originais/gustavo.png.

Retrato editorial tratado por IA; corte lateral, sorriso, bigode/cavanhaque discreto, textura de pele, brinco e corrente prata preservados. Mesmo estudio visual do Thiago. Aprovada na abertura visual: sem texto aleatorio, sem marca dagua e sem tom dourado/amarelo/bege.

### public/images/v2/antes-corte.png

Referencia: Geracao original por IA.

Homem ficticio, cabelo crescido e barba sem acabamento. Sem deformacoes faciais graves. Aprovada na abertura visual: sem texto aleatorio, sem marca dagua e sem tom dourado/amarelo/bege.

### public/images/v2/depois-corte.png

Referencia: public/images/v2/antes-corte.png (imageUrl).

Mesma pessoa, pose, capa, enquadramento e iluminacao do antes. Degrade limpo, topo alinhado e barba desenhada. Aprovada na abertura visual: sem texto aleatorio, sem marca dagua e sem tom dourado/amarelo/bege.

### public/images/v2/hero-cromo.png

Referencia: Geracao original por IA.

Maquina e navalha em cromo/prata sobre pedra preta; ampla area escura livre a esquerda. Aprovada na abertura visual: sem texto aleatorio, sem marca dagua e sem tom dourado/amarelo/bege.

### public/images/v2/svc-cabelo.png

Referencia: Geracao original por IA.

Tesoura e maquina prateadas sobre preto. Aprovada na abertura visual: sem texto aleatorio, sem marca dagua e sem tom dourado/amarelo/bege.

### public/images/v2/svc-barba.png

Referencia: Geracao original por IA.

Shavette prateada e pincel com cabo preto. Aprovada na abertura visual: sem texto aleatorio, sem marca dagua e sem tom dourado/amarelo/bege.

### public/images/v2/svc-combo.png

Referencia: Geracao original e edicao por IA com a propria imagem como referencia.

Kit corte e barba em aco/cromo, com pequeno recipiente de vidro fume. Aprovada na abertura visual: sem texto aleatorio, sem marca dagua e sem tom dourado/amarelo/bege.

### public/images/v2/svc-acabamento.png

Referencia: Geracao original por IA.

Macro de detailer prateado com dentes e parafusos definidos. Aprovada na abertura visual: sem texto aleatorio, sem marca dagua e sem tom dourado/amarelo/bege.

### public/images/v2/svc-estetica.png

Referencia: Geracao original por IA.

Toalha preta dobrada e frasco preto sem rotulo com bomba cromada sobre pedra escura. Aprovada na abertura visual: sem texto aleatorio, sem marca dagua e sem tom dourado/amarelo/bege.

## Validacao e uso

- Todas as 10 imagens foram abertas individualmente com view_image, o visualizador local disponivel nesta sessao (nao ha read_file visual exposto). Retratos foram comparados visualmente com os originais; isso nao representa verificacao biometrica.
- Validacao fresca via Node + sharp: assinatura/formato PNG, decodificacao integral em pixels e largura minima >=600 para retratos/comparativo/hero ou >=512 para miniaturas. Resultado: VALID_PNG_COUNT=10; exitCode=0.
- SHA-256 calculado sobre os bytes finais por node:crypto. Retratos/comparativo sao aproximadamente 4:5, hero aproximadamente 16:9, miniaturas 1:1.
- Antes/depois e ilustrativo e inteiramente gerado por IA. Na interface, exibir o rotulo: Demonstracao ilustrativa gerada por IA. Nao atribuir o trabalho a cliente real, Thiago ou Gustavo, nem prometer resultado real.
- Os retratos sao tratamentos editoriais por IA baseados em fotografias reais; nao sao uma nova sessao fotografica real.
- Preservar rostos/cabelo no recorte responsivo. Nao colocar texto sobre rostos. O hero possui area livre a esquerda. Recomenda-se otimizacao de entrega pelo pipeline de imagens da aplicacao, mantendo estes PNGs como matrizes.
- Gate desktop/mobile da pagina deve ocorrer na etapa de integracao: esta tarefa entrega somente midia e nao modifica UI.

## Ocorrencias durante geracao

Algumas chamadas codex-cli terminaram com exit 0 sem salvar imagem (Reading additional input from stdin...). Foram repetidas com o mesmo provedor ate obter arquivo valido. Uma saida temporaria com conteudo de antes-corte chegou ao nome thiago-studio durante chamadas concorrentes: o conteudo foi conferido, classificado como antes-corte e o retrato do Thiago foi gerado novamente em chamada isolada com a referencia correta. As imagens finais deste inventario foram abertas apos as correcoes. O kit combo foi editado para incluir vidro fume e reinspecionado.

## Correcao localizada F-04 (2026-11-28)

- Thiago: suavizada somente a transicao externa da orelha na borda direita da imagem com queda de iluminacao em direcao ao fundo #050505, usando Pillow/NumPy; sem regeneracao por IA.
- Inspecao com view_image: retrato completo e recorte da orelha ampliado 4x; halo rigido removido, preservando a textura interna.
- Comparacao com os pixels anteriores: 6043 pixels alterados, todos dentro de x=750..837, y=461..649 (coordenadas inclusivas, origem zero). Pixels fora dessa regiao e do rosto/olhos/sorriso/barba identicos. PNG RGB 1122 x 1402 preservado.
- Inventario acima atualizado com bytes e SHA-256 finais. Gate de pagina desktop/mobile permanece a cargo da integracao; esta correcao altera somente a matriz fotografica.

## Versoes em cor natural — pane-862 (2026-11-28)

Status: entrega completa, 4 de 4 imagens prontas. A imagem depois-corte-color.png foi concluida pelo pane-864 com codex-cli apos erro de cota do google-image.

### Gerador e referencias

- Consultados `overclock_list({kind:"media_providers"})` e `overclock_media_generate({kind:"image",describe:true})`.
- As tres primeiras imagens foram geradas por `overclock_media_generate`, provedor efetivo `agy-cli`, o padrao configurado no aplicativo. Nao foi trocado o provedor.
- Thiago: `assets-originais/thiago.jpg` para identidade e cor, `public/images/v2/thiago-studio.png` para enquadramento. Inspecao visual: rosto, sorriso, cabelo cacheado e barba reconheciveis; pele naturalmente colorida, roupa escura e fundo grafite com transicao suave, sem halo branco de recorte.
- Gustavo: `assets-originais/gustavo.png` para identidade e cor, `public/images/v2/gustavo-studio.png` para enquadramento e o novo retrato colorido de Thiago para continuidade de iluminacao. Inspecao visual: sorriso, cabelo, expressao, brinco e corrente reconheciveis; pele natural e fundo escuro sem halo rigido. Comparacao visual, nao verificacao biometrica.
- Antes: `public/images/v2/antes-corte.png` para identidade ficticia, pose 3/4 e cabelo crescido/barba por fazer. Inspecao visual: cabelo castanho e pele naturais, sem tratamento P&B/sepia, sem halo rigido. Continua sendo demonstracao ilustrativa gerada por IA.
- Depois (concluido pelo pane-864): referencias `public/images/v2/antes-corte-color.png` para identidade, cor e iluminacao e `public/images/v2/depois-corte.png` para fade/topo texturizado/barba desenhada. Google-image retornou 429 por cota. O fallback autorizado codex-cli gerou o arquivo com as duas referencias, apos uma primeira chamada sem arquivo. Provedor efetivo confirmado pelo retorno: codex-cli.
- As referencias sao enviadas pelo agy-cli sem papeis character/style/object separados, conforme nota do retorno. Os prompts explicitaram o papel de cada imagem.

### Inventario final medido

| Caminho | Dimensoes | Bytes | SHA-256 | Pixels com amplitude RGB >12 | Amplitude RGB media |
|---|---:|---:|---|---:|---:|
| public/images/v2/thiago-studio-color.png | 1122 x 1402 | 2138626 | 7c8f19333ba5c52a7dddf38e9aa450acf75149e563582d4f62501ef60aecb96c | 19.301% | 17.841 |
| public/images/v2/gustavo-studio-color.png | 1122 x 1402 | 1886258 | f7678b44101af7b156fc6b7db26c2b6ead28dafd467ec002c23263a751a07fac | 33.156% | 28.444 |
| public/images/v2/antes-corte-color.png | 1122 x 1402 | 2768733 | 8287419a297508f76c230dfd841ff5492637d478c21bcffc184ae49c544104b4 | 45.441% | 20.538 |
| public/images/v2/depois-corte-color.png | 1122 x 1402 | 2625119 | 66bdd367b55c60a6463784ed2d28ade5b50b8223cb509ab884521eb6f0a011cf | 38.502% | 22.227 |

### Validacao e fronteira

- Node + sharp decodificou integralmente os tres PNGs finais RGB/sRGB, 3 canais. A verificacao exigiu formato PNG, 1122 x 1402 e mais de 5% dos pixels com `max(R,G,B)-min(R,G,B)>12`, evitando aceitar ruido minimo de cromaticidade como colorizacao. Validacao inicial das tres imagens: exitCode=0. A verificacao final do conjunto completo pelo pane-864 consta abaixo.
- Thiago teve o canal alfa removido; o antes foi recortado proporcionalmente pelo centro a partir de 1024 x 1024 e redimensionado para 1122 x 1402, aproximadamente 4:5, sem distorcao. Gustavo manteve as dimensoes originais geradas.
- Todos os tres arquivos finais foram abertos novamente individualmente em `view_image` depois da normalizacao. Nao existe ferramenta visual `read_file` exposta nesta sessao; `view_image` foi o equivalente local disponivel. Rosto/cabelo, cor natural e transicoes do fundo foram conferidos nas versoes finais.
- Nenhum preview, componente, rota ou DESIGN.md foi editado por este pane. Somente estes tres novos assets e este manifesto foram alterados. As imagens P&B anteriores foram preservadas.
- Gate de pagina desktop/mobile fica para a integracao; esta entrega e somente de midia. Retratos sao tratamentos editoriais por IA baseados em fotos reais, nao novas sessoes fotograficas. Manter rotulo de demonstracao ilustrativa gerada por IA no antes/depois.

### Conclusao do depois colorido - pane-864 (2026-11-28)

- Arquivo: `public/images/v2/depois-corte-color.png`; provedor efetivo `codex-cli` via `overclock_media_generate`, duas referencias. Google Image recusou por cota (429); a alternativa estava autorizada no briefing.
- PNG sRGB, 1122 x 1402, 3 canais RGB, sem alpha; 2625119 bytes. SHA-256: `66bdd367b55c60a6463784ed2d28ade5b50b8223cb509ab884521eb6f0a011cf`. Normalizado com sharp, fundo de flatten #0a0a0a, mantendo as dimensoes geradas.
- Cromaticidade: 38.501593% dos pixels com max(R,G,B)-min(R,G,B)>12; amplitude RGB media 22.226872. Validacao individual: `VALID_COLOR_PNG_COUNT=1`, exitCode=0.
- Inspecao final em view_image, individual e lado a lado com antes-corte-color.png: tracos do rosto, olhos castanhos, sinal na bochecha e cor natural reconheciveis; fade limpo, topo texturizado e barba alinhada. Fundo escuro suave e sem halo rigido. Comparacao visual, nao verificacao biometrica.
- A pendencia foi resolvida. Mantem-se o rotulo de demonstracao ilustrativa gerada por IA no antes/depois. Nenhum preview, DESIGN.md ou outro retrato foi editado nesta complementacao.
- Verificacao final fresca do conjunto: `VALID_COLOR_PNG_COUNT=4; MISSING_COLOR_PNG_COUNT=0; PROTECTED_FILES_UNCHANGED=6`, exitCode=0. Os seis arquivos protegidos conferem com os SHA-256 capturados antes da geracao.

## Thiago com camiseta preta basica - pane-869 (2026-11-28)

- Substituido o blazer por camiseta preta lisa de algodao fosco com gola redonda simples; sem paleto, jaqueta, gola de camisa ou lapelas.
- Gerado por `overclock_media_generate`, provedor efetivo `codex-cli`, com duas referencias: `public/images/v2/thiago-studio-color.png` anterior e `assets-originais/thiago.jpg`. O retorno confirmou duas imagens de entrada e o provedor solicitado.
- Normalizado via sharp para PNG sRGB, 1122 x 1402, 3 canais RGB, sem alpha, fundo de flatten #0a0a0a. Bytes: 2138626. SHA-256: `7c8f19333ba5c52a7dddf38e9aa450acf75149e563582d4f62501ef60aecb96c`.
- Cromaticidade medida: 19.301431% dos pixels com max(R,G,B)-min(R,G,B)>12; amplitude RGB media 17.841289. Requisito >12% atendido. Validacao fresca: `VALID_COLOR_PNG_COUNT=1`, exitCode=0.
- Inspecao visual do PNG final em view_image: apenas camiseta preta normal; rosto, sorriso, cabelo cacheado curto, bigode/barba e tom de pele reconheciveis em relacao ao original. Fundo preto/grafite suave, sem halo rigido. Enquadramento aproximadamente 4:5 e luz de estudio compativeis com Gustavo. Comparacao visual, nao garantia biometrica de identidade ou de pixels faciais identicos apos geracao.
- Fronteira: somente este retrato e este manifesto editados; nenhuma alteracao em HTML, CSS ou DESIGN.md. Gate de pagina desktop/mobile permanece com a integracao, pois esta entrega troca apenas a matriz fotografica.
