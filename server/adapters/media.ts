import {S3Client,PutObjectCommand,GetObjectCommand,HeadBucketCommand,CreateBucketCommand} from "@aws-sdk/client-s3";
import {randomUUID} from "node:crypto";
import {Readable} from "node:stream";
const bucket=process.env.S3_BUCKET||"collegebazaar";
const s3=new S3Client({region:process.env.AWS_REGION||"us-east-1",endpoint:process.env.S3_ENDPOINT,forcePathStyle:!!process.env.S3_ENDPOINT});
export async function initMedia(){if(process.env.S3_ENDPOINT){try{await s3.send(new HeadBucketCommand({Bucket:bucket}))}catch{await s3.send(new CreateBucketCommand({Bucket:bucket}))}}}
export async function putMedia(data:Buffer){
 const png=data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 const jpg=data[0]===255&&data[1]===216&&data[2]===255;
 const webp=data.subarray(0,4).toString()==="RIFF"&&data.subarray(8,12).toString()==="WEBP";
 if(!png&&!jpg&&!webp)throw new Error("Only PNG, JPEG or WebP files are accepted");
 const ext=png?"png":jpg?"jpg":"webp";const key=randomUUID()+"."+ext;
 await s3.send(new PutObjectCommand({Bucket:bucket,Key:key,Body:data,ContentType:png?"image/png":jpg?"image/jpeg":"image/webp"}));
 return "/api/media/"+key;
}
export async function getMedia(key:string){if(!/^[a-f0-9-]{36}\.(png|jpg|webp)$/.test(key))throw new Error("Invalid media key");const result=await s3.send(new GetObjectCommand({Bucket:bucket,Key:key}));return {body:result.Body as Readable,type:result.ContentType||"application/octet-stream"}}
