# Proxy mTLS - Banco Inter (AdminFlow Pro)

Servico Node (sem dependencias) que repassa as chamadas do AdminFlow Pro a API do Banco Inter
apresentando o certificado do cliente (mTLS).

## Publicar (Render)
- New > Web Service > este repositorio
- Runtime: Node | Build Command: vazio | Start Command: `node proxy-mtls-inter.js`
- Variavel de ambiente: `PROXY_TOKEN` = token longo (o mesmo salvo em Configuracoes > Banco Inter)

## Testar
Abrir a URL do servico no navegador: deve responder `{"ok":true,"servico":"proxy-mtls-inter"}`.

## No app
Configuracoes > Banco Inter: informar "URL do Proxy mTLS" e o mesmo token, depois "Salvar e testar".

Nao versionar certificados (.crt/.key): eles vao no corpo de cada chamada, enviados pelo app.
