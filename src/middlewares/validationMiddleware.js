const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        status: 'fail',
        errors: result.error.issues.map((e) => ({
          field: e.path.join('.'),
          message: e.message
        }))
      });
    }

    req.body = result.data;
    next();
  };
};

export default validate;
