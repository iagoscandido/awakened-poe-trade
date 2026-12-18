## Resumo
<!-- Descreva brevemente o que foi alterado e o motivo. -->

## Blast Radius
<!-- Liste os módulos, arquivos ou fluxos impactados por este PR. -->

## Verificação
<!-- Informe os comandos executados e seus resultados. -->
- [ ] `cd renderer && npm run lint`
- [ ] `cd renderer && npm test`
- [ ] `cd renderer && npm run build`
- [ ] `cd main && npm run build`
- [ ] `python3 -I map/_tools/links.py map`

## Checklist de Documentação e Qualidade
- [ ] Commits atômicos seguindo Conventional Commits (`feat`, `fix`, `docs`, `refactor`, `test`, `chore`)
- [ ] Cards relevantes em `map/` atualizados (e `index.py` reexecutado caso novos cards tenham sido adicionados)
- [ ] Bugs descobertos, restrições ou causas raiz documentados em `map/known-issues.md` (quando aplicável)
- [ ] `DEVELOPING.md` / `AGENTS.md` atualizados caso o fluxo de desenvolvimento ou comandos tenham mudado
- [ ] Nenhum artefato de build, log local ou alteração fora de escopo incluído
