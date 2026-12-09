import {PrismaClient,Prisma} from "@prisma/client";
import type {BidPort,BidInput} from "../application/bidding";
import type {validateBid} from "../domain/auction";
import {DomainError} from "../domain/auction";
export const db=new PrismaClient();
export class PrismaBids implements BidPort {
 async place(input:BidInput,check:typeof validateBid){
  for(let retry=0;retry<4;retry++){
   try{return await db.$transaction(async tx=>{
    const listing=await tx.listing.findUnique({where:{id:input.listingId}});
    if(!listing)throw new DomainError("Listing not found");
    check({...listing,...input,now:new Date()});
    const previous=await tx.bid.findFirst({where:{listingId:listing.id},orderBy:{amount:"desc"}});
    const updated=await tx.listing.update({where:{id:listing.id},data:{price:input.amount}});
    const bid=await tx.bid.create({data:input});
    await tx.outbox.create({data:{topic:"listing:bid",payload:{listingId:listing.id,price:updated.price}}});
    for(const userId of new Set([listing.sellerId,previous?.bidderId].filter((id):id is string=>Boolean(id)&&id!==input.bidderId))){
      const note=await tx.notification.create({data:{userId,body:"New bid on "+listing.title+": ₹"+input.amount}});
      await tx.outbox.create({data:{topic:"notification",payload:{userId,id:note.id,body:note.body}}});
    }
    return bid;
   },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});}
   catch(e){if(e instanceof Prisma.PrismaClientKnownRequestError&&e.code==="P2034"&&retry<3)continue;throw e;}
  }
  throw new Error("Bid conflict");
 }
}
