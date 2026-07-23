# Haven Estate — Full-Stack MERN Real Estate Platform

Haven Estate is a portfolio-ready property marketplace for buyers, tenants, and agents. It includes a polished responsive React interface, a secured Express REST API, MongoDB data models, advanced filters, favorites, visit inquiries, agent listing management, image uploads, and interactive Leaflet maps.

## Main features

### Buyer and visitor experience

- Responsive home page with featured properties and quick property categories
- Search by keyword/location and filter by city, price, purpose, property type, bedrooms, bathrooms, area, furnishing, and possession status
- Price, area, popularity, and date sorting with server-side pagination
- Property details with a lazy-loaded gallery, amenities, nearby places, agent information, and OpenStreetMap location
- Save/remove favorite properties
- Send an inquiry and request a preferred property-visit date
- Buyer profile and password management
- Light and dark themes

### Agent experience

- Agent registration and role-protected dashboard
- Dashboard metrics for listings, published properties, inquiries, and scheduled visits
- Create, edit, publish/unpublish, feature, and delete owned listings
- Upload up to eight JPG/PNG/WebP files per request (5 MB each)
- Use hosted image URLs when file uploads are not appropriate
- View customer inquiries and move each one through `new`, `contacted`, `visit-scheduled`, and `closed`

### API and security

- JWT authentication and bcrypt password hashing
- Buyer, agent, and admin authorization middleware
- Input constraints through Mongoose schemas
- Duplicate listing protection per agent/title/address
- Helmet security headers, CORS allow-listing, compression, and API rate limiting
- Owner-only property update, delete, and image-management routes
- Central error handling and graceful server shutdown

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, Bootstrap 5, Bootstrap Icons |
| Maps | React Leaflet, Leaflet, OpenStreetMap (no API key required) |
| Backend | Node.js 20+, Express 5, Mongoose |
| Database | MongoDB / MongoDB Atlas |
| Authentication | JSON Web Token, bcryptjs |
| Uploads | Multer disk storage with MIME and size validation |
| Deployment | Vercel-ready client and Render Blueprint for API |

## Folder structure

```text
real-estate/
├── client/
│   ├── src/
│   │   ├── components/       # Navbar, property cards, map, pagination, etc.
│   │   ├── context/          # Authentication, favorites, and theme state
│   │   ├── pages/            # Public, auth, profile, and agent screens
│   │   ├── services/         # Axios API client
│   │   ├── utils/            # INR price and date helpers
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   ├── vercel.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── uploads/
│   └── .env.example
├── postman/
│   └── Haven-Estate.postman_collection.json
├── render.yaml
├── package.json
└── README.md
```

## Quick start

### Prerequisites

- Node.js 20 or newer
- MongoDB Community Server or a MongoDB Atlas connection string
- npm 10 or newer

### 1. Install all dependencies

Open a terminal inside the extracted `real-estate` folder:

```bash
npm install
```

The root uses npm workspaces, so this installs the client and server together.

### 2. Configure the server

Windows Git Bash:

```bash
cp server/.env.example server/.env
```

Windows Command Prompt:

```bat
copy server\.env.example server\.env
```

Edit `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/haven_estate
JWT_SECRET=replace_this_with_a_long_random_secret_of_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, replace `MONGODB_URI` with the Atlas URI. The database name must not contain `/` or `.`. Do not commit the `.env` file.

The client uses Vite's local proxy by default, so `client/.env` is optional during local development. To call another API URL, copy `client/.env.example` to `client/.env` and change `VITE_API_URL`.

### 3. Add demo data

Make sure MongoDB is running, then run:

```bash
npm run seed
```

> Warning: the seed command clears the current `users`, `properties`, and `inquiries` collections in the configured database before adding demo data. Use it only with a development database.

Seeded accounts:

| Role | Email | Password |
| --- | --- | --- |
| Buyer | `buyer@havenestate.com` | `Buyer@123` |
| Agent | `agent@havenestate.com` | `Agent@123` |
| Second agent | `diya@havenestate.com` | `Agent@123` |

### 4. Start frontend and backend

```bash
npm run dev
```

Open:

- Website: `http://localhost:5173`
- API health check: `http://localhost:5000/api/health`

The first terminal command starts both Vite and the API. Stop both with `Ctrl + C`.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run client and API together |
| `npm run client` | Run only the Vite client |
| `npm run server` | Run only the API with Nodemon |
| `npm run seed` | Reset and populate the development database |
| `npm run build` | Create the production frontend build |
| `npm run check` | Check server syntax and compile the frontend |
| `npm start` | Start the production API |

## Important API routes

| Method | Route | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Logged in |
| PATCH | `/api/auth/profile` | Logged in |
| PATCH | `/api/auth/password` | Logged in |
| GET | `/api/properties` | Public |
| GET | `/api/properties/:idOrSlug` | Public |
| GET | `/api/properties/agent/mine` | Agent/admin |
| POST | `/api/properties` | Agent/admin |
| PATCH | `/api/properties/:id` | Owner/admin |
| DELETE | `/api/properties/:id` | Owner/admin |
| POST | `/api/properties/:id/images` | Owner/admin |
| GET | `/api/favorites` | Logged in |
| POST | `/api/favorites/:propertyId` | Logged in |
| DELETE | `/api/favorites/:propertyId` | Logged in |
| POST | `/api/inquiries` | Public or logged in |
| GET | `/api/inquiries/agent` | Agent/admin |
| PATCH | `/api/inquiries/:id/status` | Assigned agent/admin |

Import `postman/Haven-Estate.postman_collection.json` into Postman. The Buyer Login and Agent Login requests automatically store the JWT in the collection's `token` variable.

## Property filter examples

```text
GET /api/properties?city=Ahmedabad&propertyType=villa
GET /api/properties?listingType=rent&minPrice=20000&maxPrice=60000
GET /api/properties?bedrooms=3&bathrooms=2&minArea=1500
GET /api/properties?furnished=furnished&possessionStatus=ready-to-move
GET /api/properties?search=river&sort=price_asc&page=1&limit=9
```

## Production deployment

### Backend on Render

1. Push the project to GitHub.
2. In Render, create a Blueprint and select the repository. `render.yaml` supplies the build/start settings.
3. Add `MONGODB_URI` using an Atlas production database.
4. Set `CLIENT_URL` to the final Vercel URL. Multiple origins may be comma-separated.
5. Render generates `JWT_SECRET`, or set your own long random production secret.
6. Persistent local uploads are not guaranteed on Render's ephemeral filesystem. For a production business app, replace Multer disk storage with Cloudinary or Amazon S3.

### Frontend on Vercel

1. Import the same repository into Vercel.
2. Set the Root Directory to `client`.
3. Use Build Command `npm run build` and Output Directory `dist`.
4. Add `VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api`.
5. Deploy, then add the final Vercel origin to the API's `CLIENT_URL` environment variable.

`client/vercel.json` keeps React Router pages working after a browser refresh.

## Production upgrade checklist

- Move uploads to Cloudinary/S3 and store only secure URLs in MongoDB
- Add email/SMS notifications for visit requests and inquiry status changes
- Verify agent identities and listing ownership before publication
- Use HTTP-only secure cookies if the security architecture requires protection from token access in JavaScript
- Add request validation with Zod/Joi, automated API tests, accessibility tests, and CI
- Add geospatial indexes and a radius-search endpoint for large location datasets
- Add an audit log for listing and inquiry changes

## Notes

- Prices use Indian Rupees and `en-IN` formatting. Change `client/src/utils/format.js` for another currency.
- Leaflet uses OpenStreetMap tiles, so no map API key is needed. Follow the OpenStreetMap tile usage policy in high-traffic production deployments.
- Remote demo photos are loaded from Unsplash. Uploaded local files appear under `server/uploads/` and are intentionally excluded from Git.
- This application is a strong portfolio foundation, but production legal, RERA, privacy, and verification requirements must be reviewed for the target market.
