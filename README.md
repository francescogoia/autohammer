# SEBA Backend

This is the backend service for the SEBA project. It is built using Node.js and Express and serves as the API layer for
the application.

## Table of Contents

- [Getting Started](#getting-started)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Usage](#usage)
- [Development](#development)
- [Docker](#docker)
- [Contributing](#contributing)
- [License](#license)

## Getting Started

Follow these instructions to set up and run the backend locally.

## Prerequisites

- Node.js (v18 or later)
- npm (v8 or later)
- Docker (optional, for containerized development)

## Installation

1. Clone the repository:
   ```bash
   git clone https://<repository-url>
   cd Backend

2. Install dependencies:
   ```bash
    npm install
    ```

## Usage

To start both backend and frontend servers, go to [Docker](#docker) section.

To only start the backend server, run:

```bash
cd Backend
npm dev
```

This will start the server on `http://localhost:5001` by default.

## Development

### Linting

To ensure code quality, we use ESLint. You can run the linter with:

```bash
npm run lint
```

### Code Formatting

#### IntelliJ IDEA

To format the code, you can use automatically format upon saving (Settings > Tools > Actions on Save > Reformat Code).

## Docker

To run the backend in a Docker container, you can use the provided `docker-compose.yaml` file. Make sure you have Docker
and Docker Compose installed.

1. Navigate to the `Backend` directory:
   ```bash
   cd Backend
   ```

2. Build and start the container:
   ```bash
    docker-compose up --build -d
    ```
3. The backend will be accessible at `http://localhost:5001`.
4. To stop the container, run:
   ```bash
   docker-compose down
   ```

## Contributing

TBD

## License

TBD