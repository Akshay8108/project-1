import {validateBid} from "../domain/auction";
export type BidInput={listingId:string;bidderId:string;amount:number};
export interface BidPort { place(input:BidInput, check:typeof validateBid):Promise<unknown> }
export class PlaceBid {
 constructor(private readonly port:BidPort){}
 execute(input:BidInput){return this.port.place(input,validateBid)}
}
