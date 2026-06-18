# MAGERWA Vehicle Tracking Management System

## Overview

MAGERWA (Rwanda's public bonded warehouse) Vehicle Tracking Management System is a comprehensive web application designed to manage client information, vehicle records, and link vehicles to clients with unique plate numbers.

## Features

### Task 1: Admin Authentication
- **Sign Up**: Register new admin accounts with:
  - Full Names
  - Email Address
  - Phone Number
  - National ID
  - Password
- **Login**: Secure admin login with email and password
- **Protected Routes**: All APIs and pages require authenticated admin access

### Task 2: Client Management
- Register clients with:
  - Full Names
  - National ID
  - Telephone Number
  - Address
- Edit existing client information
- Delete client records
- Search clients by name, national ID, or phone
- Paginated display of client records

### Task 3: Vehicle Management
- Register vehicles with:
  - Chassis Number
  - Manufacture Company
  - Manufacture Year
  - Price (USD)
  - Model Name
- Edit existing vehicle information
- Delete vehicle records
- Search vehicles by chassis, company, or model
- Paginated display of vehicle records

### Task 4: Linkage & Display
- Link vehicles to clients with unique plate numbers
- Auto-generate plate numbers (RWA-XXX-NNN format)
- View all linked vehicles in a table format
- Edit existing linkages
- Remove linkages
- Search linked vehicles
- Paginated display of all records

## Technical Specifications

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Custom CSS with Bootstrap-inspired design
- **Icons**: Lucide React
- **Routing**: React Router DOM

### Backend (Simulated)
- **Storage**: localStorage (for demonstration)
- **Note**: For production, replace localStorage calls with PHP/MySQL backend API endpoints

### Database Schema (MySQL)

```sql
-- Admins Table
CREATE TABLE admins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    names VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50) NOT NULL,
    national_id VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Clients Table
CREATE TABLE clients (
    id INT PRIMARY KEY AUTO_INCREMENT,
    names VARCHAR(255) NOT NULL,
    national_id VARCHAR(50) NOT NULL,
    telephone VARCHAR(50) NOT NULL,
    address TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Vehicles Table
CREATE TABLE vehicles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    chassis_number VARCHAR(100) UNIQUE NOT NULL,
    manufacture_company VARCHAR(100) NOT NULL,
    manufacture_year INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    model_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Linked Vehicles Table
CREATE TABLE linked_vehicles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    plate_number VARCHAR(20) UNIQUE NOT NULL,
    client_id INT NOT NULL,
    vehicle_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(id),
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
);
```


## Installation & Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation Steps

1. **Clone/Download the project**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## API Endpoints (For PHP Backend Implementation)

### Authentication
```
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/logout
GET /api/auth/me
```

### Clients
```
GET /api/clients
POST /api/clients
GET /api/clients/:id
PUT /api/clients/:id
DELETE /api/clients/:id
```

### Vehicles
```
GET /api/vehicles
POST /api/vehicles
GET /api/vehicles/:id
PUT /api/vehicles/:id
DELETE /api/vehicles/:id
```

### Linkage
```
GET /api/linkage
POST /api/linkage
GET /api/linkage/:id
PUT /api/linkage/:id
DELETE /api/linkage/:id
```

## Using with Postman

### Example: Create Client
```
POST http://localhost:8000/api/clients
Content-Type: application/json
Authorization: Bearer {token}

{
    "names": "John Doe",
    "nationalId": "1234567890123456",
    "telephone": "+250788000000",
    "address": "Kigali, Rwanda"
}
```

### Example: Create Vehicle
```
POST http://localhost:8000/api/vehicles
Content-Type: application/json
Authorization: Bearer {token}

{
    "chassisNumber": "ABC123456789",
    "manufactureCompany": "Toyota",
    "manufactureYear": 2024,
    "price": 25000.00,
    "modelName": "Land Cruiser"
}
```

### Example: Link Vehicle
```
POST http://localhost:8000/api/linkage
Content-Type: application/json
Authorization: Bearer {token}

{
    "plateNumber": "RWA-ABC-123",
    "clientId": 1,
    "vehicleId": 1
}
```

## Responsive Design

The system is fully responsive and works on:
- Desktop (≥768px)
- Tablet (768px - 1024px)
- Mobile (<768px)

## Security Features

- Password protection for admin accounts
- Session management via localStorage
- Protected routes requiring authentication
- Input validation on all forms

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Proprietary - MAGERWA Rwanda

## Contact

For support and inquiries, contact the MAGERWA IT Department.
