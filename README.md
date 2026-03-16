# RescuBite-Revanced 🍲

**RescuBite-Revanced** is a modern, real-time platform designed to bridge the gap between food donors (like bakeries, hotels, and households) and NGOs. Our mission is to reduce food waste and feed the hungry by providing an efficient, map-driven interface for donating and collecting food.

## 🚀 Key Features

### 📍 Interactive Maps & Geocoding
- **Real-Time Mapping**: Integrated with Leaflet, our dashboards (Admin, Donor, NGO) display live food postings and NGO locations.
- **Auto-Geocoding**: When a donor posts food with an address, it is automatically converted into GPS coordinates for precise positioning on the map.

### 📊 Professional Dashboards
- **Donor Dashboard**: Track donation trends, manage active listings, and find nearby NGOs.
- **NGO Dashboard**: Browse available donations, accept pickups, and monitor collection statistics.
- **Admin Dashboard**: A comprehensive registry to manage platform users and monitor food distribution across Coimbatore.

### 👤 User-Centric Design
- **Dynamic Profile**: Sidebar automatically displays real-time user names and emails retrieved from protected JWT sessions.
- **Premium Settings**: A tabbed, modern settings interface for managing profile info, notifications, security, and app preferences.

### ⚡ Real-Time Connectivity
- **Socket Integration**: Instant notifications when new food is posted or collected. (Coming soon improvement)
- **Innovative UI**: Built with React and Tailwind CSS for a premium, responsive experience.

---

## 🛠️ Technology Stack

- **Frontend**: React, Tailwind CSS, Leaflet, Chart.js, React Icons.
- **Backend**: Node.js, Express, MongoDB, Mongoose.
- **Authentication**: JWT (JSON Web Tokens) with professional payload handling.
- **Geocoding**: Nominatim API Integration.

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js & npm
- MongoDB Atlas account or local installation

### 1. Clone the repository
```bash
git clone https://github.com/Jaisurya-H/Rescuebite-Revanced.git
cd Rescuebite-Revanced
```

### 2. Backend Setup
1. Navigate to the `server` directory.
2. Create a `.env` file and add:
   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   PORT=5000
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Navigate to the `client` directory.
2. Create a `.env` file and add:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the application:
   ```bash
   npm run dev
   ```

---

## 🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

## 📜 License
This project is licensed under the MIT License.
