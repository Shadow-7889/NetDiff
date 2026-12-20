# 🛡️ NetDiff — Network Security Intelligence Platform

**Monitor. Compare. Detect. Secure.**

NetDiff is a web-based Network Security Intelligence Platform designed to manage network device inventories, capture network snapshots, compare network states, and identify potentially suspicious configuration changes.

It provides a centralized dashboard for monitoring network infrastructure and analyzing changes over time.

---

## 🚀 Features

### 1. Dashboard
- Centralized network security dashboard.
- Overview of network devices and snapshots.
- Quick access to network analysis modules.

### 2. Device Inventory
- Manage network device records.
- Track hostnames, IP addresses, and MAC addresses.
- View and maintain network device information.

### 3. Network Snapshots
- Capture snapshots of the current network state.
- Store historical network configurations.
- Review previously captured snapshots.

### 4. Network Comparison
- Compare two network snapshots.
- Identify changes between network states.
- Detect changes in device information and IP configurations.

### 5. Security Findings
- Generate findings based on detected network changes.
- Review potentially suspicious modifications.
- Analyze changes for security monitoring.

### 6. Network Timeline
- View historical network activities.
- Track snapshots and comparisons over time.
- Understand how the network has evolved.

### 7. Reports & Export
Generate and download reports in multiple formats:

- PDF
- CSV
- JSON

Available reports include:
- Device Inventory Report
- Network Change Analysis Report
- Security Findings Report

---

## 🔐 Security Features

NetDiff incorporates multiple application-level security measures:

- **Password Hashing:** bcrypt password hashing.
- **Authentication:** JWT-based administrator sessions.
- **Secure Cookies:** HTTP-only, SameSite Strict cookies and Secure cookies in production.
- **Session Expiration:** 8-hour session lifetime.
- **API Protection:** Authentication checks on protected API endpoints.
- **Login Rate Limiting:** Five failed login attempts trigger a temporary 15-minute block.
- **Same-Origin Protection:** Origin validation for protected mutation requests.
- **Security Headers:** Configured browser security headers, including X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and Permissions-Policy.
- **Environment Variables:** Sensitive configuration stored outside source control.
- **Database Permissions:** Restricted MongoDB database access.

---

## 🛠️ Technology Stack

| Category | Technology |
|---|---|
| Frontend | Next.js 16, React |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js Route Handlers |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT (Jose) |
| Password Hashing | bcryptjs |
| PDF Generation | jsPDF, jsPDF-AutoTable |
| Version Control | Git & GitHub |
| Deployment | Vercel |

---

## 🏗️ Application Architecture

```text
                 NETDIFF
                    |
          Next.js Web Application
                    |
          Administrator Login
                    |
             Authentication
                    |
          Protected Application
                    |
        +-----------+-----------+
        |           |           |
    Inventory   Snapshots   Dashboard
        |           |
        |      Comparisons
        |           |
        |      Change Analysis
        |           |
        +------ Findings
                    |
              Timeline
                    |
             Reports & Export
                    |
             Next.js APIs
                    |
              Mongoose ODM
                    |
              MongoDB Atlas
```

---

## ⚙️ Local Installation

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Shadow-7889/NetDiff.git
```

### 2. Navigate to the project

```bash
cd NetDiff
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root.

```env
MONGODB_URI=your_mongodb_connection_string
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD_HASH_B64=your_base64_bcrypt_hash
SESSION_SECRET=your_secure_random_secret
```

**Important:** Never commit `.env.local` or expose database credentials, password hashes, or session secrets publicly.

### 5. Generate administrator password hash

Run the included password hash generator:

```bash
node scripts/generate-admin-hash.js
```

Follow the prompts and configure the generated Base64-encoded bcrypt hash as `ADMIN_PASSWORD_HASH_B64`.

Use a strong administrator password.

### 6. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🌐 Deployment

NetDiff is deployed using **Vercel**.

Deployment process:

1. Push the project to GitHub.
2. Import the GitHub repository into Vercel.
3. Configure the required production environment variables.
4. Configure MongoDB Atlas network access.
5. Deploy the application.

The application uses MongoDB Atlas as its cloud database and Vercel for hosting.

---

## 📂 Main Application Modules

| Module | Purpose |
|---|---|
| Dashboard | Network overview |
| Inventory | Device management |
| Snapshots | Network state capture |
| Comparison | Snapshot comparison |
| Findings | Security change analysis |
| Timeline | Historical activity |
| Reports | Report generation and export |
| Login | Administrator authentication |

---

## 🔮 Future Enhancements

Potential improvements for future versions:

- Real-time network monitoring.
- Automated network discovery.
- Advanced anomaly detection.
- Risk scoring for network changes.
- Email alerts for suspicious activities.
- Role-based access control.
- Enhanced security analytics.
- More detailed audit logging.

---

## 👨‍💻 Author

**Shadow-7889**

GitHub: [@Shadow-7889](https://github.com/Shadow-7889)

Project Repository: [NetDiff](https://github.com/Shadow-7889/NetDiff)

---

## 📜 License

This project is currently maintained as a personal cybersecurity portfolio project.

A formal open-source license can be added when the project is ready for public reuse.

---

**NetDiff — Turning Network Changes into Security Insights.** 🛡️
