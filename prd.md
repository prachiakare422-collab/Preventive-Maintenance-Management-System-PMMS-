# Preventive Maintenance Management System (PMMS)

## 1. Project Overview

The Preventive Maintenance Management System (PMMS) is a web-based platform designed to help organizations efficiently manage equipment maintenance operations. The system enables businesses to schedule preventive maintenance activities, assign tasks to technicians, monitor asset performance, maintain spare parts inventory, and track maintenance history. It also supports QR-code-based asset identification and work order management to improve operational efficiency and reduce equipment downtime.

---

# 2. Problem Statement

Many organizations still manage maintenance activities manually using spreadsheets or paper records. This creates several problems:

- Missed maintenance schedules
- Increased equipment breakdowns
- Poor tracking of maintenance history
- Difficulty managing spare parts inventory
- Delayed technician assignments
- No centralized maintenance monitoring
- High operational downtime and repair costs

The PMMS solves these issues by providing a centralized digital maintenance management solution.

---

# 3. Objectives

- Automate preventive maintenance scheduling
- Reduce equipment downtime
- Improve maintenance tracking and reporting
- Maintain accurate spare parts inventory
- Enable quick asset identification using QR codes
- Improve technician task management
- Generate maintenance performance metrics such as MTBF

---

# 4. Target Users

## Admin
- Manage assets and equipment
- Create maintenance schedules
- Assign work orders
- Monitor reports and analytics
- Manage technicians and inventory

## Technician
- View assigned maintenance tasks
- Update work order status
- Log maintenance activities
- Scan QR codes for equipment details

## Inventory Manager
- Track spare parts stock
- Receive reorder alerts
- Update inventory records

---

# 5. Core Features

## 5.1 Asset Management
- Add and manage equipment/assets
- Store asset details:
  - Asset ID
  - Name
  - Category
  - Location
  - Purchase date
  - Status
- Generate QR codes for each asset

---

## 5.2 Preventive Maintenance Scheduling
- Create maintenance schedules
- Set recurring maintenance intervals:
  - Daily
  - Weekly
  - Monthly
  - Quarterly
- Auto-generate maintenance reminders
- View maintenance calendar

---

## 5.3 Work Order Management
- Create work orders
- Assign tasks to technicians
- Track work order status:
  - Pending
  - In Progress
  - Completed
  - Delayed
- Add maintenance notes and attachments

---

## 5.4 QR Code Asset Identification
- Generate QR code for each asset
- Scan QR code using mobile/device camera
- Instantly view:
  - Asset details
  - Maintenance history
  - Open work orders

---

## 5.5 Spare Parts Inventory Management
- Add and manage spare parts
- Track stock quantity
- Set minimum stock threshold
- Generate reorder alerts
- Record inventory usage during maintenance

---

## 5.6 Maintenance History Tracking
- Store complete maintenance records
- Track:
  - Service date
  - Technician details
  - Replaced parts
  - Downtime
  - Maintenance cost
- View asset maintenance timeline

---

## 5.7 MTBF Calculation
### Mean Time Between Failures (MTBF)

The system automatically calculates MTBF using:

MTBF = Total Operating Time / Number of Failures

Benefits:
- Measure equipment reliability
- Predict maintenance needs
- Reduce unexpected failures

---

## 5.8 Dashboard & Reports
- Equipment status overview
- Upcoming maintenance tasks
- Inventory alerts
- Work order statistics
- MTBF analytics charts
- Downtime reports

---

# 6. Functional Requirements

| ID | Requirement |
|----|-------------|
| FR-01 | User authentication and login |
| FR-02 | Role-based access control |
| FR-03 | Asset registration and management |
| FR-04 | QR code generation and scanning |
| FR-05 | Maintenance schedule creation |
| FR-06 | Work order assignment |
| FR-07 | Technician task updates |
| FR-08 | Spare parts inventory tracking |
| FR-09 | Reorder alert notifications |
| FR-10 | Maintenance history storage |
| FR-11 | MTBF calculation and analytics |
| FR-12 | Report generation and export |

---

# 7. Non-Functional Requirements

- Responsive user interface
- Secure authentication
- Fast data retrieval
- Scalable database design
- Easy-to-use dashboard
- Cross-device compatibility
- Reliable QR scanning performance

---

# 8. Technology Stack

## Frontend
- React.js
- Recharts
- jsPDF

## Backend
- Node.js
- Express.js

## Database
- PostgreSQL

## Additional Technologies
- QR Scanner Library
- QR Code Generator
- REST APIs

---

# 9. System Modules

1. Authentication Module
2. Asset Management Module
3. Maintenance Scheduling Module
4. Work Order Module
5. QR Code Module
6. Inventory Management Module
7. Reporting & Analytics Module

---

# 10. User Flow

1. Admin logs into the system
2. Admin adds equipment/assets
3. System generates QR code
4. Admin creates maintenance schedules
5. Work orders are assigned to technicians
6. Technician scans QR code and performs maintenance
7. Technician updates work order status
8. System updates maintenance history
9. Dashboard displays analytics and MTBF reports

---

# 11. Future Enhancements

- IoT sensor integration
- AI-based predictive maintenance
- Mobile application support
- Email/SMS notifications
- Cloud deployment
- Barcode integration
- Multi-location maintenance support

---

# 12. Expected Outcomes

- Reduced equipment downtime
- Improved maintenance efficiency
- Better inventory control
- Faster issue resolution
- Increased asset lifespan
- Accurate maintenance reporting

