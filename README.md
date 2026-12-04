# 🌱 Farm360 – Smart Agricultural Business Management Platform

Farm360 is a full-stack web application designed to simplify and digitize agricultural business management. It provides a centralized platform for managing farmers, crop trading, farm services, inventory, loans, payments, and financial reports.

The platform helps agricultural businesses maintain organized records, monitor financial activities, and manage day-to-day farming operations efficiently.

## 🚀 Features

### 1. Dashboard
- View important agricultural business statistics.
- Monitor financial activities and business performance.
- Access different management modules from a centralized dashboard.

### 2. Customer Management
- Register and manage farmer/customer details.
- Search customers by name or phone number.
- Filter records based on village.
- Maintain customer profiles and payment history.

### 3. Loan Management
- Create and manage farmer loan records.
- Track principal amounts, interest rates, and due dates.
- Record partial loan repayments.
- Calculate outstanding balances and accrued interest.
- Generate loan due and overdue reminders.

### 4. Crop Trading
- Record agricultural crop purchase and sales transactions.
- Manage crop and dealer information.
- Track transaction quantities and prices.
- View purchase, sales, and profit analytics.
- Export crop trading records to Excel.

### 5. Farm Services
- Manage agricultural equipment and service records.
- Create and maintain service bookings.
- Track booking details and maintenance activities.

### 6. Inventory Management
- Maintain agricultural inventory records.
- Add, update, and delete inventory items.
- Monitor available stock.
- Identify low-stock items through alerts.

### 7. Financial Ledger
- Record customer payments and collections.
- Track financial transactions.
- Monitor customer outstanding balances.

### 8. Reports and Notifications
- Generate PDF loan statements.
- Export crop trading reports in Excel format.
- Display in-app notifications.
- Schedule automated loan reminders.
- Integrate with the WhatsApp Business Cloud API for notifications.

### 9. Admin Panel
- Manage application users.
- Control user roles and account status.
- Monitor platform audit logs.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Data Fetching | Axios, TanStack Query |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | Joi |
| PDF Generation | PDFKit |
| Excel Export | ExcelJS |
| Scheduling | Node-Cron |
| Notifications | WhatsApp Business Cloud API |
| Version Control | Git, GitHub |

## 📂 Project Structure

```text
Farm360/
│
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Business logic
│   │   ├── middleware/      # Authentication and authorization
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # REST API routes
│   │   ├── services/        # Reports and scheduled services
│   │   ├── utils/           # Utility functions and validators
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── context/         # Authentication and theme context
│   │   ├── layouts/         # Application layouts
│   │   ├── pages/           # Application pages
│   │   ├── services/        # API integration
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── DEPLOYMENT.md
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have the following installed:

- Node.js and npm
- MongoDB or a MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/revathi1728/Farm360.git
cd Farm360
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5050
NODE_ENV=development

MONGO_URI=mongodb://127.0.0.1:27017/farm360

JWT_SECRET=your_secure_jwt_secret

WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_ACCESS_TOKEN=your_access_token
WHATSAPP_API_VERSION=v19.0
```

WhatsApp credentials are required only when using the actual WhatsApp Business Cloud API integration.

Start the backend server:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5050`

API health check:

`http://localhost:5050/api/health`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5050/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will run at the local URL provided by Vite, usually:

`http://localhost:5173`

## 🔐 Security

- JWT-based authentication.
- Password hashing using bcryptjs.
- Protected API routes.
- Role-based authorization.
- Request validation using Joi.
- Environment-based configuration for sensitive values.

**Note:** Never commit `.env` files, database credentials, or API tokens to GitHub.

## 📖 Additional Documentation

For detailed information about the system architecture, database schemas, API specifications, and deployment instructions, refer to:

[DEPLOYMENT.md](./DEPLOYMENT.md)

## 👩‍💻 Author

**Revathi Lakshmi Anjani Miriyala**

GitHub: [@revathi1728](https://github.com/revathi1728)

---

⭐ If you find this project interesting, feel free to explore the repository and its implementation.
