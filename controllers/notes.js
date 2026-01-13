const notesRouter = require('express').Router()
const Note = require('../models/note')

notesRouter.get('/', async (req, res) => {
  const notes = await Note.find({})
  res.json(notes)
})

notesRouter.get('/:id', async (req, res) => {
  const note = await Note.findById(req.params.id)
  if (note) {
    res.json(note)
  } else {
    res.status(404).end()
  }
})

notesRouter.post('/', async (req, res) => {
  const body = req.body

  const note = new Note({
    content: body.content,
    important: body.important || false,
  })

  const savedNote = await note.save()
  res.status(201).json(savedNote)
})

notesRouter.delete('/:id', async (req, res) => {
  await Note.findByIdAndDelete(req.params.id)
  res.status(204).end()
})

notesRouter.put('/:id', async (req, res) => {
  const { content, important } = req.body

  const noteToUpdate = await Note.findById(req.params.id)

  if (!noteToUpdate) {
    return res.status(404).end()
  }

  noteToUpdate.content = content !== undefined ? content : noteToUpdate.content
  noteToUpdate.important = important !== undefined ? important : noteToUpdate.important

  const updatedNote = await noteToUpdate.save()

  res.json(updatedNote)
})

module.exports = notesRouter
