const express = require('express');
const mongoose = require('mongoose');
const Todo = require('./models/Todo');

const router = express.Router();
const allowedFields = ['title', 'completed', 'priority', 'dueDate'];
const priorities = ['low', 'medium', 'high'];

function validateTodoBody(body, requireTitle) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be an object';
  }

  const fields = Object.keys(body);
  if (fields.some((field) => !allowedFields.includes(field))) {
    return 'Only title, completed, priority, and dueDate fields are allowed';
  }

  if (requireTitle && typeof body.title !== 'string') {
    return 'Title is required and must be a string';
  }

  if ('title' in body && (typeof body.title !== 'string' || !body.title.trim())) {
    return 'Title must be a non-empty string';
  }

  if ('completed' in body && typeof body.completed !== 'boolean') {
    return 'Completed must be a boolean';
  }

  if ('priority' in body && !priorities.includes(body.priority)) {
    return 'Priority must be low, medium, or high';
  }

  if (
    'dueDate' in body &&
    body.dueDate !== null &&
    (typeof body.dueDate !== 'string' || Number.isNaN(Date.parse(body.dueDate)))
  ) {
    return 'Due date must be a valid date string or null';
  }

  if (!requireTitle && fields.length === 0) {
    return 'At least one field is required';
  }

  return null;
}

router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.completed !== undefined) {
    if (req.query.completed !== 'true' && req.query.completed !== 'false') {
      return res.status(400).json({ message: 'Completed filter must be true or false' });
    }
    filter.completed = req.query.completed === 'true';
  }

  const todos = await Todo.find(filter).sort({ createdAt: -1 });
  res.json(todos);
});

router.post('/', async (req, res) => {
  const validationError = validateTodoBody(req.body, true);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const todo = await Todo.create(req.body);
  res.status(201).json(todo);
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid todo id' });
  }

  const todo = await Todo.findById(req.params.id);
  if (!todo) {
    return res.status(404).json({ message: 'Todo not found' });
  }

  res.json(todo);
});

async function updateTodo(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid todo id' });
  }

  const validationError = validateTodoBody(req.body, false);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const todo = await Todo.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!todo) {
    return res.status(404).json({ message: 'Todo not found' });
  }

  res.json(todo);
}

router.put('/:id', updateTodo);
router.patch('/:id', updateTodo);

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid todo id' });
  }

  const todo = await Todo.findByIdAndDelete(req.params.id);
  if (!todo) {
    return res.status(404).json({ message: 'Todo not found' });
  }

  res.json({ message: 'Todo deleted successfully' });
});

module.exports = router;