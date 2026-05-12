# System Garcom SaaS

Sistema de restaurante multi-tenant com cardápio digital, QR por mesa, checkout, delivery, WhatsApp e painel administrativo.

## Porta deste projeto

Este projeto está configurado para usar somente a porta:

```text
5188
```

O script usa `--strictPort`, então se a porta estiver ocupada ele vai falhar em vez de abrir outra porta automaticamente.

## Rodar

```bash
npm install
npm run dev
```

Abra:

```text
http://localhost:5188/
```

Exemplo de mesa por QR:

```text
http://localhost:5188/?mesa=Mesa%2001
```
