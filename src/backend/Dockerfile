# backend/Dockerfile
FROM python:3.13-slim

WORKDIR /app

# Copiar e instalar dependencias primero (optimiza la caché de Docker)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiar el resto del código del backend
COPY . .

# Asegurar que el modelo KNN coincida con la versión de scikit-learn del contenedor
RUN python modelo_knn.py

# Exponer el puerto de FastAPI
EXPOSE 8000

# Comando para iniciar Uvicorn
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
