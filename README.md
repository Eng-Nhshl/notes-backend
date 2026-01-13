# Full Stack Notes Application Backend

**Modern RESTful API Development**

**Presented by:** Eng-Nhshl  
**Course:** Full Stack Open  
**Date:** January 14, 2026

---

## 📌 Project Overview

### What We Built

A production-ready backend API for a notes-taking application featuring:

- ✅ RESTful API endpoints with User/Note relationships  
- ✅ MongoDB integration with Mongoose ODM  
- ✅ Automated Testing (Node.js native test runner & Supertest)  
- ✅ Modern JavaScript (ES6+) with Async/Await  
- ✅ Professional code structure & ESLint integration  

---

## 🧰 Technology Stack

### Core Technologies

| Component   | Technology            | Purpose                    |
|------------|------------------------|----------------------------|
| Runtime    | Node.js 22.x           | Server-side JavaScript     |
| Framework  | Express.js 5.x         | Web application framework  |
| Database   | MongoDB Atlas          | NoSQL cloud database       |
| Testing    | Node `--test`, Supertest | Automated API testing      |
| Environment| cross-env, dotenv      | Environment-specific config|

---

## 🏗 Architecture Overview

### System Architecture

### Data Model

#### Note Schema Design

```js
const noteSchema = new mongoose.Schema({
  content: { type: String, minLength: 5, required: true },
  important: { type: Boolean, default: false },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Relationship link
  }
})
````

#### User Schema Design

```js
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  name: String,
  passwordHash: String,
  notes: [
    { type: mongoose.Schema.Types.ObjectId, ref: 'Note' }
  ],
})
```

---

## 🛣 API Endpoints

### RESTful API Design

| Method | Endpoint       | Description                   | Status         |
| ------ | -------------- | ----------------------------- | -------------- |
| GET    | /api/notes     | Retrieve all notes            | 200 OK         |
| POST   | /api/notes     | Create note (requires userId) | 201 Created    |
| DELETE | /api/notes/:id | Remove a note                 | 204 No Content |
| POST   | /api/users     | Create new user               | 201 Created    |
| GET    | /api/users     | List all users                | 200 OK         |

---

## 🧪 Automated Testing

### Ensuring Reliability

We use a separate **Test Database** to ensure production data remains clean.

#### Example Test Case (POST)

```js
test('a valid note can be added', async () => {
  const newUser = await helper.usersInDb()[0]
  const newNote = { content: 'Testing...', userId: newUser.id }

  await api
    .post('/api/notes')
    .send(newNote)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  const notesAtEnd = await helper.notesInDb()
  assert.strictEqual(notesAtEnd.length, helper.initialNotes.length + 1)
})
```

---

## 🔐 JSON Transformation

### Secure & Clean Data Serialization

We use Mongoose transforms to remove internal MongoDB fields and protect sensitive data.

```js
userSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
    delete returnedObject.passwordHash // Security: Never reveal hashes
  }
})
```

---

## 🗂 Development Workflow

### Professional Project Structure

```
bloglist-backend/
├── controllers/         # Route handlers (notes.js, users.js)
├── models/              # Mongoose Schemas (note.js, user.js)
├── tests/               # Automated tests (note_api.test.js)
├── utils/               # Middleware & Config (logger.js, config.js)
├── app.js               # Express app setup
└── index.js             # Entry point (Server listener)
```

---

## 🏆 Key Achievements Summary

### What Makes This Project Special

#### 🎯 Relational Data Modeling

* Implemented One-to-Many relationships between Users and Notes
* Synchronized database updates: saving a Note updates the User's array

#### 🛡️ Robust Environment Isolation

* Used `cross-env` to switch between development, test, and production
* Separate MongoDB clusters for testing and live data

#### 🔧 High Code Quality

* Strict ESLint rules (Single quotes, no semicolons, no trailing spaces)
* Modular design making the codebase easy to scale

---

## 🙌 Thank You!

**Questions?**

🔗 **Project Repository:**
[https://github.com/Eng-Nhshl/notes-backend](https://github.com/Eng-Nhshl/notes-backend)

---

## 📌 Key Takeaways

* Mastered Async/Await for non-blocking DB operations
* Implemented professional Error Handling middleware
* Built a secure foundation for User Authentication (JWT ready)

```