export class DomainError extends Error {}
export function validateBid(input:{sellerId:string; bidderId:string; auction:boolean; closed:boolean; endsAt:Date|null; price:number; amount:number; now:Date}) {
 if(!input.auction || input.closed || !input.endsAt || input.endsAt <= input.now) throw new DomainError("Auction is not open");
 if(input.sellerId===input.bidderId) throw new DomainError("You cannot bid on your own listing");
 if(!Number.isSafeInteger(input.amount)||input.amount>10000000||input.amount<input.price+1) throw new DomainError("Bid must exceed the current price");
}
