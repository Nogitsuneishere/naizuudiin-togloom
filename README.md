# Найзуудын тоглоом

Node.js + WebSocket. Database, нэвтрэлт хэрэггүй.

## Компьютер дээр турших
    npm install
    npm start
    # http://localhost:3000

## Интернетэд байршуулах (Render.com, үнэгүй)
1. Энэ folder-ийг GitHub repo болгож upload хийнэ.
2. render.com -> New -> Web Service -> repo-гоо сонгоно.
3. Build Command: `npm install`   Start Command: `npm start`
4. Deploy дууссаны дараа гарсан https://... link-ээ Discord дээрээ тавина.

Анхаар: үнэгүй plan дээр удаан ашиглаагүй бол server унтдаг (эхний нээлт ~30-60 сек). Өрөөнүүд memory-д байдаг тул server restart болбол устана.
