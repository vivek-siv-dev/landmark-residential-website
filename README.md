# Landmark Residential Construction: React + Django REST

```
landmark/
  backend/    Django + Django REST Framework API (SQLite)
  frontend/   React (Vite) website
```

The site text, companies, projects and contact details come from the database, so you edit them in the Django admin and never touch the React code. Enquiries from the contact form are saved in the database.

## 1. Start the backend (Terminal 1)

You need Python 3.10 or newer.

```bash
cd backend
python -m venv .venv
# Windows:  .venv\Scripts\activate        Mac/Linux:  source .venv/bin/activate
pip install -r requirements.txt

python manage.py makemigrations website
python manage.py migrate
python manage.py seed_data          # fills in the demo content
python manage.py createsuperuser    # your admin login
python manage.py runserver
```

- API: http://127.0.0.1:8000/api/site/
- Admin: http://127.0.0.1:8000/admin/

## 2. Start the frontend (Terminal 2)

You need Node.js 18 or newer.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite forwards `/api` to Django, so there are no CORS problems in development.

## API

| Method | URL | What it does |
|---|---|---|
| GET | `/api/site/` | Settings, principles, companies and projects in one response |
| GET | `/api/companies/` | Active group companies |
| GET | `/api/projects/` | Active projects |
| POST | `/api/enquiries/` | Save an enquiry: `name`, `email`, `phone` (optional), `message` |

Enquiry rules: name 2+ characters, valid email, message 10+ characters, limit of 5 per hour per visitor, and a hidden honeypot field that quietly drops bot submissions.

## Editing the site

Log in to `/admin/`:
- **Site settings**: headline, intro text, office location, phone, email
- **Principles / Group companies / Projects**: add, reorder or hide (untick "Is active"). Projects can use an uploaded photo or an image URL.
- **Enquiries**: read what customers sent and tick "Is read"

To get an email for each enquiry, set `ENQUIRY_NOTIFY_EMAIL` (or fill the email in Site settings) and the `EMAIL_*` values in `backend/.env.example`. Until then, emails print in the backend terminal.

## Tests

```bash
cd backend
python manage.py test
```

## Going live

Backend: set `DJANGO_DEBUG=0`, a long random `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS` (your API domain) and `CORS_ALLOWED_ORIGINS` (your website address). Run with gunicorn, switch from SQLite to PostgreSQL if you expect traffic, run `python manage.py collectstatic`, and serve `/media/` from your host or cloud storage.

Frontend: set `VITE_API_URL` to your API address, run `npm run build`, and upload the `dist/` folder to any static host (Netlify, Vercel, Cloudflare Pages).
