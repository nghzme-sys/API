router.post('/', async (req, res, next) => {
  try {
    const todo = new Todo({
      title: req.body.title,
      completed: req.body.completed ?? false,
      priority: req.body.priority || 'medium',
      dueDate: req.body.dueDate || null,
    });
    const savedTodo = await todo.save();
    res.status(201).json(savedTodo);
  } catch (err) {
    next(err);
  }
});
