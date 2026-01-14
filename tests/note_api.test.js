const bcrypt = require('bcrypt')
const assert = require('node:assert')
const { test, describe, after, beforeEach } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const helper = require('./test_helper')
const Note = require('../models/note')
const User = require('../models/user')

const api = supertest(app)

describe('when there is initially some notes saved', () => {
  beforeEach(async () => {
    await Note.deleteMany({})

    await Note.insertMany(helper.initialNotes)
  })

  test('notes are returned as json', async () => {
    console.log('entered test')
    await api
      .get('/api/notes')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  test('all notes are returned', async () => {
    const res = await api.get('/api/notes')

    assert.strictEqual(res.body.length, helper.initialNotes.length)
  })

  test('a specific note is within the returned notes', async () => {
    const res = await api.get('/api/notes')

    const contents = res.body.map(e => e.content)
    assert(contents.includes('HTML is easy'))
  })

  describe('viewing a specific note', () => {
    test('succeeds with a valid id', async () => {
      const notesAtStart = await helper.notesInDb()
      const noteToView = notesAtStart[0]

      const resultNote = await api
        .get(`/api/notes/${noteToView.id}`)
        .expect(200)
        .expect('Content-Type', /application\/json/)

      assert.deepStrictEqual(resultNote.body, noteToView)
    })

    test('fails with statuscode 404 if note does not exist', async () => {
      const validNoneexistingId = await helper.nonExistingId()

      await api.get(`/api/notes/${validNoneexistingId}`).expect(404)
    })

    test('fails with statuscode 400 id is invalid', async () => {
      const invalidId = '5a3d5da59070081a82a3445'

      await api.get(`/api/notes/${invalidId}`).expect(400)
    })
  })


  describe('addition of a new note', () => {
    let token // store the token here

    beforeEach(async () => {
      await Note.deleteMany({})
      await User.deleteMany({})

      // Create a user
      const passwordHash = await bcrypt.hash('password', 10)
      const user = new User({ username: 'root', passwordHash })
      await user.save()

      // Log in to get token
      const result = await api
        .post('/api/login')
        .send({ username: 'root', password: 'password' })

      token = result.body.token

      await Note.insertMany(helper.initialNotes)
    })

    test('succeeds with valid data and valid token', async () => {
      const newNote = {
        content: 'async/await simplifies making async calls',
        important: true,
      }

      await api
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send(newNote)
        .expect(201)

      const notesInDb = await helper.notesInDb()
      assert.strictEqual(notesInDb.length, helper.initialNotes.length + 1)
    })

    test('fails with 401 Unauthorized if token is missing', async () => {
      const newNote = { content: 'no token', important: true }

      await api
        .post('/api/notes')
        .send(newNote)
        .expect(401)

      const notesInDb = await helper.notesInDb()
      // Count should remain the same as initial
      assert.strictEqual(notesInDb.length, helper.initialNotes.length)
    })
  })

  describe('deletion of a note', () => {
    test('succeeds with status code 204 if id is valid', async () => {
      const notesAtStart = await helper.notesInDb()
      const noteToDelete = notesAtStart[0]

      await api
        .delete(`/api/notes/${noteToDelete.id}`)
        .expect(204)

      const notesAtEnd = await helper.notesInDb()

      const ids = notesAtEnd.map(n => n.id)
      assert(!ids.includes(noteToDelete.id))

      assert.strictEqual(notesAtEnd.length, helper.initialNotes.length - 1)
    })

  })

  describe('updating notes', () => {
    test('the importance of a note can be changed', async () => {
      const notesAtStart = await helper.notesInDb()
      const noteToUpdate = notesAtStart[0]

      const changes = {
        important: !noteToUpdate.important
      }

      const res = await api
        .put(`/api/notes/${noteToUpdate.id}`)
        .send(changes)
        .expect(200)
        .expect('Content-Type', /application\/json/)


      assert.strictEqual(res.body.important, changes.important)

      // verify in the database to be 100% sure
      const notesAtEnd = await helper.notesInDb()
      const updatedNote = notesAtEnd.find(n => n.id === noteToUpdate.id)
      assert.strictEqual(updatedNote.important, changes.important)
    })
  })

})

describe('when there is initially one user in db', () => {
  beforeEach(async () => {
    await User.deleteMany({})

    const passwordHash = await bcrypt.hash('sekret', 10)
    const user = new User({ username: 'root', passwordHash })
    await user.save()
  })

  describe('creation of a user', () => {
    test('creation succeeds with a fresh username', async () => {
      const usersAtStart = await helper.usersInDb()

      const newUser = {
        username: 'mluukkai',
        name: 'Matti Luukkainen',
        password: 'salainen',
      }

      await api
        .post('/api/users')
        .send(newUser)
        .expect(201)
        .expect('Content-Type', /application\/json/)

      const usersAtEnd = await helper.usersInDb()
      assert.strictEqual(usersAtEnd.length, usersAtStart.length + 1)

      const usernames = usersAtEnd.map(u => u.username)
      assert(usernames.includes(newUser.username))
    })

    test('creation fails with proper statuscode and message if username already taken', async () => {
      const usersAtStart = await helper.usersInDb()

      const newUser = {
        username: 'root',
        name: 'Superuser',
        password: 'salainen',
      }

      const result = await api
        .post('/api/users')
        .send(newUser)
        .expect(400)
        .expect('Content-Type', /application\/json/)

      const usersAtEnd = await helper.usersInDb()
      assert(result.body.error.includes('expected `username` to be unique'))

      assert.strictEqual(usersAtEnd.length, usersAtStart.length)
    })

  })

})

after(async () => {
  await mongoose.connection.close()
})