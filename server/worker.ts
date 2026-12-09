import {Queue,Worker} from "bullmq";
import {Prisma} from "@prisma/client";
import {db} from "./adapters/prisma";
import {redis} from "./config";
const connection=redis(),publisher=redis();
const queue=new Queue("campus-jobs",{connection});
await queue.upsertJobScheduler("auction-settlement",{every:5000},{name:"settle",data:{}});
await queue.upsertJobScheduler("event-delivery",{every:1000},{name:"outbox",data:{}});
const worker=new Worker("campus-jobs",async job=>{
 if(job.name==="settle"){
 const rows=await db.listing.findMany({where:{auction:true,closed:false,endsAt:{lte:new Date()}},take:100});
 for(const row of rows){
 try{await db.$transaction(async tx=>{const changed=await tx.listing.updateMany({where:{id:row.id,closed:false,endsAt:{lte:new Date()}},data:{closed:true}});if(!changed.count)return;const winner=await tx.bid.findFirst({where:{listingId:row.id},orderBy:{amount:"desc"}});await tx.outbox.create({data:{topic:"listing:closed",payload:{listingId:row.id}}});const notes=[{userId:row.sellerId,body:winner?"Auction ended: "+row.title+" sold for ₹"+winner.amount:"Auction ended without bids: "+row.title},...(winner?[{userId:winner.bidderId,body:"You won "+row.title+" for ₹"+winner.amount}]:[])];for(const n of notes){const note=await tx.notification.create({data:n});await tx.outbox.create({data:{topic:"notification",payload:{...n,id:note.id}}})}},{isolationLevel:Prisma.TransactionIsolationLevel.Serializable})}catch(e){console.error("Settlement retry on next sweep",e)}
 }
 }else if(job.name==="outbox"){
 const events=await db.outbox.findMany({where:{delivered:false},orderBy:{createdAt:"asc"},take:100});
 for(const event of events){await publisher.publish("collegebazaar:events",JSON.stringify({id:event.id,topic:event.topic,payload:event.payload}));await db.outbox.update({where:{id:event.id},data:{delivered:true}})}
 }
},{connection,concurrency:1});
worker.on("failed",(job,e)=>console.error("Job failed",job?.name,e));async function stop(){await worker.close();await queue.close();await db.$disconnect();await connection.quit();await publisher.quit();process.exit(0)}process.on("SIGTERM",stop);process.on("SIGINT",stop);
