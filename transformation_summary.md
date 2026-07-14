# Project Summary: Modernizing Data Ingestion with ADF Data Flows

## 1. The Old Architecture (What was replaced)
Previously, our Azure Data Factory pipeline used a `Lookup` activity to read the raw JSON from Blob Storage, followed by a `Switch` activity. Depending on the operation type, it then fired off one of three different SQL Stored Procedures (`sp_CreateEmployee`, `sp_UpdateEmployee`, `sp_DeleteEmployee`) to handle the data insertion. 

**The Problem:** This approach was fragile. It placed the burden of transformation and logic onto the SQL database, making the pipeline rigid and harder to scale or debug when data types mismatched.

## 2. The New Architecture (What was built)
The pipeline was completely redesigned to use a **Mapping Data Flow**. This means all the heavy lifting and data transformation now happens *inside* Azure Data Factory's compute engine before it ever touches the SQL database.

## 3. Key Implementation Steps Performed
* **Source Integration:** Configured a Data Flow Source to dynamically read the JSON blobs triggered by the web app, securely passing dynamic file parameters.
* **Schema Validation & Correction:** Imported the JSON schema and corrected data type projections (e.g., ensuring `Salary` was cast as an `integer` to prevent silent null-overflows).
* **In-Flight Transformations:** Added a **Derived Column** transformation to clean up data on the fly (like standardizing names to uppercase) and inject metadata (like generating a `LastUpdated` UTC timestamp) before the data reaches the database.
* **Row-Level Operations:** Implemented an **Alter Row** transformation. Instead of relying on complex `Switch` statements and stored procedures, the Data Flow now intelligently reads the `Operation` field in the JSON and automatically tags the row for an `Insert`, `Update`, or `Delete`.
* **Direct SQL Sink:** Configured the Sink to map the transformed data directly into the SQL Database, bypassing the need for legacy stored procedures.
* **Trigger Reassignment:** Created a new, parameterized pipeline and mapped the live Blob Storage event trigger to automatically fire the new Data Flow whenever new data arrives.

## 4. The Business Value (Why this is better)
* **Scalability:** By transforming data inside ADF using Data Flows (which run on Spark clusters under the hood), the pipeline can now effortlessly handle massive amounts of data at scale.
* **Decoupling:** We removed complex business logic from the SQL database, centralizing our ETL processes purely inside Data Factory.
* **Maintainability:** The visual, node-based structure of Data Flows makes it incredibly easy to see exactly how data is being transformed and mapped, reducing future debugging time.
