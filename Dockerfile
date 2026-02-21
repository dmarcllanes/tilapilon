# Use a Python image with uv pre-installed directly from Astral
FROM ghcr.io/astral-sh/uv:python3.11-bookworm-slim

# Set working directory
WORKDIR /app

# Enable bytecode compilation to improve startup time
ENV UV_COMPILE_BYTECODE=1

# Copy the dependency lock file and project metadata first
# This helps with Docker layer caching: if dependencies haven't changed, 
# Docker will reuse this layer instead of re-installing everything.
COPY pyproject.toml uv.lock ./

# Install the project's dependencies
RUN uv sync --frozen --no-install-project --no-dev

# Copy the rest of the application code
COPY . ./

# Install the project itself
RUN uv sync --frozen --no-dev

# Ensure Python output is sent directly to the terminal
ENV PYTHONUNBUFFERED=1

# Expose typical FastHTML/Uvicorn port (update if you use a different port)
EXPOSE 5001

# Run the app via uv run so it uses the managed virtual environment
CMD ["uv", "run", "python", "main.py"]
