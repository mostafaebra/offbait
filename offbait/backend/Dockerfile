FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
# The uploads folder must belong to the app user: the Docker volume copies its ownership.
RUN useradd --system app && mkdir -p /app/uploads && chown app /app/uploads
USER app
# Not published to the internet (only nginx reaches it), so trusting proxy headers is safe.
CMD ["sh", "-c", "alembic upgrade head && python -m app.seed && uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2 --proxy-headers --forwarded-allow-ips='*'"]
