# CarbonCorp ESG Platform

A world-class sustainability reporting platform with AI-powered content generation, professional visualizations, and comprehensive compliance management.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
npm run generate  # Generate Prisma client
npm run dev       # Start on http://localhost:4001
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev       # Start on http://localhost:3000
```

## 🏗️ Architecture

### Backend (ESG Data Engine)
- **Framework**: Express.js + TypeScript
- **Database**: PostgreSQL + Prisma ORM
- **Port**: 4001
- **Features**:
  - RESTful API endpoints
  - Organization & User management
  - ESG data models
  - Data validation with Joi
  - Health monitoring endpoints

### Frontend (Next.js 14)
- **Framework**: Next.js 15 + React 19 + TypeScript
- **Styling**: Tailwind CSS 4 + Radix UI
- **Port**: 3000
- **Features**:
  - Modern landing page
  - Interactive dashboard
  - Responsive design
  - Component library

## 📊 API Endpoints

### Health Check
- `GET /health` - Service status
- `GET /health/version` - Version information

### Organizations
- `GET /api/organizations` - List all organizations
- `POST /api/organizations` - Create organization
- `GET /api/organizations/:id` - Get organization by ID
- `PATCH /api/organizations/:id` - Update organization
- `DELETE /api/organizations/:id` - Delete organization

### Users
- `GET /api/users` - List all users
- `POST /api/users` - Create user
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## 🗄️ Database Schema

### Organizations
```sql
organizations (
  id         String   @id @default(cuid())
  name       String
  industry   String?
  size       String?
  country    String?
  createdAt  DateTime @default(now())
  users      User[]
)
```

### Users
```sql
users (
  id         String   @id @default(cuid())
  orgId      String
  email      String   @unique
  role       String
  permissions Json?
  createdAt  DateTime @default(now())
  organization Organization @relation(fields: [orgId], references: [id])
)
```

## 🎨 Frontend Pages

### Landing Page (`/`)
- Hero section with call-to-action
- Feature overview
- Company information
- Navigation to dashboard

### Dashboard (`/dashboard`)
- ESG metrics overview
- Recent reports
- Quick actions
- Activity feed
- Upcoming deadlines

## 🔧 Development

### Backend Development
```bash
cd backend
npm run dev          # Start development server
npm run build        # Build for production
npm run generate     # Generate Prisma client
npm run prisma       # Run Prisma commands
```

### Frontend Development
```bash
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run lint         # Run ESLint
```

### Database Operations
```bash
cd backend
npx prisma db push   # Push schema changes
npx prisma studio    # Open database GUI
npx prisma migrate   # Run migrations
```

## 🌍 Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=4001
DATABASE_URL=postgresql://username:password@localhost:5432/esg_dev
```

### Frontend
- No environment variables required for basic setup
- Configure API endpoints in components as needed

## 📱 Features

### ESG Reporting
- **Data Collection**: Excel/CSV import, API connectors
- **AI Content**: GPT-4 powered narrative generation
- **Visualizations**: Professional charts and graphs
- **Compliance**: CSRD, ISSB, regional frameworks
- **Collaboration**: Multi-user editing and review

### Technical Features
- **Real-time Updates**: Live data synchronization
- **Mobile Responsive**: Optimized for all devices
- **Type Safety**: Full TypeScript implementation
- **Modern UI**: Tailwind CSS + Radix UI components
- **Performance**: Next.js optimization and caching

## 🚀 Deployment

### Railway (Recommended)
- Backend: Deploy to Railway with PostgreSQL
- Frontend: Deploy to Vercel or Railway
- Environment variables configured automatically

### Local Production
```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is proprietary software developed by CarbonCorp.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Built with ❤️ by the CarbonCorp team**
