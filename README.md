# 👗 StyleAI

**An AI-powered outfit advisor built for Indian fashion.**

Upload photos of 1 to 5 outfit options, tell the  occasion, and StyleAI picks the best one for you and explains why. It uses your profile, the dress code and live weather, and sends everything to the Google Gemini Vision API.

![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)

---

## ✨ Features

- **Outfit analysis:** Upload up to 5 outfit photos and get a winner with a short explanation.
- **Personalised results:** Uses your saved profile (skin tone, body type, gender, style preference, city).
- **Context aware:** Takes the occasion, dress code, time of day, venue and any concern, plus live weather for your city.
- **Scores out of 10** for occasion fit, colour harmony, style match, formality, cultural fit and body-type match.
- **Rankings** of all uploaded outfits.
- **Accessory suggestions** for jewellery, footwear, clutch, hair, makeup and dupatta.
- **Improvement tips**, a cultural note, weather advice and a fun fact.
- **Dress code decoder:** Explains terms like "cocktail attire" in plain language.
- **Wardrobe:** Save outfits for later, with optional Cloudinary image hosting.
- **Authentication:** Sign up and log in with JWT and bcrypt password hashing.
- **Free and premium plans:** 5 free analyses a day (resets at midnight IST), with premium plans for unlimited use.

---

## 🧭 How It Works

1. **Sign up** and set up your profile.
2. **Add the occasion details.** Live weather for your city is added automatically.
3. **Upload outfit photos.** The server sends the photos and your profile to Google Gemini (2.5 Flash, falling back to the lite and 2.0 models if one is busy). The prompt asks Gemini to act as an Indian stylist and return structured JSON.
4. **View the results** on the Results page.
5. **Save outfits** to your wardrobe.

```
Browser (React)  ──FormData + JWT──►  Express API  ──images + prompt──►  Gemini Vision
      ▲                                  │  JWT check, Multer (memory),         │
      │                                  │  profile from MongoDB                │
      └────────── result JSON ◄──────────┴──── parse JSON, update usage ◄───────┘
```

---

## 🧰 Tech Stack

| Layer | Tools |
|---|---|
| Frontend | Vite, React 18, React Router, Framer Motion, Chart.js, React Dropzone, lucide-react |
| Backend | Node.js, Express, Multer (uploads) |
| Database | MongoDB with Mongoose (User and Wardrobe models) |
| Auth | JWT with bcrypt password hashing |
| AI | Google Gemini API |
| Other | wttr.in for weather, Cloudinary (optional) for images |

---

## 📁 Project Structure

```
styleai/
├── server/                Express API
│   ├── index.js
│   ├── middleware/auth.js     JWT protection
│   ├── models/                User.js, Wardrobe.js
│   ├── routes/                auth, analyse, wardrobe, weather, profile, payment
│   └── .env.example
└── client/                React + Vite app
    ├── index.html
    ├── public/payment-qr.png  payment scanner image (currently a DUMMY)
    └── src/
        ├── pages/             Landing, auth, profile/setup, analyse, results, wardrobe, payment
        ├── components/        Navbar, BodyTypeGuide
        └── context/           AuthContext
```

---

## 🚀 Getting Started

### 1. Set up the server

```bash
cd server
cp .env.example .env        # then edit the values
npm install
npm run dev                 # or: npm start (runs on port 5000)
```

Required `.env` values:

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string |
| `GEMINI_API_KEY` | Google Gemini API key |
| `CLIENT_URL` | Frontend URL (default `http://localhost:3000`) |
| `UPI_ID` | Receiving UPI ID (defaults to the DUMMY `dummy@upi`) |
| `UPI_PAYEE_NAME` | Name shown to payers |
| `ADMIN_SECRET` | Password for the admin payment-approval routes |

### 2. Set up the client

```bash
cd client
npm install
npm run dev                 # runs on http://localhost:3000
```

Vite proxies `/api` to `http://localhost:5000` in development.

For production, run `npm run build` and serve `client/dist` behind the same domain as the API, or set up a reverse proxy that sends `/api` to the server.

---

## 💳 Payments (Manual Approval)

1. The user pays using the scanner or UPI ID shown on the Pricing page.
2. The user enters the UPI transaction ID. Premium stays **pending**.
3. The admin approves it using the admin routes (send the header `x-admin-key: <ADMIN_SECRET>`):

| Method | Route | Body |
|---|---|---|
| GET | `/api/payment/admin/pending` | none |
| POST | `/api/payment/admin/approve` | `{ "userId": "...", "txnId": "..." }` |
| POST | `/api/payment/admin/reject` | `{ "userId": "...", "txnId": "...", "reason": "..." }` |

Premium expiry is tracked automatically after approval.

---

## 🔮 Future Improvements

- Real payment gateway with webhook verification
- Rate limiting and security headers
- Automated tests
- Outfit history and user feedback on results


## 👩‍💻 Author

**Divya Gurav**
