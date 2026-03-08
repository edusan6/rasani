# Usa uma imagem leve do Python
FROM python:3.10-slim

# Define a pasta de trabalho dentro do container
WORKDIR /app

# Instala dependências do sistema necessárias para o psycopg2 (driver do postgres)
RUN apt-get update && apt-get install -y libpq-dev gcc

# Copia o arquivo de requisitos e instala as libs Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copia todo o resto do código (main.py, etc)
COPY . .

# Comando para rodar o servidor quando o container subir
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]