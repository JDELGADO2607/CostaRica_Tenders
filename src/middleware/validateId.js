const validateId = (req, res, next) => {

  const id = req.params.id;
  const parsed = parseInt(id, 10);

  if (isNaN(parsed) || parsed <= 0 || !Number.isInteger(parsed)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID',
      error: `"${id}" is not a valid ID`
    });
  }

  req.params.id = parsed; // Sobreescribe con el número ya parseado
  next();

};

module.exports = validateId;