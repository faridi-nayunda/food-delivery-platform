# Use official Python image
FROM python:3.12-slim

# Prevent Python from writing pyc files and enable real-time logs
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set working directory
WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy project files
COPY . .

# Create directories for static and media
RUN mkdir -p /app/media
RUN mkdir -p /app/static

# Copy startup script
COPY start.sh /start.sh

# Make script executable
RUN chmod +x /start.sh

# Expose Django/Gunicorn port
EXPOSE 8001

# Run startup script
CMD ["/start.sh"]

# CMD ["python", "manage.py", "runserver", "0.0.0.0:8001"]
