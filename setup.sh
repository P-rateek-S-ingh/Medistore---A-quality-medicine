#!/bin/bash
set -e

echo "======================================="
echo "   MediStore — Setup Script"
echo "======================================="

# ---- Backend ----
echo ""
echo "→ Setting up Django backend..."
cd backend

python3 -m venv venv
source venv/bin/activate

pip install -r requirements.txt

# Copy env
if [ ! -f .env ]; then
  cp .env.example .env
  echo "  Created .env (edit MONGO_URI if needed)"
fi

python manage.py migrate
echo "  Migrations done."

echo ""
echo "  Creating superuser (skip with Ctrl+C if not needed):"
python manage.py createsuperuser --noinput \
  --username admin --email admin@medistore.com 2>/dev/null || true

deactivate
cd ..

# ---- Frontend ----
echo ""
echo "→ Installing React frontend..."
cd frontend
npm install
cd ..

echo ""
echo "======================================="
echo "   Setup complete! Run the app:"
echo "======================================="
echo ""
echo "  Terminal 1 (backend):"
echo "    cd backend && source venv/bin/activate"
echo "    python manage.py runserver"
echo ""
echo "  Terminal 2 (frontend):"
echo "    cd frontend && npm run dev"
echo ""
echo "  → Frontend:  http://localhost:3000"
echo "  → Dashboard: http://localhost:3000/admin-dashboard"
echo "  → Django Admin: http://localhost:8000/admin"
echo ""
