#!/bin/bash
echo "============================================"
echo " AI Interview System - Linux/Mac Setup"
echo "============================================"

echo ""
echo "[1/4] Setting up Python backend..."
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
echo "Backend dependencies installed!"

echo ""
echo "[2/4] Creating .env file..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo ".env created from template"
else
    echo ".env already exists"
fi

echo ""
echo "[3/4] Setting up React frontend..."
cd ../frontend
npm install
echo "Frontend dependencies installed!"

echo ""
echo "[4/4] Setup complete!"
echo ""
echo "To start the application:"
echo "  Backend:  cd backend && source venv/bin/activate && uvicorn main:app --reload --port 8000"
echo "  Frontend: cd frontend && npm run dev"
echo ""
echo "API docs: http://localhost:8000/api/docs"
echo "Frontend: http://localhost:5173"
