# Antes de publicar o app: riscos, marca e direitos

Hoje o laboratório é um **material didático** para uso pessoal. Este documento lista o que precisa
mudar e o que precisa ser avaliado para que um dia ele seja lançado como app para outras pessoas.

> **Aviso:** isto não é parecer jurídico. Os pontos de marca, direito autoral e licença devem ser
> confirmados com um advogado de propriedade intelectual antes de qualquer lançamento, principalmente
> se houver cobrança, loja de apps ou divulgação comercial.

## Resumo: o que bloqueia o lançamento hoje

| # | Ponto | Risco | O que fazer |
|---|---|---|---|
| 1 | Nome "Redragon M711" no app e no atalho | uso de marca alheia, aparência de app oficial | renomear (ex.: "M711 Lab") e usar a marca só para indicar compatibilidade |
| 2 | Presets "Clinicorp" e "Avaí" | marcas de terceiros sem autorização | trocar por nomes genéricos ("Laranja fixo", "Azul e branco") |
| 3 | Repositório sem licença | ninguém pode reutilizar o código legalmente; dúvida sobre GPL | escolher e publicar uma licença (veja abaixo) |
| 4 | App sem assinatura nem notarização da Apple | o macOS bloqueia a abertura; usuários aprendem a ignorar alertas | Developer ID + notarização |
| 5 | Gravação na memória do mouse | aparelho inutilizado, perda de garantia, reclamação de consumidor | avisos claros, termos de uso, backup obrigatório, sem modo "avançado" |
| 6 | API local sem autenticação | outro programa do usuário controla o mouse | token por sessão ou app nativo sem servidor HTTP |

## 1. Marca Redragon

**Redragon** e os nomes dos modelos (como **Cobra M711**) são marcas do fabricante. O que isso impacta:

- **Não pode:** usar "Redragon" ou o logotipo como nome, ícone ou identidade do app; usar fotos,
  manuais, telas ou o software oficial da marca; dar a entender que o app é oficial, aprovado ou
  suportado pela Redragon.
- **Em geral pode, com cuidado:** dizer que o app é **compatível com** o mouse Redragon M711, em texto
  simples, como indicação de destino do produto. No Brasil, a Lei de Propriedade Industrial
  (Lei 9.279/1996, art. 132) prevê que o titular não pode impedir que fabricantes de acessórios usem a
  marca para indicar a destinação do produto, desde que com práticas leais de concorrência. Outros
  países têm regras parecidas (*nominative fair use* nos EUA). Confirme com advogado para o seu caso.
- **Inclua um aviso** na página e no app: *"Projeto independente, sem vínculo com a Redragon. Redragon e
  M711 são marcas de seus respectivos titulares."*
- **Lojas de apps** (App Store, Homebrew, sites de download) costumam recusar apps cujo nome ou ícone
  usa marca de terceiros sem autorização.

## 2. Direitos autorais e engenharia reversa

O que fizemos e o que **não** fizemos importa aqui:

- **Não copiamos** software, firmware, imagens ou textos da Redragon e **não descompilamos** o software
  oficial: ele nem foi instalado. Descobrimos o protocolo observando o próprio mouse e lendo projetos
  abertos.
- **Protocolo e mapa de memória** são informações técnicas sobre como o aparelho se comporta. Em muitos
  países, fatos e formatos de comunicação não são protegidos por direito autoral, e a engenharia reversa
  para **interoperabilidade** tem proteção específica (ex.: Diretiva europeia 2009/24/CE, art. 6;
  DMCA §1201(f) nos EUA). No Brasil, a Lei de Software (Lei 9.609/1998) também tem exceções no art. 6.
  O alcance de cada uma depende do caso: confirme com advogado.
- **Termos de uso do software oficial.** Se alguém instalar o software da Redragon para capturar
  pacotes (como sugerimos para o teclado), os termos de uso dele podem proibir engenharia reversa.
  Leia antes e registre o que foi aceito.
- **Firmware:** nunca distribua firmware da Redragon, nem modificado. Isso seria cópia de software
  protegido. O app já bloqueia comandos de firmware e bootloader.

## 3. Licenças de código de terceiros

| Projeto | Licença | Impacto |
|---|---|---|
| [`mouse_m908`](https://github.com/dokutan/mouse_m908) | GPL-3.0 | usamos as **informações** de protocolo, não o código. Se algum trecho for copiado ou traduzido, o app inteiro precisa ser distribuído como GPL-3.0 |
| [`hidapi`](https://github.com/libusb/hidapi) / [`cython-hidapi`](https://github.com/trezor/cython-hidapi) | licença à escolha (GPL-3.0, BSD ou a licença original HIDAPI); confira o `LICENSE` do pacote | ao empacotar o app com a biblioteca, inclua o aviso de licença dela |
| OpenRGB | GPL-2.0 | só consultado; mesmo cuidado do `mouse_m908` |

**Recomendação:** antes de publicar, adicionar um arquivo `LICENSE` ao laboratório. GPL-3.0 é a escolha
mais simples e segura se houver qualquer dúvida sobre código derivado do `mouse_m908`; MIT ou Apache-2.0
só se tudo for escrito do zero. Incluir um arquivo `NOTICE` com os créditos aos projetos acima.

## 4. Responsabilidade com quem usar

- **Risco ao aparelho:** gravar valores errados pode travar o mouse; alterar o aparelho pode anular a
  garantia do fabricante. Isso precisa estar escrito antes do primeiro uso, com aceite explícito.
- **Código de Defesa do Consumidor:** se o app for vendido ou divulgado como produto, quem distribui
  pode responder por dano. Distribuir gratuitamente e "como está" (sem garantia), como fazem as licenças
  open source, reduz o risco, mas não elimina.
- **Suporte:** só declare compatibilidade com modelos testados (hoje, só o M711 com ID `04d9:fc62`). O
  app já recusa outros dispositivos pelo ID; mantenha isso.

## 5. Mudanças técnicas para lançar

**Distribuição no Mac**
- [ ] Trocar o applet AppleScript por um app próprio, com `Info.plist` mínimo: o applet atual declara
      câmera, microfone, contatos, fotos e outros acessos que o app não usa.
- [ ] Assinar com **Developer ID** e **notarizar** na Apple (conta de desenvolvedor paga).
- [ ] Empacotar Python e `hidapi` dentro do app, com versões fixas e *hashes*
      (`pip install --require-hashes`), e gerar uma lista de componentes (SBOM).
- [ ] Instalador com **desinstalador**: remover LaunchAgent, dados e atalho. Serviço em segundo plano
      só se a pessoa pedir.
- [ ] Atualizações assinadas, nunca baixando código solto.
- [ ] Na Mac App Store, o app roda em *sandbox* e precisa de *entitlement* de USB; avaliar se o acesso
      HID funciona nessas condições antes de escolher esse canal.

**Segurança do app**
- [ ] Trocar o servidor HTTP por comunicação interna do app (sem porta aberta), ou exigir um token
      aleatório gerado a cada execução.
- [ ] Tirar `'unsafe-inline'` da CSP, movendo o JavaScript para arquivo próprio.
- [ ] Limitar a frequência de gravação na memória do mouse (proteger o chip) e explicar o desgaste.
- [ ] Remover a rota de leitura livre da memória (`/api/read`) e a restauração de faixas desconhecidas
      da versão para usuários finais.
- [ ] Nunca pedir `sudo`/root: o mouse funciona como usuário comum.
- [ ] Manter Husky, Actions e o *quality gate* do Sonar obrigatórios para o merge.

**Privacidade (LGPD)**
- [ ] Hoje o app não coleta nem envia dados. Se um dia tiver telemetria, relatório de erro ou conta,
      será preciso política de privacidade, base legal e opção de desligar.

## 6. Ordem sugerida

1. Renomear o app e os presets, adicionar o aviso de marca.
2. Escolher a licença e criar `LICENSE` e `NOTICE`.
3. Conversar com advogado sobre marca, engenharia reversa e termos de uso.
4. Fazer as mudanças técnicas da seção 5.
5. Testar em mais de um M711 e, se possível, avisar a Redragon sobre o projeto.
