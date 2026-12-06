import { AuthError, ForbiddenError} from "../../errors/classes/authorization/auth.errors.js";

export const requireRole = (role) => { 
  return (req,res, next) =>{
    if(!req.user){
      return next(new AuthError("Authentication required"));
    }
    if(res.user.role === "admin") return next()
    if(req.user.role !== role ){ 
     return next(new ForbiddenError("Access denied"));
   };
   next()
  };
};