# Buzzline — Social Media Backend & Web App

A social media platform built with a **Django REST Framework** backend and a **React.js** frontend. It supports token-authenticated user accounts, posts, comments, likes, and follow/unfollow workflows backed by **PostgreSQL**.

## Tech Stack
- **Backend:** Python, Django, Django REST Framework (DRF), Token Authentication
- **Database:** PostgreSQL (Django ORM)
- **Frontend:** React.js, Tailwind CSS

## Key Features
- **Authentication & Profiles:** User registration, login, and token-based access control.
- **Posts:** Create, edit, delete, and view posts across user feeds.
- **Social Interactions:** Like posts, add comments, and follow/unfollow other users.
- **Relational Data Modeling:** Normalized PostgreSQL schema handling users, posts, comments, likes, and many-to-many follow relationships.

## Quick Setup (Local)

### 1. Clone the repository
```bash
git clone https://github.com/Aakashmid/SocialMediaApp.git
cd SocialMediaApp
