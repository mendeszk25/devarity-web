# Devarity Tools — atualização de interface e páginas de ferramentas

**Instalação:** extraia a pasta `tools/` na raiz do repositório `devarity-web/`, substituindo a pasta `tools/` já existente. Não altere `index.html`, `script.js`, `worker.js` nem CSS da homepage institucional.

- Endereço de publicação: `/tools/` e `/tools/<slug>/` para cada ferramenta.
- Execute com Live Server a partir da **raiz do repositório**. URLs relativas funcionam no navegador.
- HTML + CSS + JavaScript ES modules, sem build nem npm.
- Free / Plus R$ 9,90 / Pro R$ 14,90 são **propostas**. Não há checkout, autenticação, desbloqueio de planos, nem AdSense instalado.
- QR estático, links WhatsApp e ferramentas de imagem usam o novo módulo enhanced-tools.js; demais ferramentas mantêm o runtime original. Conversor de arquivos tem processamento parcial. Juntar PDF tem fila mas não une ainda.
- DOCX → PDF exige motor externo para fidelidade tipográfica. Não apresentar como funcional até a API estar implementada.
- Processamento de imagem via canvas pode eliminar metadados EXIF. SVG não é aceito.
- QR usa um encoder local de código aberto sob licença mantida em `assets/js/vendor-qrcode/LICENSE`.
- As ferramentas funcionais selecionadas para lançamento têm `index,follow` e sitemap atualizado. Juntar PDF e conversor universal permanecem em desenvolvimento e fora da indexação. Valide a branch em navegador e produção antes de publicar.
- Nenhum arquivo é enviado a servidores pelos utilitários locais. Em **Imagens para PDF**, o fluxo usa a impressão do navegador; selecione «Salvar como PDF».
- Não publique publicidade que pareça botão de baixar arquivo. AdSense precisa de aprovação, consentimento e política de privacidade.

## Validação antes do merge

Testar QR PNG/SVG em leitor real, inclusive caracteres UTF-8, Wi-Fi e contatos; testar conversão em Chrome/Firefox/Safari, transparência, recorte, lote e ZIP; confirmar HTTP 200, canonical, favicon, robots e sitemap em produção. Limites de lote: dez imagens, 18 MB por arquivo, até 24 megapixels na saída. Não há logo sobreposta no QR nem Web Worker nesta etapa. Solicitar indexação após publicação.
