📚 Library Management System

A full-stack Library Management System built using Node.js, Express, and MongoDB, designed to efficiently manage books, users, and library operations. The system supports role-based access for staff and regular users, offering secure authentication and an intuitive, responsive user interface.

🚀 Tech Stack

    Frontend: HTML, CSS, Bootstrap
    
    Backend: Node.js, Express.js
    
    Database: MongoDB (Mongoose ODM)
    
    Authentication: Session-based with role management

✨ Key Features
  👥 User Management

    User registration and login
    
    Session management
    
    Password reset functionality
    
    Role-based access control (Staff/Admin & Regular Users)

  📖 Book Management

    Add, update, delete, and view books
    
    Upload book cover images
    
    Search books by:
    
    Book name
    
    Author
    
    Book ID
    
    Category/Group
    
    Track book availability status

  🖥️ User Interface

    Responsive, mobile-friendly design using Bootstrap
    
    Interactive carousel for featured books
    
    Separate dashboards for users and admin
    
    Clean and user-friendly navigation

  ⚙️ Technical Highlights

    RESTful API architecture
    
    MongoDB integration with Mongoose
    
    File uploads using Multer
    
    Secure session handling
    
    Client-side form validation
    
    Protected routes for admin operations

  🗄️ Database Schema

    Users Collection
    
    username
    
    email (unique)
    
    password (hashed)
    
    position (role)
    
    Books Collection
    
    book ID (unique)
    
    book name
    
    author
    
    category/group
    
    availability status
    
    cover image

  🔐 Security Features

    Session-based authentication
    
    Secure password hashing
    
    Input validation
    
    Role-based route protection
