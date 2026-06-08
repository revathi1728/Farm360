# Farm360 Smart Agricultural Business Management Platform
## Architecture, Database Schemas, API & Deployment Documentation

Farm360 is a full-stack web application designed for medium-scale farmers managing farmer details, loans, tractor rentals, crop trading, notifications, and administrative controls.

---

## 1. Project Directory Structure

```
Farm360/
├── DEPLOYMENT.md             # This comprehensive architecture & deployment guide
├── backend/                  # Node.js + Express API server
│   ├── .env                  # Local developer configuration variables
│   ├── .env.example          # Environment variables template
│   ├── package.json          # Node server dependencies
│   ├── tests/
│   │   └── verify_api.js     # Automated API integration verification suite
│   └── src/
│       ├── app.js
│       ├── server.js         # Express bootstrapper & seeder
│       ├── config/
│       │   └── db.js         # Mongoose connection utility
│       ├── middleware/
│       │   ├── auth.js       # JWT validation guard
│       │   ├── rbac.js       # Role authorization filters (Admin vs Staff)
│       │   ├── validate.js   # Joi requests validate processor
│       │   └── errorHandler.js# Centralized Mongo & HTTP error mapper
│       ├── models/
│       │   ├── User.js        # Auth accounts schema
│       │   ├── Farmer.js      # Customer profile schema
│       │   ├── Loan.js        # Credit limits & repayment transactions subdocs
│       │   ├── Tractor.js     # Machinery inventory schema
│       │   ├── TractorBooking.js # Tractor rental calendar schema
│       │   ├── TractorMaintenance.js # Vehicle repairs checklist schema
│       │   ├── CropTrade.js   # Crop purchases/sales ledger schema
│       │   ├── Notification.js# Alerts logs schema
│       │   └── ActivityLog.js # Audit logs schema
│       ├── controllers/       # Route request processors
│       ├── routes/            # Route declarations mapping controllers
│       ├── services/
│       │   ├── whatsapp.js    # Meta WhatsApp Cloud API wrapper
│       │   ├── cron.js        # Scheduled node-cron daily alerts
│       │   └── reportService.js# PDF Kit & ExcelJS data exporters
│       └── utils/
│           ├── validators.js  # Joi schema declarations
│           └── activityLogger.js# Security audit event recorder
└── frontend/                  # React + Vite client application
    ├── index.html            # Main HTML wrapper with SEO titles
    ├── tailwind.config.js    # Tailwind theme & color overrides
    ├── postcss.config.js     # CSS autoprefixer configurations
    ├── package.json          # React dependencies
    └── src/
        ├── App.jsx           # Routing guard setup
        ├── main.jsx          # Providers bootstrapper
        ├── index.css         # Styling directives and glass layout overrides
        ├── assets/
        │   └── agriculture_background.png # Premium agriculture theme asset
        ├── components/
        ├── context/
        │   ├── AuthContext.jsx # JWT session login context
        │   └── ThemeContext.jsx# Light/dark UI class-based toggler
        ├── layouts/
        │   ├── AuthLayout.jsx # Glassmorphic log screens wrapper
        │   └── DashboardLayout.jsx # Brand sidebar, nav toggle, notification feed
        ├── services/
        │   └── api.js        # Intercepted Axios client
        └── pages/
            ├── Login.jsx
            ├── ForgotPassword.jsx
            ├── ResetPassword.jsx
            ├── Dashboard.jsx
            ├── Farmers.jsx
            ├── Loans.jsx
            ├── Tractors.jsx
            ├── CropTrading.jsx
            ├── Reports.jsx
            └── AdminPanel.jsx
```

---

## 2. Optimized MongoDB Database Schemas

### User Schema (`User.js`)
* `name`: String (Required, trimmed)
* `email`: String (Required, unique, formatted)
* `password`: String (Required, min 6, hashed, excluded by default)
* `role`: String (Enum: `'admin'`, `'staff'`, default: `'staff'`)
* `isActive`: Boolean (Default: `true`)
* `lastLogin`: Date
* `resetPasswordToken`: String
* `resetPasswordExpire`: Date

### Farmer Schema (`Farmer.js`)
* `name`: String (Required)
* `phoneNumber`: String (Required, matched regex)
* `village`: String (Required)
* `address`: String
* `farmAcres`: Number (Required, min 0)
* `notes`: String
* `createdBy`: ObjectId (Ref: `User`)

### Loan Schema (`Loan.js`)
* `farmer`: ObjectId (Ref: `Farmer`, Required)
* `principalAmount`: Number (Required, min 1)
* `interestRate`: Number (Required, annual simple interest %)
* `startDate`: Date (Required)
* `dueDate`: Date (Required)
* `status`: String (Enum: `'active'`, `'paid'`, `'overdue'`, default: `'active'`)
* `payments`: Array of Payment Subdocuments:
  * `amount`: Number (Required)
  * `date`: Date
  * `transactionId`: String
  * `notes`: String
* `notes`: String
* `createdBy`: ObjectId (Ref: `User`)

### Tractor Schema (`Tractor.js`)
* `name`: String (Required)
* `registrationNumber`: String (Required, unique, uppercase)
* `hourlyRate`: Number (Required, min 0)
* `status`: String (Enum: `'available'`, `'rented'`, `'maintenance'`, default: `'available'`)
* `notes`: String

### TractorBooking Schema (`TractorBooking.js`)
* `tractor`: ObjectId (Ref: `Tractor`, Required)
* `farmer`: ObjectId (Ref: `Farmer`, Required)
* `startDate`: Date (Required)
* `endDate`: Date (Required)
* `driverName`: String
* `totalHours`: Number (Required, min 0.5)
* `totalCost`: Number (Required)
* `status`: String (Enum: `'pending'`, `'confirmed'`, `'completed'`, `'cancelled'`, default: `'pending'`)
* `notes`: String
* `createdBy`: ObjectId (Ref: `User`)

### CropTrade Schema (`CropTrade.js`)
* `farmer`: ObjectId (Ref: `Farmer`, default: null)
* `type`: String (Enum: `'purchase'`, `'sale'`, Required)
* `cropName`: String (Enum: `'Cotton'`, `'Chilli'`, `'Maize'`, `'Paddy'`, `'Groundnut'`, `'Turmeric'`, Required)
* `quantity`: Number (Required)
* `pricePerUnit`: Number (Required)
* `totalPrice`: Number (Calculated pre-save)
* `dealerName`: String (Required)
* `dealerContact`: String
* `date`: Date
* `notes`: String
* `createdBy`: ObjectId (Ref: `User`)

---

## 3. Complete REST API Specifications

All endpoints under `/api` require a valid JWT header `Authorization: Bearer <token>` unless marked [Public].

### Authentication Module
* `POST /api/auth/register` [Public] - Register a new user (first user gets Admin role, others default to Staff).
* `POST /api/auth/login` [Public] - Login credentials and return token.
* `GET /api/auth/me` - Fetch profile metadata of active user.
* `POST /api/auth/forgotpassword` [Public] - Dispatch recovery token to console.
* `PUT /api/auth/resetpassword/:token` [Public] - Update password using recovery token.
* `PUT /api/auth/updatedetails` - Update active user name / email.
* `PUT /api/auth/updatepassword` - Change active password.

### Farmers Module
* `POST /api/farmers` - Register a new farmer.
* `GET /api/farmers` - Retrieve paginated farmer directory (supports queries `search`, `village`).
* `GET /api/farmers/:id` - Fetch single farmer details including past loans & tractor rentals.
* `PUT /api/farmers/:id` - Update farmer details.
* `DELETE /api/farmers/:id` [Admin Only] - Delete farmer profile (restricted if active loans exist).

### Loans Module
* `POST /api/loans` - Create loan agreement.
* `GET /api/loans` - Query loans register (supports status filter).
* `GET /api/loans/:id` - Retrieve loan parameters + dynamic simple interest accrued breakdown.
* `PUT /api/loans/:id` - Update loan parameters.
* `DELETE /api/loans/:id` [Admin Only] - Remove loan register.
* `POST /api/loans/:id/payments` - Add partial repayment receipt.
* `POST /api/loans/:id/remind` - Dispatches manual WhatsApp reminder templates.

### Tractor Management Module
* `POST /api/tractors` - Add machinery to fleet.
* `GET /api/tractors` - Fetch inventory list.
* `PUT /api/tractors/:id` - Edit tractor specifications.
* `DELETE /api/tractors/:id` [Admin Only] - Delete tractor.
* `POST /api/tractors/bookings` - Log rental request (checks overlaps).
* `GET /api/tractors/bookings` - Retrieve bookings calendar.
* `PUT /api/tractors/bookings/:id` - Update booking status (confirm, complete, cancel).
* `POST /api/tractors/maintenance` - Log machinery repair cost.
* `GET /api/tractors/maintenance` - List maintenance registers.

### Crop Trading Module
* `POST /api/crops` - Log transaction buy/sell crop.
* `GET /api/crops` - List trading ledger (filters cropName, type).
* `GET /api/crops/dealers` - Fetch compiled unique dealer directory.
* `GET /api/crops/analytics` - Group trading metrics by crop with profit/loss computations.

### Aux Modules & Reports
* `GET /api/dashboard` - Consolidate main analytics KPIs and checklists.
* `GET /api/notifications` - Fetch live notifications feed.
* `PUT /api/notifications/:id/read` - Mark alert as read.
* `PUT /api/notifications/read-all` - Clear notifications.
* `GET /api/reports/loans/:id/pdf` - Stream printable PDF statement.
* `GET /api/reports/crops/excel` - Download full crop trades ledger in Excel format.

---

## 4. Local Execution & Environment Setup

### Environment Variables (.env)
Create a `.env` file inside `backend/` and configure:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/farm360
JWT_SECRET=production_security_secret_key_change_me
JWT_EXPIRE=24h
WHATSAPP_PHONE_NUMBER_ID=your_meta_phone_number_id
WHATSAPP_ACCESS_TOKEN=your_meta_access_token
WHATSAPP_API_VERSION=v19.0
ADMIN_INITIAL_EMAIL=admin@farm360.com
ADMIN_INITIAL_PASSWORD=AdminPassword360!
```

Create a `.env` file inside `frontend/` and configure:
```env
VITE_API_URL=http://localhost:5000/api
```

### Running Locally
1. Run MongoDB locally or spin up a MongoDB Atlas cluster.
2. **Start Backend Server:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```
3. **Start Frontend Client:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## 5. Production Deployment Guide

### Database (MongoDB Atlas)
1. Register on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a Free/Paid shared cluster and whitelist access from all IPs (`0.0.0.0/0`, required for Serverless platforms like Render).
3. Create a database user and copy the connection string:
   `mongodb+srv://<user>:<password>@cluster0.mongodb.net/farm360?retryWrites=true&w=majority`

### Backend Server (Render)
1. Create a free account on [Render](https://render.com).
2. Click **New +** and select **Web Service**. Connect your GitHub repository.
3. Configure settings:
   - **Environment:** `Node`
   - **Build Command:** `cd backend && npm install`
   - **Start Command:** `cd backend && npm start`
4. Under **Advanced / Environment Variables**, add your backend `.env` keys (`MONGODB_URI`, `JWT_SECRET`, `ADMIN_INITIAL_EMAIL`, etc.).
5. Render will deploy the API. Copy the live Web Service URL: e.g., `https://farm360-api.onrender.com`.

### Frontend client (Vercel)
1. Create an account on [Vercel](https://vercel.com).
2. Click **Add New** and choose **Project**. Import your GitHub repository.
3. In configure settings:
   - **Framework Preset:** `Vite` (automatically detected)
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add the environment variable:
   - **Key:** `VITE_API_URL`
   - **Value:** `https://farm360-api.onrender.com/api` (Point to your Render live API)
5. Click **Deploy**. Vercel will build and serve your React SPA.
