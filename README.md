# 🛒 Supermarket Management System

Final project for the Full Stack Web Development course. 
This application is a fully containerized e-commerce platform featuring a React frontend, a Flask REST API, and a persistent SQLite database, all secured with JWT authentication.

## 🏗️ System Architecture

The project follows a modern decoupled architecture:
* **Frontend:** A responsive Single Page Application (SPA) built with React.js.
* **Backend:** A robust RESTful API built with Python and Flask.
* **Database:** SQLite used via SQLAlchemy for storing users, products, and orders.
* **Security:** Stateless authentication using JSON Web Tokens (JWT).
* **Infrastructure:** Fully orchestrated using Docker and Docker Compose.



## 🌟 Key Features

* **User Authentication:** Secure registration and login flow with hashed passwords.
* **JWT Protection:** The checkout process is strictly protected; only users with a valid token can place orders.
* **Dynamic Catalog:** Products are dynamically fetched from the database.
* **Automated Environment:** No manual installation required; the entire stack is up with one command.

## 🛠️ Tech Stack

* **Frontend:** React, Axios, React Router, CSS3.
* **Backend:** Python 3.x, Flask, Flask-JWT-Extended, Flask-SQLAlchemy, Flask-CORS.
* **DevOps:** Docker, Docker Compose.