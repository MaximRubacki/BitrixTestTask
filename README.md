# Сборщик 

BitrixTestTask (бэкенд + фронтенд) по извлечению до 10 000 компаний из Битрикс24 через вебхук.

## Быстрый старт

1. Backend:
   - cd backend
   - cp .env.example .env
   - укажите адрес своего вебхука BITRIX_WEBHOOK_BASE в файле .env (например: https://yourdomain.bitrix24.ru/rest/1/XXXXX)
   - npm install
   - npm start

2. Frontend (dev):
   - cd frontend
   - npm install
   - npm run build или если вдруг не получится - npm run dev. P.S. ВСЕ ПОЛУЧИТСЯ)))
   - open http://localhost:3000 ( для dev - http://localhost:5173)

3. Или создайте Frontend и обслуживайте его из Backend:
   - cd frontend && npm install && npm run build
   - copy built files located in frontend/dist will be served by backend
   - start backend: cd backend && npm run start
   - open http://localhost:3000

## Примечания
- Backend предоставляет `/api/companies?limit=10000`, который будет загружать до `limit` компаний (не более 10 000).
- Класс `BitrixClient` реализует пагинацию с помощью `start` и небольшой задержки между запросами для корректного взаимодействия с API Bitrix.
- При необходимости отрегулируйте `requestDelay` и `pageSize` в `backend/server.js`.
