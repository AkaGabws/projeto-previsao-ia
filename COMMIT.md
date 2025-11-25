# Comandos para fazer commit e push

Execute estes comandos na ordem:

```bash
# 1. Verificar status
git status

# 2. Adicionar todos os arquivos
git add .

# 3. Fazer commit
git commit -m "feat: adiciona melhorias, ícones e prepara para deploy

- Adiciona sistema de treinamento automatizado de modelos IA
- Implementa dashboard de previsões IA
- Substitui emojis por ícones do react-icons
- Adiciona sistema de notificações toast
- Melhora validações e tratamento de erros
- Adiciona configurações para deploy (Vercel, Railway, Render)
- Cria arquivo de configuração de API com variáveis de ambiente"

# 4. Fazer push (se já tiver remote configurado)
git push origin main

# OU se for a primeira vez:
# git remote add origin https://github.com/SEU_USUARIO/projeto-previsao.git
# git push -u origin main
```

