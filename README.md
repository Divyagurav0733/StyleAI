# StyleAI

Outfit analysis web app. `client/` is the React (Vite) frontend, `server/` is the Node.js / Express / MongoDB API.

## Structure
```
styleai/
├── server/            Express API (auth, analyse, wardrobe, weather, profile, payment)
│   ├── index.js
│   ├── middleware/auth.js
│   ├── models/        User.js, Wardrobe.js
│   ├── routes/        auth, analyse, wardrobe, weather, profile, payment
│   └── .env.example
└── client/            React + Vite app
    ├── index.html
    ├── public/payment-qr.png   <- scanner image (currently a DUMMY)
    └── src/
```

## 1. Set up the server
```bash
cd server
cp .env.example .env        # then edit the values
npm install
npm run dev                 # or: npm start   (runs on port 5000)
```

Required `.env` values:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - long random string
- `GEMINI_API_KEY` - Google Gemini API key
- `CLIENT_URL` - frontend URL (default `http://localhost:3000`)
- `UPI_ID` - receiving UPI ID (currently defaults to the DUMMY `dummy@upi`)
- `UPI_PAYEE_NAME` - name shown to payers
- `ADMIN_SECRET` - password for the admin payment-approval routes

## 2. Set up the client
```bash
cd client
npm install
npm run dev                 # runs on http://localhost:3000
```
Vite proxies `/api` to `http://localhost:5000` in development.

For production, build with `npm run build` and serve `client/dist` behind the same domain as the API (or set up a reverse proxy that sends `/api` to the server).

## 3. Payments (manual approval)
1. The user pays using the scanner / UPI ID shown on the Pricing page.
2. The user enters the UPI transaction ID. Premium stays **pending**.
3. You approve it from the admin routes (send header `x-admin-key: <ADMIN_SECRET>`):
   - `GET  /api/payment/admin/pending`
   - `POST /api/payment/admin/approve`  body: `{ "userId": "...", "txnId": "..." }`
   - `POST /api/payment/admin/reject`   body: `{ "userId": "...", "txnId": "...", "reason": "..." }`

## Before going live
- Replace `client/public/payment-qr.png` with your real scanner image.
- Set `UPI_ID`, `UPI_PAYEE_NAME` and `ADMIN_SECRET` in `server/.env`.
- Rotate any keys that were ever shared or committed.
