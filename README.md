# To-Do List — Spring Boot CRUD

A self-contained CRUD to-do list: Spring Boot REST API backed by JPA/H2, with a
vanilla HTML/CSS/JS frontend served as static resources. No build step for the
frontend, no external database to install.

## Stack

- Java 21, Spring Boot 3.4 (web, data-jpa, validation)
- H2 file-based database (`./data/todo.mv.db`, persists across restarts)
- Vanilla JS frontend (`src/main/resources/static`)

## Run

```bash
# pin Maven to JDK 21 for this shell
export JAVA_HOME=/opt/homebrew/opt/openjdk@21
mvn spring-boot:run
```

Then open <http://localhost:8080>.

Run the tests:

```bash
mvn test
```

Build a runnable jar:

```bash
mvn clean package
java -jar target/todo-0.0.1-SNAPSHOT.jar
```

## API

Base path: `/api/todos`

| Method | Path              | Body                                   | Response          |
|--------|-------------------|----------------------------------------|-------------------|
| GET    | `/api/todos`      | —                                      | `200` list        |
| GET    | `/api/todos/{id}` | —                                      | `200` / `404`     |
| POST   | `/api/todos`      | `{title, description?, completed?}`    | `201` + Location  |
| PUT    | `/api/todos/{id}` | `{title, description?, completed?}`    | `200` / `404`     |
| DELETE | `/api/todos/{id}` | —                                      | `204` / `404`     |

`title` is required (1–255 chars); `description` is optional (≤2000 chars).
Validation failures return `400` with a [Problem Detail](https://www.rfc-editor.org/rfc/rfc9457) body.

Example:

```bash
curl -s -X POST localhost:8080/api/todos \
  -H 'Content-Type: application/json' \
  -d '{"title":"Buy milk","description":"2%"}'
```

## Layout

```
src/main/java/com/accredea/todo
├── TodoApplication.java          # entry point
├── model/Todo.java               # JPA entity
├── model/TodoRequest.java        # request DTO + validation
├── repository/TodoRepository.java
├── service/TodoService.java      # business logic + transactions
└── controller/                   # REST endpoints + error handling
src/main/resources/static         # frontend (index.html, app.js, styles.css)
```

## Notes

- The H2 web console is enabled at <http://localhost:8080/h2-console>
  (JDBC URL `jdbc:h2:file:./data/todo`, user `sa`, no password). Disable it in
  `application.properties` for any non-local deployment.
- `ddl-auto=update` auto-creates the schema; switch to a migration tool
  (Flyway/Liquibase) before production.
