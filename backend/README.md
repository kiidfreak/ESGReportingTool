# CarbonCorp ESG Platform - Backend

A comprehensive, cloud-native ESG (Environmental, Social, and Governance) reporting platform built with Node.js, Express, PostgreSQL, and Redis. This platform enables organizations to collect, analyze, and report on sustainability metrics with AI-powered content generation and professional visualization capabilities.

## 🚀 Features

### Core ESG Management
- **Comprehensive ESG Data Models**: Support for environmental, social, and governance metrics
- **Multi-Framework Compliance**: CSRD, ISSB, GRI, SASB, and regional standards
- **Real-time Data Processing**: Live updates and real-time analytics
- **Data Quality Management**: Automated validation and quality scoring

### AI-Powered Capabilities
- **Content Generation**: AI-powered report narratives and insights
- **Smart Analysis**: Trend analysis and predictive modeling
- **Compliance Intelligence**: Automated framework requirement mapping
- **Multi-language Support**: English, Swahili, French localization

### Professional Reporting
- **Advanced Visualizations**: Interactive charts and infographics
- **Template Engine**: Professional report templates and customization
- **Export Options**: PDF, HTML, PowerPoint, Excel formats
- **Print Optimization**: High-quality print-ready outputs

### Security & Compliance
- **Enterprise Security**: JWT authentication, role-based access control
- **Data Protection**: Encryption, audit trails, compliance tracking
- **API Security**: Rate limiting, input validation, security headers
- **Multi-tenancy**: Organization isolation and data segregation

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    ESG Platform Backend                     │
├─────────────────────────────────────────────────────────────┤
│  Express.js Server     │  Socket.IO      │  Prisma ORM     │
│  RESTful API           │  Real-time      │  PostgreSQL     │
├─────────────────────────────────────────────────────────────┤
│  Redis Cache          │  JWT Auth       │  File Storage   │
│  Session Management   │  RBAC           │  Uploads        │
├─────────────────────────────────────────────────────────────┤
│  Winston Logging      │  Rate Limiting  │  Validation    │
│  Structured Logs      │  Security       │  Sanitization  │
└─────────────────────────────────────────────────────────────┘
```

## 🛠️ Technology Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18+
- **Database**: PostgreSQL 14+ with Prisma ORM
- **Cache**: Redis 6+
- **Authentication**: JWT with bcrypt
- **Real-time**: Socket.IO
- **Validation**: Express-validator, Joi
- **Logging**: Winston
- **Documentation**: Swagger/OpenAPI 3.0
- **Testing**: Jest
- **TypeScript**: Full type safety

## 📋 Prerequisites

- **Node.js**: 18.0.0 or higher
- **npm/pnpm**: Package manager
- **PostgreSQL**: 14.0 or higher
- **Redis**: 6.0 or higher
- **Git**: Version control

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd ESGReportingTool/backend

# Install dependencies
npm install
# or
pnpm install
```

### 2. Environment Configuration

```bash
# Copy environment template
cp env.example .env

# Edit .env with your configuration
nano .env
```

**Required Environment Variables:**
```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/esg_platform?schema=public"

# Authentication
JWT_SECRET="your-super-secret-jwt-key-here"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. Database Setup

```bash
# Generate Prisma client
npm run generate

# Push database schema
npm run db:push

# (Optional) Run migrations
npm run db:migrate

# (Optional) Seed with sample data
npm run db:seed
```

### 4. Start Development Server

```bash
# Start development server
npm run dev

# Or build and start production
npm run build
npm start
```

The server will start at `http://localhost:3001`

## 📚 API Documentation

Once the server is running, you can access:

- **API Documentation**: `http://localhost:3001/api-docs`
- **Health Check**: `http://localhost:3001/health`
- **API Base**: `http://localhost:3001/api`

## 🗄️ Database Schema

The platform uses a comprehensive database schema with the following key models:

### Core Entities
- **Organizations**: Company information and settings
- **Users**: User accounts with role-based permissions
- **ESG Categories**: Hierarchical ESG metric categories
- **ESG Metrics**: Individual sustainability metrics
- **ESG Data Points**: Actual metric values over time

### Data Management
- **Data Sources**: External data connections (ERP, HR, etc.)
- **Facilities**: Physical locations and sites
- **Data Connections**: Sync status and history

### Reporting & Compliance
- **Report Templates**: Reusable report structures
- **Reports**: Generated ESG reports
- **Compliance Frameworks**: Regulatory standards
- **Compliance Checks**: Automated compliance validation

### Stakeholder Engagement
- **Stakeholders**: External parties and contacts
- **Stakeholder Feedback**: Comments and ratings
- **Audit Logs**: Complete activity tracking

## 🔐 Authentication & Authorization

### JWT Authentication
- Access tokens with configurable expiration
- Refresh token rotation for security
- Redis-based token storage

### Role-Based Access Control (RBAC)
- **Admin**: Full system access
- **User**: Standard user permissions
- **Viewer**: Read-only access

### Organization Isolation
- Multi-tenant architecture
- Data segregation by organization
- Cross-organization access controls

## 📊 ESG Metrics & Calculations

### Environmental Metrics
- **GHG Emissions**: Scope 1, 2, and 3 calculations
- **Energy Consumption**: Renewable vs. non-renewable
- **Water Management**: Consumption and efficiency
- **Waste Management**: Generation and diversion

### Social Metrics
- **Employee Diversity**: Gender, ethnicity, age distribution
- **Health & Safety**: Incident rates and training hours
- **Community Investment**: Local engagement and support

### Governance Metrics
- **Board Composition**: Diversity and independence
- **Ethics & Compliance**: Incident tracking and resolution
- **Risk Management**: Identification and mitigation

## 🔄 Data Integration

### Supported Formats
- **Excel/CSV**: Bulk data upload with templates
- **API Connections**: REST and GraphQL endpoints
- **Database Connections**: Direct database links
- **Manual Entry**: Web-based data input

### Data Processing
- **ETL Pipeline**: Extract, Transform, Load
- **Data Validation**: Automated quality checks
- **Anomaly Detection**: Outlier identification
- **Data Lineage**: Source tracking and audit

## 🚀 Deployment

### Railway Deployment (Recommended)

1. **Connect Repository**: Link your GitHub repository to Railway
2. **Environment Variables**: Configure all required environment variables
3. **Database**: Railway provides PostgreSQL and Redis automatically
4. **Deploy**: Railway handles the deployment process

### Docker Deployment

```bash
# Build Docker image
docker build -t esg-platform-backend .

# Run container
docker run -p 3001:3001 \
  -e DATABASE_URL="postgresql://..." \
  -e JWT_SECRET="..." \
  esg-platform-backend
```

### Traditional Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test suite
npm test -- --testNamePattern="Auth"
```

## 📝 Development

### Project Structure
```
src/
├── config/          # Configuration files
├── db/             # Database configuration
├── middleware/      # Express middleware
├── routes/          # API route handlers
├── services/        # Business logic
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
├── app.ts           # Main application file
└── index.ts         # Entry point
```

### Code Style
- **ESLint**: Code quality and consistency
- **Prettier**: Code formatting
- **TypeScript**: Strict type checking
- **JSDoc**: API documentation

### Git Workflow
```bash
# Feature development
git checkout -b feature/new-feature
git add .
git commit -m "feat: add new feature"
git push origin feature/new-feature

# Bug fixes
git checkout -b bugfix/issue-description
git add .
git commit -m "fix: resolve issue description"
git push origin bugfix/issue-description
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `NODE_ENV` | Environment mode | `development` | No |
| `PORT` | Server port | `3001` | No |
| `DATABASE_URL` | PostgreSQL connection | - | **Yes** |
| `JWT_SECRET` | JWT signing secret | - | **Yes** |
| `REDIS_HOST` | Redis host | `localhost` | No |
| `REDIS_PORT` | Redis port | `6379` | No |

### Database Configuration
- **Connection Pooling**: Automatic connection management
- **Query Logging**: Development mode query logging
- **Migration Support**: Version-controlled schema changes
- **Seed Data**: Sample data for development

### Security Configuration
- **CORS**: Configurable cross-origin settings
- **Rate Limiting**: Request throttling per IP
- **Security Headers**: Helmet.js security middleware
- **Input Validation**: Request data sanitization

## 📊 Monitoring & Logging

### Logging
- **Structured Logs**: JSON format with metadata
- **Log Levels**: Error, Warn, Info, Debug
- **File Rotation**: Automatic log file management
- **Performance Tracking**: Request timing and metrics

### Health Checks
- **Database Connectivity**: Connection status
- **Redis Status**: Cache service health
- **External Services**: API endpoint availability
- **System Resources**: Memory and CPU usage

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch
3. **Make** your changes
4. **Test** thoroughly
5. **Submit** a pull request

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests
- Update documentation
- Use conventional commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [API Docs](http://localhost:3001/api-docs)
- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions
- **Email**: support@carboncorp.com

## 🗺️ Roadmap

### Phase 1: Core Infrastructure ✅
- [x] Database schema design
- [x] Authentication system
- [x] Basic API endpoints
- [x] Middleware configuration

### Phase 2: ESG Data Engine 🚧
- [ ] Data import/export
- [ ] ESG calculations
- [ ] Data validation
- [ ] Real-time updates

### Phase 3: AI Integration 📋
- [ ] OpenAI integration
- [ ] Content generation
- [ ] Smart insights
- [ ] Multi-language support

### Phase 4: Reporting Engine 📋
- [ ] Report templates
- [ ] PDF generation
- [ ] Chart library
- [ ] Export formats

### Phase 5: Compliance & Validation 📋
- [ ] Framework integration
- [ ] Compliance checking
- [ ] Audit trails
- [ ] Stakeholder engagement

---

**Built with ❤️ by the CarbonCorp Team**
