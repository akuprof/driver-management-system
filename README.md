# 🚛 Driver Management System

A modern, full-stack web application for managing fleet operations, driver performance, and vehicle maintenance with real-time data synchronization and role-based access control.

## ✨ Features

### 🔐 Authentication & Security
- **Secure Login/Logout** with Supabase Auth
- **Role-Based Access Control** (Driver, Admin, Payroll, Maintenance)
- **Row Level Security (RLS)** policies
- **JWT Token Management**

### 🚗 Driver Portal
- **Dashboard** with real-time statistics
- **Trip Management** - view and update trip status
- **Performance Tracking** - safety score and ratings
- **Salary Portal** - view earnings and download payslips
- **Profile Management** - update personal information

### 👨‍💼 Admin Portal
- **Fleet Overview** - comprehensive fleet statistics
- **Driver Management** - add, edit, and monitor drivers
- **Vehicle Management** - track vehicle status and maintenance
- **Payroll Processing** - process salaries and bonuses
- **Reports & Analytics** - performance insights and reports

### 🛠️ Technical Features
- **Real-time Data Sync** with Supabase
- **Mobile Responsive** design
- **Modern UI/UX** with beautiful gradients
- **MCP Server Integration** for AI tools
- **RESTful API** with PostgreSQL backend

## 🛠️ Tech Stack

### Frontend
- **React.js** - Modern UI framework
- **React Router DOM** - Client-side routing
- **CSS3** - Modern styling with gradients and animations
- **Supabase Client** - Real-time database integration

### Backend
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Relational database
- **Row Level Security** - Data access control
- **Real-time Subscriptions** - Live data updates

### DevOps
- **GitHub** - Version control
- **MCP Server** - AI tool integration
- **Environment Variables** - Secure configuration

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/driver-management-system.git
   cd driver-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   REACT_APP_SUPABASE_URL=https://your-project.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🗄️ Database Setup

### 1. Supabase Project Setup
1. Create a new project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key
3. Update your `.env.local` file

### 2. Database Schema
Run the complete SQL setup script in your Supabase SQL Editor:

```sql
-- Complete database setup script
-- (See setup-with-mcp.js for the full script)
```

### 3. Create Test Users
1. Go to **Authentication > Users** in Supabase
2. Create these accounts:
   - **Driver**: `john.smith@company.com` / `password123`
   - **Admin**: `admin@company.com` / `password123`

### 4. Link Users to Roles
Run this SQL in Supabase:
```sql
INSERT INTO user_roles (user_id, driver_id, role) 
SELECT 
    (SELECT id FROM auth.users WHERE email = d.email),
    d.id,
    CASE 
        WHEN d.email = 'admin@company.com' THEN 'admin'
        ELSE 'driver'
    END
FROM drivers d
WHERE d.email IN ('john.smith@company.com', 'admin@company.com');
```

## 📊 Database Schema

### Core Tables
- **drivers** - Driver profiles and performance data
- **vehicles** - Fleet vehicle information
- **trips** - Trip management and tracking
- **payroll_runs** - Payroll processing periods
- **payslips** - Individual driver payslips
- **vehicle_issues** - Maintenance and defect reports
- **dvir_reports** - Driver Vehicle Inspection Reports
- **user_roles** - Authentication and role management

### Security Features
- **Row Level Security (RLS)** on all tables
- **Role-based policies** for data access
- **User authentication** with Supabase Auth
- **API key protection** and validation

## 🎯 MCP Server Integration

This project includes integration with the Supabase MCP (Model Context Protocol) server for seamless AI tool integration:

### Configuration
```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": [
        "-y",
        "@supabase/mcp-server-supabase@latest",
        "--read-only",
        "--project-ref=your-project-ref"
      ],
      "env": {
        "SUPABASE_ACCESS_TOKEN": "your-access-token"
      }
    }
  }
}
```

### Benefits
- **Direct database access** for AI tools
- **Real-time queries** and updates
- **Secure read-only mode**
- **Streamlined development workflow**

## 📱 Screenshots

### Login Screen
![Login Screen](screenshots/login.png)

### Driver Dashboard
![Driver Dashboard](screenshots/driver-dashboard.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

## 🔧 Configuration

### Environment Variables
```env
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key
```

### Supabase Configuration
- **Project URL**: Your Supabase project URL
- **Anon Key**: Public API key for client-side access
- **Service Role Key**: Private key for server-side operations (MCP)

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Netlify
1. Connect your GitHub repository to Netlify
2. Set environment variables in Netlify dashboard
3. Deploy automatically on push to main branch

### Manual Deployment
1. Build the project: `npm run build`
2. Upload the `build` folder to your hosting provider
3. Configure environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [Wiki](https://github.com/yourusername/driver-management-system/wiki)
- **Issues**: [GitHub Issues](https://github.com/yourusername/driver-management-system/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/driver-management-system/discussions)

## 🙏 Acknowledgments

- **Supabase** for the amazing backend-as-a-service platform
- **React** team for the incredible frontend framework
- **MCP Community** for the AI tool integration protocol

---

**Made with ❤️ for efficient fleet management**
