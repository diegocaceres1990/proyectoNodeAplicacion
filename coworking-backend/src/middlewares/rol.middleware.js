// roles: 1 = admin, 2 = cliente
export const verificarRol = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      const error = new Error('No autorizado');
      error.statusCode = 403;
      return next(error);
    }
    return next();
  };
};
