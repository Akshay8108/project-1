import jwt from "jsonwebtoken";
import type {Request,Response,NextFunction} from "express";
import {secret,origin} from "./config";
export type Session={id:string};
export function issue(res:Response,id:string){res.cookie("cb_session",jwt.sign({sub:id},secret,{expiresIn:"7d",algorithm:"HS256",issuer:"collegebazaar"}),{httpOnly:true,secure:origin.startsWith("https:"),sameSite:"lax",maxAge:7*86400000,path:"/"})}
export function parseSession(cookie:string|undefined):Session|null{
 try{const token=cookie?.split(";").map(s=>s.trim()).find(s=>s.startsWith("cb_session="))?.slice(11);if(!token)return null;const p=jwt.verify(token,secret,{algorithms:["HS256"],issuer:"collegebazaar"});return typeof p==="object"&&typeof p.sub==="string"?{id:p.sub}:null}catch{return null}
}
export function requireUser(req:Request,res:Response,next:NextFunction){const session=parseSession(req.headers.cookie);if(!session){res.status(401).json({error:"Sign in first"});return}res.locals.user=session.id;next()}
