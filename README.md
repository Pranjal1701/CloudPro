# Employee Management Portal

A Node.js + Express web application that sends employee CRUD operations as JSON messages to an **Azure Service Bus Queue**. A downstream Azure Logic App picks up these messages and persists them to Azure Blob Storage, which then triggers an **Azure Data Factory** pipeline to transform the data and push it into an **Azure SQL Database**.

---

## Architecture

```text
┌──────────────┐     ┌───────────────┐     ┌───────────────┐     ┌─────────────┐
│ Browser (UI) │────▶│  Express App  │────▶│ Azure Service │────▶│ Azure Logic │
│              │     │ (Node.js/EJS) │     │   Bus Queue   │     │     App     │
└──────────────┘     └───────────────┘     └───────────────┘     └──────┬──────┘
                                                                        │
                                                                        ▼
┌──────────────────┐     ┌─────────────────────┐     ┌─────────────────────────┐
│ Azure SQL DB     │◀────│ Azure Data Factory  │◀────│ Azure Blob Storage      │
│ (Employee Table) │     │ (Mapping Data Flow) │     │ (JSON Files)            │
└──────────────────┘     └─────────────────────┘     └─────────────────────────┘
```

### Flow

1. User fills in employee details on the Bootstrap UI.
2. Express controller validates the input and constructs a JSON message.
3. The `ServiceBusService` sends the message to `employee-queue`.
4. An Azure Logic App triggers on new queue messages and writes them as JSON files to Azure Blob Storage.
5. An **Azure Data Factory** Blob Storage Event Trigger fires on the new file.
6. A **Mapping Data Flow** reads the JSON, cleanses the data (e.g., standardizing text, adding UTC timestamps), evaluates the `Operation` tag (Create/Update/Delete), and writes directly to the Azure SQL Database.

> **Modernization Note:** The data ingestion pipeline was recently modernized. We migrated away from using rigid SQL Stored Procedures to handle CRUD operations, and instead implemented ADF Mapping Data Flows. This centralizes the transformation logic in the compute layer before data reaches SQL, improving scalability and maintainability.

---

## Project Structure

```
EmployeePortal/
├── app.js                        # Express entry point
├── package.json
├── .env                          # Environment variables (gitignored)
├── .env.example                  # Template for .env
├── routes/
│   └── employee.js               # Route definitions
├── controllers/
│   └── employeeController.js     # Request handling & validation
├── services/
│   └── serviceBus.js             # Azure Service Bus integration
├── views/
│   └── index.ejs                 # Bootstrap 5 UI
└── public/
    └── style.css                 # Custom styles
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- An Azure Service Bus Namespace with a queue named `employee-queue`
- Service Bus connection string (from Azure Portal → Service Bus → Shared access policies)

---

## Installation

```bash
cd EmployeePortal
npm install
```

---

## Configuration

Copy the example environment file and fill in your Azure credentials:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=3000
SERVICE_BUS_CONNECTION_STRING=Endpoint=sb://your-namespace.servicebus.windows.net/;SharedAccessKeyName=...;SharedAccessKey=...
QUEUE_NAME=employee-queue
```

> **Note:** If you leave the connection string as the default placeholder, the app will still run — messages will be logged to the console instead of sent to Azure.

---

## Running Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Endpoints

| Method | Path      | Description               |
|--------|-----------|---------------------------|
| GET    | `/`       | Render employee form      |
| POST   | `/create` | Send Create message       |
| POST   | `/update` | Send Update message       |
| POST   | `/delete` | Send Delete message       |
| GET    | `/health` | Health check (`{"status":"OK"}`) |

---

## Message Formats

### Create
```json
{
    "Operation": "Create",
    "EmployeeId": 101,
    "Name": "Pranjal",
    "Department": "IT",
    "Designation": "Developer",
    "Salary": 70000
}
```

### Update
```json
{
    "Operation": "Update",
    "EmployeeId": 101,
    "Name": "Pranjal",
    "Department": "Finance",
    "Designation": "Developer",
    "Salary": 80000
}
```

### Delete
```json
{
    "Operation": "Delete",
    "EmployeeId": 101
}
```

---

## Deploy to Azure App Service

### Option 1: Azure CLI

```bash
# Login
az login

# Create the web app (if not already created)
az webapp create --resource-group <resource-group> --plan <app-service-plan> --name <app-name> --runtime "NODE:18-lts"

# Set environment variables
az webapp config appsettings set --resource-group <resource-group> --name <app-name> --settings \
    SERVICE_BUS_CONNECTION_STRING="<your-connection-string>" \
    QUEUE_NAME="employee-queue"

# Deploy via ZIP
az webapp deploy --resource-group <resource-group> --name <app-name> --src-path ./deploy.zip
```

### Option 2: VS Code Azure Extension

1. Install the **Azure App Service** extension.
2. Right-click the `EmployeePortal` folder → **Deploy to Web App**.
3. Select your existing App Service.
4. Configure environment variables in the Azure Portal under **Settings → Configuration**.

### Option 3: GitHub Actions

Set up CI/CD by connecting your GitHub repository to the Azure App Service deployment center.

---

## Features

- ✅ Bootstrap 5 responsive UI
- ✅ Client-side & server-side validation
- ✅ Loading spinner during submission
- ✅ Toast & alert notifications
- ✅ Logger middleware
- ✅ Health check endpoint
- ✅ MVC architecture
- ✅ Graceful fallback when Azure is not configured

---

## License

ISC
