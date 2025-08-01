# 🏭 Factory Issue Reporting System

A full-stack issue reporting platform built for industrial environments to efficiently log, track, and resolve factory-related issues. The system supports three user roles: **Worker**, **Manager**, and **Admin**, each with distinct capabilities.

Live map integration via **Google Maps API** enables accurate geolocation of incidents reported from the factory floor.

---

## 🚀 Getting Started

### 📦 Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/Ayaan286/Factory-issue-reporting-system.git
cd Factory-issue-reporting-system
npm install
Launch the Website
npm run dev -- --port 3001

The application will run locally at:
http://localhost:3001

👥 User Roles & Features
👷 Worker
Login/Register securely

Report issues with:

Title, Description

Upload Image or Video

Live Location (auto-fetched via Google Maps)

View their submitted reports and their status

🧑‍💼 Manager
Login securely

View all issues submitted by workers

Mark issues as:

Resolved

Pending

Add comments or assign resolution steps

🛠️ Admin
Login with admin privileges

Full access to:

Worker and Manager accounts

All reported issues

Manage user roles and resolve conflicts

🗺️ Google Maps Integration
While reporting an issue, workers' live location is auto-captured

Uses Google Maps JavaScript API to display the location

Managers and Admins can view the incident location on a map for better context

📁 Tech Stack
Frontend: HTML, CSS, JS, (mention framework if used e.g., React/Svelte)

Backend: Node.js, Express

Database: (mention if used, e.g., MongoDB, MySQL)

APIs: Google Maps JavaScript API
