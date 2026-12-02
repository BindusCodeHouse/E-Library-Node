import type {Request, Response, NextFunction} from 'express';
import { config } from '../config/config.js';
import createHttpError from 'http-errors';
import jwt from 'jsonwebtoken';

interface AuthRequest extends Request {
    userId : string;
}

const authenticate = (req: Request, res: Response, next: NextFunction) => {
    const token = req.header('authorization');
    if(!token){
        return res.status(401).json({message: 'Unauthorized'});
    }

    try{
        const parsedToken = token.split(' ')[1];
        if(!parsedToken){
            return next(createHttpError(401, 'Unauthorized'));
        }
        const decoded = jwt.verify(parsedToken, config.JWT_SECRET as string);
        const userId = typeof decoded === 'object' && decoded !== null ? decoded.id : undefined;
        if(typeof userId !== 'string'){
            return next(createHttpError(401, 'Unauthorized'));
        }
        const _req = req as AuthRequest;
        _req.userId = userId;
        next();
    } catch(err){
        return next(createHttpError(401, 'Unauthorized'));
    }
    
}
    
export default authenticate;
