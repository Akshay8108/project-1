import Redis from "ioredis";
export const secret=process.env.JWT_SECRET||"";
if(secret.length<32)throw new Error("JWT_SECRET must have at least 32 characters");
export const origin=process.env.APP_ORIGIN||(process.env.RAILWAY_PUBLIC_DOMAIN?"https://"+process.env.RAILWAY_PUBLIC_DOMAIN:"http://localhost:8080");
export const redisUrl=process.env.REDIS_URL||"redis://localhost:6379";
export const redis=()=>new Redis(redisUrl,{maxRetriesPerRequest:null});
